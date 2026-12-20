"use client";

import { useEffect, useState } from "react";
import type { ArtifactKind, Language, PocketsData } from "@/lib/store/types";

export const LANG_LABELS: Record<Language, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "中文",
  ta: "தமிழ்",
  rojak: "Rojak",
};

export const LANG_SHORT: Record<Language, string> = {
  en: "EN",
  ms: "BM",
  zh: "中文",
  ta: "தமிழ்",
  rojak: "Rojak",
};

export function detectTextLang(text: string): Language {
  const sample = String(text ?? "").trim();
  if (!sample) return "en";
  if (/[\u0B80-\u0BFF]/.test(sample)) return "ta";
  if (/[\u4E00-\u9FFF]/.test(sample)) return "zh";
  const malayMatches = sample.match(
    /\b(dan|yang|untuk|dengan|dalam|adalah|pelajar|murid|nota|bahasa|saya|anda|boleh|tidak|ini|itu|daripada|kepada|atau|kerana|sebagai|menggunakan|melalui)\b/gi
  );
  if (malayMatches && malayMatches.length >= 2) return "ms";
  return "en";
}

const clientCache = new Map<string, string>();
const pocketsCache = new Map<string, PocketsData>();

export async function translateBatch(
  items: { key: string; text: string }[],
  targetLang: Language
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const misses: { key: string; text: string }[] = [];

  for (const item of items) {
    if (!item.key) continue;
    if (!item.text || !item.text.trim()) {
      result[item.key] = item.text ?? "";
      continue;
    }
    const cacheKey = `${targetLang}::${item.text}`;
    const hit = clientCache.get(cacheKey);
    if (hit !== undefined) {
      result[item.key] = hit;
    } else {
      misses.push(item);
    }
  }

  if (misses.length === 0) return result;

  // Send in chunks of 60 to stay well under server 80-item cap
  const CHUNK = 60;
  for (let i = 0; i < misses.length; i += CHUNK) {
    const slice = misses.slice(i, i + CHUNK);
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetLang, items: slice }),
    });
    if (!res.ok) {
      throw new Error(`Translation failed (${res.status})`);
    }
    const data = (await res.json()) as { translations?: Record<string, string> };
    const map = data.translations ?? {};
    for (const m of slice) {
      const val = typeof map[m.key] === "string" ? map[m.key] : m.text;
      clientCache.set(`${targetLang}::${m.text}`, val);
      result[m.key] = val;
    }
  }

  return result;
}

export function useTranslatedPockets(
  pockets: PocketsData | null,
  targetLang: Language
): { pockets: PocketsData | null; translating: boolean } {
  const [translated, setTranslated] = useState<PocketsData | null>(pockets);
  const [translating, setTranslating] = useState(false);

  const fingerprint = pockets
    ? `${pockets.topic}::${pockets.pockets.length}::${pockets.summary.slice(0, 48)}`
    : "";

  useEffect(() => {
    if (!pockets) {
      setTranslated(null);
      setTranslating(false);
      return;
    }

    const sampleText = [
      pockets.topic,
      pockets.summary,
      ...pockets.pockets.slice(0, 2).flatMap((p) => [p.concept, ...p.key_points.slice(0, 2)]),
    ].join(" ");
    const baseLang = detectTextLang(sampleText);

    if (targetLang === baseLang) {
      setTranslated(pockets);
      setTranslating(false);
      return;
    }

    const cacheKey = `${fingerprint}::${targetLang}`;
    const hit = pocketsCache.get(cacheKey);
    if (hit) {
      setTranslated(hit);
      setTranslating(false);
      return;
    }

    let cancelled = false;
    setTranslating(true);

    const items: { key: string; text: string }[] = [
      { key: "topic", text: pockets.topic },
      { key: "summary", text: pockets.summary },
    ];
    pockets.pockets.forEach((p, pi) => {
      items.push({ key: `p.${pi}.concept`, text: p.concept });
      p.key_points.forEach((kp, ki) => {
        items.push({ key: `p.${pi}.kp.${ki}`, text: kp });
      });
    });

    translateBatch(items, targetLang)
      .then((map) => {
        if (cancelled) return;
        const next: PocketsData = {
          ...pockets,
          topic: map.topic ?? pockets.topic,
          summary: map.summary ?? pockets.summary,
          pockets: pockets.pockets.map((p, pi) => ({
            ...p,
            concept: map[`p.${pi}.concept`] ?? p.concept,
            key_points: p.key_points.map((kp, ki) => map[`p.${pi}.kp.${ki}`] ?? kp),
          })),
        };
        pocketsCache.set(cacheKey, next);
        setTranslated(next);
      })
      .catch(() => {
        if (!cancelled) setTranslated(pockets);
      })
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fingerprint, pockets, targetLang]);

  return { pockets: translated ?? pockets, translating };
}

const TRANSLATABLE_FIELDS = new Set<string>([
  "title",
  "topic",
  "heading",
  "bullets",
  "what",
  "details",
  "why_it_matters",
  "visual_description",
  "focus_question",
  "key_phrase",
  "reading_note",
  "visual_hint",
  "front_prompt",
  "visual_anchor",
  "back_answer",
  "memory_hook",
  "question",
  "options",
  "hint",
  "explanation",
  "intro_message",
  "completion_message",
  "word_bank",
  "instructions",
  "answer",
  "intro",
  "outro",
  "concept",
  "narrative",
  "transition",
  "full_script",
  "executive_summary",
  "spoken_text",
  "audio_description",
  "tactile_analogy",
  "zero_audio_note",
  "tone_badge",
  "caption_text",
  "visual_cue",
  "key_term",
  "sign_hint",
  "label",
  "spokenText",
  "starter_sentences",
  "everyday_items",
  "visual_steps",
  "formula_or_rule",
  "worked_steps",
  "simple_definition",
  "action",
]);

function collectStrings(
  node: unknown,
  path: string,
  out: { key: string; text: string }[],
  insideAllowed = false
) {
  if (typeof node === "string") {
    if (insideAllowed && node.trim()) {
      out.push({ key: path, text: node });
    }
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child, idx) => collectStrings(child, `${path}[${idx}]`, out, insideAllowed));
    return;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const nextAllowed = TRANSLATABLE_FIELDS.has(k);
      if (typeof v === "string") {
        if (nextAllowed && v.trim()) {
          out.push({ key: path ? `${path}.${k}` : k, text: v });
        }
      } else {
        collectStrings(v, path ? `${path}.${k}` : k, out, nextAllowed);
      }
    }
  }
}

function applyStrings(
  node: unknown,
  path: string,
  map: Record<string, string>,
  insideAllowed = false
): unknown {
  if (typeof node === "string") {
    if (insideAllowed && map[path] !== undefined) {
      return map[path];
    }
    return node;
  }
  if (Array.isArray(node)) {
    return node.map((child, idx) => applyStrings(child, `${path}[${idx}]`, map, insideAllowed));
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const nextAllowed = TRANSLATABLE_FIELDS.has(k);
      const nextPath = path ? `${path}.${k}` : k;
      if (typeof v === "string") {
        out[k] = nextAllowed && map[nextPath] !== undefined ? map[nextPath] : v;
      } else {
        out[k] = applyStrings(v, nextPath, map, nextAllowed);
      }
    }
    return out;
  }
  return node;
}

export async function translatePreviewData(
  _kind: ArtifactKind,
  data: unknown,
  targetLang: Language
): Promise<unknown> {
  if (!data || typeof data !== "object") return data;
  const collected: { key: string; text: string }[] = [];
  collectStrings(data, "", collected);
  if (collected.length === 0) return data;
  const map = await translateBatch(collected, targetLang);
  return applyStrings(data, "", map);
}
