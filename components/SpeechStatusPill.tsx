"use client";

import { useEffect, useState } from "react";
import { Loader2, Square, Volume2 } from "lucide-react";
import { stopSpeech, subscribeSpeechState, type SpeechState } from "@/lib/accessibility";
import { LANG_SHORT } from "@/lib/i18n/translate-client";

export function SpeechStatusPill() {
  const [state, setState] = useState<SpeechState>({ status: "idle" });

  useEffect(() => {
    return subscribeSpeechState(setState);
  }, []);

  if (state.status === "idle") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full bg-bark-deep text-cream border border-sand-mid/40 shadow-2xl px-4 py-2 text-xs font-bold"
    >
      {state.status === "loading" ? (
        <Loader2 className="w-4 h-4 animate-spin text-honey shrink-0" />
      ) : (
        <Volume2 className="w-4 h-4 text-sage-hi animate-pulse shrink-0" />
      )}
      <span className="whitespace-nowrap">
        {state.status === "loading"
          ? "Preparing natural voice…"
          : `Reading aloud (${state.lang ? LANG_SHORT[state.lang] : "EN"})`}
      </span>
      <button
        type="button"
        onClick={stopSpeech}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-terra text-white text-xs font-bold hover:opacity-90"
      >
        <Square className="w-3 h-3 fill-current" />
        Stop
      </button>
    </div>
  );
}
