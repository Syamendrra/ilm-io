import type { Language } from "@/lib/store/types";
import { isDarkTheme, isValidThemeId, type ThemeId } from "@/lib/themes";

export type AccSettings = {
  font: "default" | "dyslexic";
  fontSizePx: number;
  lineHeight: number;
  wideSpacing: boolean;
  contrast: "normal" | "high";
  motion: "on" | "off";
  autoRead: boolean;
  bionicReading: boolean;
  themeId: ThemeId;
};

export const ACC_STORAGE_KEY = "ilmio_v2_acc";
export const THEME_STORAGE_KEY = "ilm-theme";
export const FONT_PX_STORAGE_KEY = "ilm-font-px";

export const DEFAULT_ACC: AccSettings = {
  font: "default",
  fontSizePx: 17,
  lineHeight: 1.6,
  wideSpacing: false,
  contrast: "normal",
  motion: "on",
  autoRead: false,
  bionicReading: false,
  themeId: "parchment",
};

export function clampFontPx(val: number): number {
  if (!Number.isFinite(val)) return 17;
  return Math.max(14, Math.min(24, Math.round(val)));
}

export function clampLineHeight(val: number): number {
  if (!Number.isFinite(val)) return 1.6;
  return Math.max(1.3, Math.min(2.1, Number(val.toFixed(2))));
}

export function getAccSettings(): AccSettings {
  if (typeof window === "undefined") return DEFAULT_ACC;
  try {
    const saved = localStorage.getItem(ACC_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AccSettings>;
      const themeId: ThemeId =
        parsed.themeId && isValidThemeId(parsed.themeId)
          ? parsed.themeId
          : DEFAULT_ACC.themeId;
      return {
        ...DEFAULT_ACC,
        ...parsed,
        fontSizePx: clampFontPx(parsed.fontSizePx ?? DEFAULT_ACC.fontSizePx),
        lineHeight: clampLineHeight(parsed.lineHeight ?? DEFAULT_ACC.lineHeight),
        themeId,
      };
    }
    // Backfill from v2 settings if present
    const legacyTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const legacyDark = localStorage.getItem("ilm-dark") === "true";
    return {
      ...DEFAULT_ACC,
      themeId:
        legacyTheme && isValidThemeId(legacyTheme)
          ? legacyTheme
          : legacyDark
            ? "espresso"
            : "parchment",
    };
  } catch {
    return DEFAULT_ACC;
  }
}

export function applyAccSettings(s: AccSettings) {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  const body = document.body;

  const fontPx = clampFontPx(s.fontSizePx);
  const lineH = clampLineHeight(s.lineHeight);
  html.style.fontSize = `${fontPx}px`;
  html.style.setProperty("--ilm-line-height", String(lineH));
  html.dataset.customLh = "true";
  html.style.setProperty("--ilm-letter-spacing", s.wideSpacing ? "0.04em" : "0em");
  html.style.setProperty("--ilm-word-spacing", s.wideSpacing ? "0.1em" : "0em");

  const themeId: ThemeId = isValidThemeId(s.themeId) ? s.themeId : "parchment";
  html.dataset.theme = themeId;
  const dark = isDarkTheme(themeId);
  html.classList.toggle("dark", dark);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
    localStorage.setItem(FONT_PX_STORAGE_KEY, String(fontPx));
    localStorage.setItem("ilm-line-height", String(lineH));
    localStorage.setItem("ilm-dark", String(dark));
  } catch {
    // ignore storage quota errors
  }

  if (s.font === "dyslexic") {
    const id = "opendyslexic-link";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.cdnfonts.com/css/opendyslexic";
      document.head.appendChild(link);
    }
    body.style.fontFamily = "'OpenDyslexic', sans-serif";
  } else {
    body.style.fontFamily = "";
  }

  body.classList.toggle("reduce-motion", s.motion === "off");
  body.classList.toggle(
    "high-contrast",
    s.contrast === "high" || themeId === "high-contrast-obsidian"
  );
}

const LANG_MAP: Record<Language, string> = {
  en: "en-MY",
  ms: "ms-MY",
  zh: "zh-CN",
  ta: "ta-IN",
  rojak: "en-MY",
};

export type SpeechState = {
  status: "idle" | "loading" | "playing";
  lang?: Language;
};

let speechState: SpeechState = { status: "idle" };
const speechListeners = new Set<(s: SpeechState) => void>();
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
const audioBlobCache = new Map<string, string>();

function setSpeechState(next: SpeechState) {
  speechState = next;
  speechListeners.forEach((fn) => fn(next));
}

export function getSpeechState(): SpeechState {
  return speechState;
}

export function subscribeSpeechState(listener: (s: SpeechState) => void): () => void {
  speechListeners.add(listener);
  listener(speechState);
  return () => {
    speechListeners.delete(listener);
  };
}

function stripForSpeech(text: string): string {
  return text
    .replace(/\[KB-[A-Z0-9-]+\s*§?[^\]]*\]/g, "")
    .replace(/\[(?:PAUSE|TONE|EMPHASIS|SOUND)[^\]]*\]/gi, "... ")
    .replace(/[\*#`]/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
}

function speakWithBrowserFallback(clean: string, lang: Language) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    setSpeechState({ status: "idle" });
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  const targetLocale = LANG_MAP[lang] ?? "en-MY";
  const prefix = targetLocale.split("-")[0];
  utter.lang = targetLocale;
  const voices = window.speechSynthesis.getVoices?.() ?? [];
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
  const byPrefix = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (exact || byPrefix) utter.voice = exact ?? byPrefix ?? null;
  utter.rate = 0.94;
  utter.onend = () => setSpeechState({ status: "idle" });
  utter.onerror = () => setSpeechState({ status: "idle" });
  setSpeechState({ status: "playing", lang });
  window.speechSynthesis.speak(utter);
}

export function speakText(text: string, lang: Language) {
  if (typeof window === "undefined") return;
  const clean = stripForSpeech(text);
  if (!clean) return;

  stopSpeech();

  const cacheKey = `${lang}::${clean}`;
  const cachedUrl = audioBlobCache.get(cacheKey);
  if (cachedUrl) {
    const audio = new Audio(cachedUrl);
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        setSpeechState({ status: "idle" });
      }
    };
    audio.onerror = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        setSpeechState({ status: "idle" });
      }
    };
    setSpeechState({ status: "playing", lang });
    audio.play().catch(() => speakWithBrowserFallback(clean, lang));
    return;
  }

  const abort = new AbortController();
  activeAbort = abort;
  setSpeechState({ status: "loading", lang });

  fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: clean, lang }),
    signal: abort.signal,
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      const blob = await res.blob();
      if (abort.signal.aborted) return;
      const url = URL.createObjectURL(blob);
      audioBlobCache.set(cacheKey, url);
      const audio = new Audio(url);
      activeAudio = audio;
      audio.onended = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          setSpeechState({ status: "idle" });
        }
      };
      audio.onerror = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          speakWithBrowserFallback(clean, lang);
        }
      };
      setSpeechState({ status: "playing", lang });
      await audio.play();
    })
    .catch((err) => {
      if (abort.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) {
        return;
      }
      speakWithBrowserFallback(clean, lang);
    })
    .finally(() => {
      if (activeAbort === abort) activeAbort = null;
    });
}

export function stopSpeech() {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {}
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (speechState.status !== "idle") {
    setSpeechState({ status: "idle" });
  }
}
