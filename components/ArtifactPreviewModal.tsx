"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, Globe, Loader2, X } from "lucide-react";
import { InteractiveLearningWidget } from "@/components/InteractiveLearningWidgets";
import { LANG_LABELS, translatePreviewData } from "@/lib/i18n/translate-client";
import { useApp } from "@/app/providers";
import type { ArtifactKind, Language } from "@/lib/store/types";

export interface PreviewableArtifact {
  id: string;
  title: string;
  kind: ArtifactKind;
  downloadUrl: string;
  summary?: string;
  previewData?: unknown;
  originalLang?: Language;
}

const SLIDE_KINDS: ArtifactKind[] = ["adhd_slides", "autism_slides", "dyslexia_slides"];
const LANG_LIST: Language[] = ["en", "ms", "zh", "ta", "rojak"];

export function ArtifactPreviewModal({
  item,
  onClose,
  onSendToChat,
}: {
  item: PreviewableArtifact | null;
  onClose: () => void;
  onSendToChat?: (text: string) => void;
}) {
  const { lang, ui } = useApp();
  const [modalLang, setModalLang] = useState<Language>(lang);
  const [translatedMap, setTranslatedMap] = useState<Record<string, unknown>>({});
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    setModalLang(lang);
  }, [item?.id, lang]);

  useEffect(() => {
    if (!item || !item.previewData) {
      setTranslating(false);
      return;
    }
    const baseLang = item.originalLang ?? "en";
    if (modalLang === baseLang) {
      setTranslating(false);
      return;
    }
    const cacheKey = `${item.id}::${modalLang}`;
    if (translatedMap[cacheKey]) {
      setTranslating(false);
      return;
    }
    let cancelled = false;
    setTranslating(true);
    translatePreviewData(item.kind, item.previewData, modalLang)
      .then((nextData) => {
        if (!cancelled) {
          setTranslatedMap((prev) => ({ ...prev, [cacheKey]: nextData }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [item, modalLang, translatedMap]);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const baseLang = item.originalLang ?? "en";
  const cacheKey = `${item.id}::${modalLang}`;
  const displayData =
    modalLang === baseLang ? item.previewData : (translatedMap[cacheKey] ?? item.previewData);

  const canOpenInline = Boolean(item.downloadUrl) && !SLIDE_KINDS.includes(item.kind);
  const inlineUrl = `${item.downloadUrl}${item.downloadUrl.includes("?") ? "&" : "?"}inline=1`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${ui.langBar.preview}: ${item.title}`}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-4xl max-h-[92dvh] sm:max-h-[88dvh] rounded-t-3xl sm:rounded-3xl bg-cream border border-sand-mid shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 bg-parch border-b border-sand-mid px-4 sm:px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-base sm:text-lg font-bold text-bark-deep truncate">
              {item.title}
            </h2>
            {item.summary && (
              <p className="text-xs text-bark-soft truncate mt-0.5">{item.summary}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            <div className="inline-flex items-center gap-1 bg-sand border border-sand-mid rounded-xl px-2 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-bark-soft shrink-0" />
              <select
                value={modalLang}
                onChange={(e) => setModalLang(e.target.value as Language)}
                aria-label="Preview language"
                className="bg-transparent font-bold text-bark-deep focus:outline-none cursor-pointer text-xs"
              >
                {LANG_LIST.map((code) => (
                  <option key={code} value={code} className="bg-parch text-bark-deep">
                    {LANG_LABELS[code]}
                  </option>
                ))}
              </select>
              {translating && <Loader2 className="w-3 h-3 animate-spin text-bark-soft" />}
            </div>
            {canOpenInline && (
              <a
                href={inlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sand border border-sand-mid text-bark-deep text-xs font-bold hover:border-sage transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {ui.langBar.openFullPage}
              </a>
            )}
            {item.downloadUrl && (
              <a
                href={item.downloadUrl}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                <Download className="w-3.5 h-3.5" />
                {ui.langBar.download}
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.langBar.dismiss}
              className="p-1.5 rounded-xl bg-sand border border-sand-mid text-bark-soft hover:text-bark-deep hover:border-terra transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <InteractiveLearningWidget
            key={`${item.id}-${modalLang}`}
            kind={item.kind}
            data={displayData}
            onSendToChat={
              onSendToChat
                ? (txt) => {
                    onSendToChat(txt);
                    onClose();
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
