"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  Eye,
  Loader2,
  Maximize2,
  Minimize2,
  Presentation,
  Sparkles,
  Upload,
} from "lucide-react";
import { HeaderNav } from "@/components/HeaderNav";
import { IlmAgentChat } from "@/components/IlmAgentChat";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ArtifactPreviewModal, type PreviewableArtifact } from "@/components/ArtifactPreviewModal";
import { MethodFormatCard, NeedChipPicker } from "@/components/InclusivePicker";
import { useApp } from "@/app/providers";
import { speakText, stopSpeech } from "@/lib/accessibility";
import { useTranslatedPockets } from "@/lib/i18n/translate-client";
import {
  getLocalizedMethods,
  getLocalizedNeeds,
  recommendMethodsForNeeds,
  type LearningMethodId,
} from "@/lib/pipeline/recommender";
import type {
  AccessibilityNeed,
  Condition,
  Language,
  MoodKey,
  PendingAction,
  PocketsData,
} from "@/lib/store/types";

interface UploadInfo {
  id: string;
  filename: string;
  wordCount: number;
  chunkCount: number;
  pockets: PocketsData;
}

type CompletedItem = PreviewableArtifact;

const MOOD_EMOJIS: { key: MoodKey; emoji: string }[] = [
  { key: "good", emoji: "😊" },
  { key: "okay", emoji: "🙂" },
  { key: "tired", emoji: "😴" },
  { key: "stressed", emoji: "😵‍💫" },
];

function renderBionic(text: string, enabled: boolean) {
  if (!enabled) return text;
  return text.split(" ").map((word, idx) => {
    const split = Math.max(1, Math.ceil(word.length * 0.45));
    return (
      <span key={idx}>
        <strong>{word.slice(0, split)}</strong>
        {word.slice(split)}{" "}
      </span>
    );
  });
}

export default function StudentPage() {
  const { lang, acc, updateAcc, ui, user } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasFullscreenRef = useRef(false);

  const [mood, setMood] = useState<MoodKey>("okay");
  const [focusMode, setFocusMode] = useState(false);
  const [upload, setUpload] = useState<UploadInfo | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [statusBanner, setStatusBanner] = useState("");
  const [selectedNeeds, setSelectedNeeds] = useState<AccessibilityNeed[]>(["adhd"]);
  const [modalAction, setModalAction] = useState<PendingAction | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [completedArtifacts, setCompletedArtifacts] = useState<CompletedItem[]>([]);
  const [activePreview, setActivePreview] = useState<CompletedItem | null>(null);
  const [aacChatPrompt, setAacChatPrompt] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"studio" | "chat">("studio");

  useEffect(() => {
    if (user?.role === "student" && user.accessibilityNeeds.length > 0) {
      setSelectedNeeds(user.accessibilityNeeds);
    }
  }, [user]);

  useEffect(() => {
    const getFsEl = () =>
      document.fullscreenElement ??
      (document as unknown as { webkitFullscreenElement?: Element | null })
        .webkitFullscreenElement ??
      null;

    const onFsChange = () => {
      const active = Boolean(getFsEl());
      if (active) {
        wasFullscreenRef.current = true;
      } else if (wasFullscreenRef.current) {
        wasFullscreenRef.current = false;
        setFocusMode(false);
      }
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      if (getFsEl()) {
        try {
          const exit =
            document.exitFullscreen?.() ??
            (document as unknown as { webkitExitFullscreen?: () => Promise<void> })
              .webkitExitFullscreen?.();
          exit?.catch?.(() => {});
        } catch {}
      }
    };
  }, []);

  function toggleFocusMode() {
    const getFsEl = () =>
      document.fullscreenElement ??
      (document as unknown as { webkitFullscreenElement?: Element | null })
        .webkitFullscreenElement ??
      null;

    if (!focusMode) {
      setFocusMode(true);
      try {
        const el = document.documentElement;
        const req =
          el.requestFullscreen?.() ??
          (el as unknown as { webkitRequestFullscreen?: () => Promise<void> })
            .webkitRequestFullscreen?.();
        req?.catch?.(() => {});
      } catch {}
    } else {
      wasFullscreenRef.current = false;
      setFocusMode(false);
      if (getFsEl()) {
        try {
          const exit =
            document.exitFullscreen?.() ??
            (document as unknown as { webkitExitFullscreen?: () => Promise<void> })
              .webkitExitFullscreen?.();
          exit?.catch?.(() => {});
        } catch {}
      }
    }
  }

  useEffect(() => {
    fetch("/api/upload")
      .then((r) => r.json())
      .then((data) => {
        if (data.uploads?.length > 0) {
          const latest = data.uploads[0];
          setUpload({
            id: latest.id,
            filename: latest.filename,
            wordCount: latest.wordCount,
            chunkCount: latest.chunkCount,
            pockets: latest.pockets,
          });
        }
      })
      .catch(() => {});
  }, []);

  async function handleFileUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("role", "student");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUpload(data);
      setStatusBanner(`Your notes "${data.filename}" are ready!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function loadSample() {
    setUploading(true);
    setError("");
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loadSample: true, role: "student" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load sample notes");
      setUpload(data);
      setStatusBanner(`Loaded "${data.filename}"!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sample load failed");
    } finally {
      setUploading(false);
    }
  }

  async function proposeStudyPack(artifactType: LearningMethodId) {
    if (!upload) {
      setError("Upload your notes first — or click 'Load Sample KSSM Notes'.");
      return;
    }
    setError("");
    const condition: Condition = selectedNeeds.includes("dyslexia")
      ? "dyslexia"
      : selectedNeeds.includes("autism")
        ? "autism"
        : selectedNeeds.includes("adhd")
          ? "adhd"
          : "general";

    const res = await fetch("/api/artifacts/propose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileId: upload.id,
        artifactType,
        condition,
        language: lang,
        role: "student",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not prepare study pack.");
      return;
    }
    setModalAction(data.pendingAction);
  }

  async function resolveModal(approved: boolean) {
    if (!modalAction) return;
    setModalBusy(true);
    try {
      const res = await fetch("/api/agent/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionId: modalAction.id, approved }),
      });
      const data = await res.json();
      if (res.ok && data.action) {
        const resolved = data.action as PendingAction;
        if (approved && resolved.status === "confirmed") {
          handleActionCompleted(resolved);
          setStatusBanner(resolved.result?.summary ?? "Ready!");
        }
      }
      setModalAction(null);
    } finally {
      setModalBusy(false);
    }
  }

  function handleActionCompleted(action: PendingAction) {
    if (action.result?.downloadUrl && action.result.artifactKind) {
      const item: CompletedItem = {
        id: action.id,
        title: action.title.replace(/^Generate\s+/, ""),
        kind: action.result.artifactKind,
        downloadUrl: action.result.downloadUrl,
        summary: action.result.summary,
        previewData: action.result.previewData,
        originalLang: ((action.args?.language as Language | undefined) || lang),
      };
      setCompletedArtifacts((prev) => [item, ...prev]);
      if (item.previewData) {
        setActivePreview(item);
      }
    }
  }

  const { pockets: displayPockets, translating: translatingPockets } = useTranslatedPockets(
    upload?.pockets ?? null,
    lang
  );
  const localizedNeeds = getLocalizedNeeds(lang);
  const localizedMethods = getLocalizedMethods(lang);
  const recs = recommendMethodsForNeeds(selectedNeeds, lang);

  return (
    <div className="min-h-screen flex flex-col">
      {!focusMode && <HeaderNav active="student" />}

      {focusMode && (
        <button
          type="button"
          onClick={toggleFocusMode}
          aria-label={ui.student.exitFocus}
          className="fixed top-3 right-3 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-terra text-white text-xs font-bold shadow-lg hover:opacity-90 transition-opacity"
        >
          <Minimize2 className="w-3.5 h-3.5 shrink-0" />
          <span>{ui.student.exitFocus} (Esc)</span>
        </button>
      )}

      <main
        id="main-content"
        className={
          focusMode
            ? "flex-1 w-full max-w-none px-4 sm:px-6 lg:px-10 py-4 pb-10 space-y-5"
            : "flex-1 w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 space-y-5"
        }
      >
        <div className="rounded-2xl sm:rounded-3xl bg-parch border border-sand-mid p-4 sm:p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-sage-hi">
              {ui.student.eyebrow}
              {user?.role === "student" ? ` · ${user.name}` : ""}
            </p>
            <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-bark-deep">
              {ui.student.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-bark-soft">{ui.student.moodLabel}</span>
              {MOOD_EMOJIS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMood(m.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors min-h-[36px] ${
                    mood === m.key
                      ? "bg-sage text-white border-sage"
                      : "bg-sand text-bark-deep border-sand-mid"
                  }`}
                >
                  {m.emoji} {ui.student.moods[m.key]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateAcc({ bionicReading: !acc.bionicReading })}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border min-h-[42px] ${
                acc.bionicReading
                  ? "bg-sage text-white border-sage"
                  : "bg-sand text-bark-deep border-sand-mid"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {ui.dock.bionic} {acc.bionicReading ? ui.dock.on : ui.dock.off}
            </button>
            <button
              type="button"
              onClick={toggleFocusMode}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border min-h-[42px] ${
                focusMode
                  ? "bg-terra text-white border-terra"
                  : "bg-sand text-bark-deep border-sand-mid"
              }`}
            >
              {focusMode ? (
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              )}
              {focusMode ? ui.student.exitFocus : ui.student.focusMode}
            </button>
            <button
              type="button"
              onClick={loadSample}
              disabled={uploading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 min-h-[42px]"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {ui.student.loadSample}
            </button>
          </div>
        </div>

        {/* Sticky Mobile / Portrait Tablet View Switcher (< lg) */}
        <div className={`lg:hidden sticky z-20 bg-cream/95 backdrop-blur py-1.5 ${focusMode ? "top-0" : "top-[65px]"}`}>
          <div className="grid grid-cols-2 gap-1.5 bg-sand p-1 rounded-xl border border-sand-mid">
            <button
              type="button"
              onClick={() => setMobileView("studio")}
              className={`py-2 rounded-lg text-xs font-bold min-h-[40px] ${
                mobileView === "studio" ? "bg-parch text-bark-deep shadow-xs" : "text-bark-soft"
              }`}
            >
              {ui.pipeline.studyTab}
            </button>
            <button
              type="button"
              onClick={() => setMobileView("chat")}
              className={`py-2 rounded-lg text-xs font-bold min-h-[40px] ${
                mobileView === "chat" ? "bg-sage text-white shadow-xs" : "text-bark-soft"
              }`}
            >
              {ui.pipeline.chatIlmTab}
            </button>
          </div>
        </div>

        {statusBanner && (
          <div className="rounded-xl bg-sage-lo border border-sage-mid px-4 py-2.5 text-xs font-bold text-sage-hi flex items-center justify-between">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner("")} className="underline">
              {ui.langBar.dismiss}
            </button>
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-terra-lo border border-terra-mid px-4 py-2.5 text-xs font-bold text-terra-hi flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_450px] 2xl:grid-cols-[minmax(0,1fr)_500px] lg:gap-6 xl:gap-8 items-start">
          <div className={`${mobileView === "studio" ? "block" : "hidden"} lg:block space-y-5 lg:space-y-6 min-w-0`}>
            {/* Upload & Concept Pockets */}
            <section className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-4">
              <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
                <Upload className="w-4 h-4 text-sage-hi" />
                {ui.student.notesTitle}
              </h2>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-sand-mid hover:border-sage bg-cream/60 p-5 text-center transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp3,.wav,.m4a"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                />
                {upload ? (
                  <div>
                    <p className="text-sm font-bold text-bark-deep">{upload.filename}</p>
                    <p className="text-xs text-bark-soft">
                      {(displayPockets ?? upload.pockets).topic} · {upload.pockets.pockets.length} pockets
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-bold text-bark-deep">{ui.student.dropHint}</p>
                    <p className="text-xs text-bark-soft mt-0.5">{ui.student.dropSub}</p>
                  </div>
                )}
              </div>

              {upload && displayPockets && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                      {ui.student.pocketsTitle}
                    </p>
                    {translatingPockets && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-bark-soft">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {ui.langBar.translating}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {displayPockets.pockets.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-cream border border-sand-mid p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-bark-deep">
                          {p.id}. {renderBionic(p.concept, acc.bionicReading)}
                        </p>
                        <button
                          type="button"
                          onClick={() => speakText(`${p.concept}. ${p.key_points.join(". ")}`, lang)}
                          className="text-xs font-bold text-sage-hi hover:underline shrink-0"
                        >
                          {ui.student.readAloud}
                        </button>
                      </div>
                      <ul className="space-y-1 text-xs text-bark-deep">
                        {p.key_points.map((kp, i) => (
                          <li key={i} className="leading-relaxed">
                            • {renderBionic(kp, acc.bionicReading)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  </div>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="text-xs font-bold text-bark-soft hover:text-bark-deep underline"
                    >
                      {ui.student.stopRead}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 3-Tier Universal Learning Formats */}
            <section className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-4">
              <div>
                <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
                  <Presentation className="w-4 h-4 text-sage-hi" />
                  {ui.student.pipelineTitle}
                </h2>
                <p className="text-xs text-bark-soft mt-0.5">{ui.student.pipelineSub}</p>
              </div>

              <NeedChipPicker
                needs={localizedNeeds}
                selected={selectedNeeds}
                accent="sage"
                helperHint={ui.pipeline.hoverHint}
                howHelpsLabel={ui.pipeline.howHelps}
                onToggle={(id) =>
                  setSelectedNeeds((prev) =>
                    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                  )
                }
              />

              <p className="text-xs bg-sage-lo border border-sage-mid rounded-xl px-3 py-2 text-sage-hi font-semibold">
                {recs.rationale}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {localizedMethods.map((m) => (
                  <MethodFormatCard
                    key={m.id}
                    method={m}
                    isRecommended={recs.recommendedIds.includes(m.id)}
                    badgeText={ui.pipeline.bestFit}
                    accent="sage"
                    showTierBadge
                    bestForLabel={ui.pipeline.bestFor}
                    evidenceLabel={ui.pipeline.evidence}
                    onSelect={() => proposeStudyPack(m.id)}
                  />
                ))}
              </div>

              {completedArtifacts.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-sand-mid">
                  <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                    {ui.student.readyPacks}
                  </p>
                  {completedArtifacts.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-sage-lo border border-sage-mid px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-bark-deep truncate">{item.title}</p>
                        <p className="text-xs text-sage-hi truncate">{item.summary}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(Boolean(item.previewData) || Boolean(item.downloadUrl)) && (
                          <button
                            type="button"
                            onClick={() => setActivePreview(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-parch border border-sage-mid text-bark-deep text-xs font-bold hover:border-sage transition-colors"
                          >
                            {ui.langBar.preview}
                          </button>
                        )}
                        <a
                          href={item.downloadUrl}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage-hi text-white text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </section>
          </div>

          <div className={`${mobileView === "chat" ? "block" : "hidden"} lg:block lg:sticky lg:top-20 min-w-0`}>
            <IlmAgentChat
              role="student"
              fileId={upload?.id ?? null}
              fileName={upload?.filename ?? null}
              mood={mood}
              generatedOutputs={completedArtifacts.map((a) => a.title)}
              onLoadSample={loadSample}
              onActionCompleted={handleActionCompleted}
              onPreviewAction={(action) => {
                if (action.result?.downloadUrl && action.result.artifactKind && action.result.artifactKind !== "weekly_report") {
                  setActivePreview({
                    id: action.id,
                    title: action.title.replace(/^Generate\s+/, ""),
                    kind: action.result.artifactKind,
                    downloadUrl: action.result.downloadUrl,
                    summary: action.result.summary,
                    previewData: action.result.previewData,
                    originalLang: ((action.args?.language as Language | undefined) || lang),
                  });
                }
              }}
              externalPrompt={aacChatPrompt}
              onExternalPromptConsumed={() => setAacChatPrompt(null)}
              embedded
            />
          </div>
        </div>
      </main>

      <ArtifactPreviewModal
        item={activePreview}
        onClose={() => setActivePreview(null)}
        onSendToChat={(text) => {
          setAacChatPrompt(text);
          setMobileView("chat");
        }}
      />

      <ConfirmModal
        action={modalAction}
        busy={modalBusy}
        onConfirm={() => resolveModal(true)}
        onCancel={() => resolveModal(false)}
      />
    </div>
  );
}
