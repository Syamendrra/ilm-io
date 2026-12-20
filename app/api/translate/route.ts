import { NextRequest, NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { generateStructuredJson, normalizeAiError } from "@/lib/ai/gemini";
import type { Language } from "@/lib/store/types";

export const maxDuration = 60;

const VALID_LANGS: Language[] = ["en", "ms", "zh", "ta", "rojak"];

const LANG_DIRECTIVES: Record<Language, string> = {
  en: "clear, natural English",
  ms: "natural, respectful Bahasa Melayu (keep technical acronyms and domain terms such as YOLOv11, RBC, WBC, mAP@0.5, BCCD recognizable)",
  zh: "clear Simplified Mandarin (中文); keep technical acronyms such as YOLOv11, RBC, WBC, mAP@0.5 recognizable",
  ta: "clear, natural Tamil (தமிழ்); keep technical acronyms such as YOLOv11, RBC, WBC, mAP@0.5 recognizable",
  rojak:
    "SIMPLE, everyday Malaysian Rojak (Manglish) using SHORT easy sentences — like a friendly Malaysian friend explaining things simply. STRICT RULES: Do NOT use heavy English words (avoid words like 'neurodivergent', 'cognitive load', 'comorbidity', 'differentiation', 'accommodate', 'facilitate', 'utilize', 'comprehensive', 'subsequent', 'demonstrate'). Swap them for simple words + everyday Malay words & particles (takpe, senang je, pelan-pelan, susah, faham, baca, tulis, dengar, nampak, macam, boleh, buat, pilih, tengok, jom, santai, lah, kan, tau, je, ni, tu, sikit). Example: 'Actually kan, Red Blood Cells ni senang je nak kenal lah — bulat macam donut, tengah pucat, takde nucleus [KB-UPLOADED].' Keep study acronyms (YOLOv11, RBC, WBC, mAP@0.5) recognizable and explain them simply if needed.",
};

const MAX_CACHE_ENTRIES = 1500;
const serverCache = new Map<string, string>();

function cacheGet(key: string): string | undefined {
  const val = serverCache.get(key);
  if (val !== undefined) {
    serverCache.delete(key);
    serverCache.set(key, val);
  }
  return val;
}

function cacheSet(key: string, val: string) {
  if (serverCache.has(key)) serverCache.delete(key);
  serverCache.set(key, val);
  if (serverCache.size > MAX_CACHE_ENTRIES) {
    const oldest = serverCache.keys().next().value;
    if (oldest !== undefined) serverCache.delete(oldest);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      targetLang?: string;
      items?: { key?: string; text?: string }[];
    };

    const targetLang = String(body.targetLang ?? "") as Language;
    if (!VALID_LANGS.includes(targetLang)) {
      return NextResponse.json(
        { error: "Invalid targetLang. Expected one of: en, ms, zh, ta, rojak." },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 80) : [];
    const translations: Record<string, string> = {};
    const misses: { key: string; text: string }[] = [];
    const seenMissText = new Map<string, string[]>();

    for (const item of rawItems) {
      const key = String(item?.key ?? "").trim();
      const text = typeof item?.text === "string" ? item.text : "";
      if (!key) continue;
      if (!text.trim()) {
        translations[key] = text;
        continue;
      }
      const cacheKey = `${targetLang}::${text}`;
      const hit = cacheGet(cacheKey);
      if (hit !== undefined) {
        translations[key] = hit;
      } else {
        const existingKeys = seenMissText.get(text);
        if (existingKeys) {
          existingKeys.push(key);
        } else {
          seenMissText.set(text, [key]);
          misses.push({ key, text });
        }
      }
    }

    if (misses.length === 0) {
      return NextResponse.json({ targetLang, translations, cached: true });
    }

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        translations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              key: { type: Type.STRING },
              text: { type: Type.STRING },
            },
            required: ["key", "text"],
          },
        },
      },
      required: ["translations"],
    };

    const response = await generateStructuredJson<{
      translations: { key: string; text: string }[];
    }>({
      systemInstruction: `You are a precise educational translator for ilm.io.
Translate each item's "text" into ${LANG_DIRECTIVES[targetLang]}.

STRICT RULES:
1. Return EVERY item with its exact original "key".
2. Preserve markdown formatting verbatim (**bold**, *italic*, \`code\`, bullet markers "- " or "• ", numbered lists, and line breaks).
3. Preserve bracketed citation/cue tokens EXACTLY verbatim (e.g. [KB-UPLOADED], [KB-COGA §2], [KB-KSSM-OKU §1], [KB-PEDAGOGY §3], [KB-UNIVERSAL §1], [PAUSE]).
4. Preserve emojis, numbers, units, and blank underscores (_____).
5. Do NOT add commentary, extra explanations, or fabricate facts not present in the original text.
6. If an item is already naturally written in the target language, polish lightly or keep it as-is.`,
      userPrompt: JSON.stringify({ targetLang, items: misses }),
      responseSchema: schema,
      temperature: 0.15,
      maxOutputTokens: 8192,
    });

    const returned = new Map<string, string>();
    for (const row of response.translations ?? []) {
      if (row && typeof row.key === "string" && typeof row.text === "string") {
        returned.set(row.key, row.text);
      }
    }

    for (const miss of misses) {
      const translatedText = returned.get(miss.key) ?? miss.text;
      cacheSet(`${targetLang}::${miss.text}`, translatedText);
      const duplicateKeys = seenMissText.get(miss.text) ?? [miss.key];
      for (const dk of duplicateKeys) {
        translations[dk] = translatedText;
      }
    }

    return NextResponse.json({ targetLang, translations, cached: false });
  } catch (err) {
    return NextResponse.json(
      { error: normalizeAiError(err) },
      { status: 500 }
    );
  }
}
