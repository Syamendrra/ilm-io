import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, normalizeAiError } from "@/lib/ai/gemini";
import type { Language } from "@/lib/store/types";

export const maxDuration = 60;

const VALID_LANGS: Language[] = ["en", "ms", "zh", "ta", "rojak"];

const TTS_MODELS = [
  "gemini-3.8-flash-tts",
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
];

const DELIVERY_PROMPTS: Record<Language, string> = {
  en: "Speak warmly like a friendly human tutor:",
  ms: "Speak with a warm, natural Malaysian Kuala Lumpur Bahasa Melayu accent:",
  zh: "Speak warmly in natural Mandarin:",
  ta: "Speak warmly in native Malaysian Tamil:",
  rojak:
    "Speak with a warm, natural Malaysian Kuala Lumpur accent (local Malaysian English and Malay pronunciation, NOT American or British):",
};

const COOLDOWN_MS = 10 * 60 * 1000;
const modelCooldownUntil = new Map<string, number>();

interface CachedAudio {
  mimeType: string;
  bytes: Buffer;
  model: string;
}

const MAX_CACHE = 150;
const memCache = new Map<string, CachedAudio>();
const DISK_CACHE_DIR = path.join(process.cwd(), "data", "tts-cache");

function memGet(key: string): CachedAudio | undefined {
  const val = memCache.get(key);
  if (val) {
    memCache.delete(key);
    memCache.set(key, val);
  }
  return val;
}

function memSet(key: string, val: CachedAudio) {
  if (memCache.has(key)) memCache.delete(key);
  memCache.set(key, val);
  if (memCache.size > MAX_CACHE) {
    const oldest = memCache.keys().next().value;
    if (oldest !== undefined) memCache.delete(oldest);
  }
}

function getDiskPath(cacheKey: string): string {
  const hash = crypto.createHash("sha256").update(cacheKey).digest("hex").slice(0, 32);
  return path.join(DISK_CACHE_DIR, `${hash}.wav`);
}

function readDiskCache(cacheKey: string): Buffer | null {
  try {
    const p = getDiskPath(cacheKey);
    if (fs.existsSync(p)) {
      const buf = fs.readFileSync(p);
      if (buf.length > 44) return buf;
    }
  } catch {
    // ignore disk read errors
  }
  return null;
}

function writeDiskCache(cacheKey: string, bytes: Buffer) {
  try {
    fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
    fs.writeFileSync(getDiskPath(cacheKey), bytes);
  } catch {
    // ignore disk write errors
  }
}

function cleanTextForTts(raw: string): string {
  return String(raw ?? "")
    .replace(/\[KB-[A-Z0-9-]+\s*§?[^\]]*\]/g, "")
    .replace(/\[(?:PAUSE|TONE|EMPHASIS|SOUND)[^\]]*\]/gi, "... ")
    .replace(/[\*#`]/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
}

function pcm16ToWav(pcm: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function ensureWav(rawBytes: Buffer, mimeType: string): Buffer {
  if (rawBytes.length >= 4 && rawBytes.slice(0, 4).toString("ascii") === "RIFF") {
    return rawBytes;
  }
  const rateMatch = mimeType.match(/rate=(\d+)/i);
  const rate = rateMatch ? Number(rateMatch[1]) : 24000;
  return pcm16ToWav(rawBytes, rate, 1);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; lang?: string };
    const lang = (VALID_LANGS.includes(body.lang as Language) ? body.lang : "en") as Language;
    const clean = cleanTextForTts(body.text ?? "");
    if (!clean) {
      return NextResponse.json({ error: "Text is required for TTS." }, { status: 400 });
    }

    const cacheKey = `v2::${lang}::${clean}`;

    // 1. Fast in-memory LRU cache hit
    const memHit = memGet(cacheKey);
    if (memHit) {
      return new NextResponse(new Uint8Array(memHit.bytes), {
        status: 200,
        headers: {
          "Content-Type": memHit.mimeType,
          "Cache-Control": "private, max-age=3600",
          "X-Ilm-TTS-Cache": "HIT-MEM",
          "X-Ilm-TTS-Engine": "gemini-tts",
          "X-Ilm-TTS-Model": memHit.model,
        },
      });
    }

    // 2. Persistent disk cache hit (survives restarts, saves quota!)
    const diskHit = readDiskCache(cacheKey);
    if (diskHit) {
      memSet(cacheKey, { mimeType: "audio/wav", bytes: diskHit, model: "disk-cache" });
      return new NextResponse(new Uint8Array(diskHit), {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Cache-Control": "private, max-age=3600",
          "X-Ilm-TTS-Cache": "HIT-DISK",
          "X-Ilm-TTS-Engine": "gemini-tts",
          "X-Ilm-TTS-Model": "disk-cache",
        },
      });
    }

    // 3. 5-Model Gemini Neural TTS pool with per-model 429 cooldown skipping
    const ai = getGeminiClient();
    const prompt = `${DELIVERY_PROMPTS[lang]}\n\n${clean}`;
    const now = Date.now();
    let lastErr: unknown;

    for (const model of TTS_MODELS) {
      const coolUntil = modelCooldownUntil.get(model) ?? 0;
      if (coolUntil > now) continue;

      try {
        const res = await ai.models.generateContent({
          model,
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Sulafat" },
              },
            },
          },
        });
        const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        if (!part?.inlineData?.data) {
          throw new Error(`Model ${model} returned no audio data.`);
        }
        const rawBytes = Buffer.from(part.inlineData.data, "base64");
        const wavBytes = ensureWav(rawBytes, part.inlineData.mimeType ?? "audio/wav");

        memSet(cacheKey, { mimeType: "audio/wav", bytes: wavBytes, model });
        writeDiskCache(cacheKey, wavBytes);

        return new NextResponse(new Uint8Array(wavBytes), {
          status: 200,
          headers: {
            "Content-Type": "audio/wav",
            "Cache-Control": "private, max-age=3600",
            "X-Ilm-TTS-Cache": "MISS",
            "X-Ilm-TTS-Engine": "gemini-tts",
            "X-Ilm-TTS-Model": model,
          },
        });
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
          modelCooldownUntil.set(model, Date.now() + COOLDOWN_MS);
        }
      }
    }

    return NextResponse.json({ error: normalizeAiError(lastErr) }, { status: 502 });
  } catch (err) {
    return NextResponse.json({ error: normalizeAiError(err) }, { status: 500 });
  }
}
