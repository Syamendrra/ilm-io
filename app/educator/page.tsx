"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ClipboardCheck,
  Download,
  Loader2,
  Presentation,
  Sparkles,
  Upload,
} from "lucide-react";
import { HeaderNav } from "@/components/HeaderNav";
import { IlmAgentChat } from "@/components/IlmAgentChat";
import { ConfirmModal } from "@/components/ConfirmModal";
import { EducatorRosterManager } from "@/components/EducatorRosterManager";
import { ArtifactPreviewModal, type PreviewableArtifact } from "@/components/ArtifactPreviewModal";
import { MethodFormatCard, NeedChipPicker } from "@/components/InclusivePicker";
import { BionicText } from "@/components/BionicText";
import { useApp } from "@/app/providers";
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
  PendingAction,
  PocketsData,
  PublicUserAccount,
  StudentProfile,
  WeeklyReport,
} from "@/lib/store/types";

interface UploadInfo {
  id: string;
  filename: string;
  wordCount: number;
  chunkCount: number;
  pockets: PocketsData;
}

type GeneratedItem = PreviewableArtifact;

export default function EducatorPage() {
  const { lang, ui } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [upload, setUpload] = useState<UploadInfo | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [unenrolled, setUnenrolled] = useState<PublicUserAccount[]>([]);
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [selectedNeeds, setSelectedNeeds] = useState<AccessibilityNeed[]>(["adhd", "dyslexia"]);
  const [generatedOutputs, setGeneratedOutputs] = useState<GeneratedItem[]>([]);
  const [activePreview, setActivePreview] = useState<GeneratedItem | null>(null);
  const [modalAction, setModalAction] = useState<PendingAction | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");
  const [mobileView, setMobileView] = useState<"studio" | "chat">("studio");

  const loadRoster = useCallback(async () => {
    const stuRes = await fetch("/api/students").then((r) => r.json());
    setStudents(stuRes.students ?? []);
    setUnenrolled(stuRes.unenrolledAccounts ?? []);
  }, []);

  useEffect(() => {
    Promise.all([
      loadRoster(),
      fetch("/api/reports").then((r) => r.json()),
      fetch("/api/upload").then((r) => r.json()),
    ]).then(([, rptRes, upRes]) => {
      setReports(rptRes.reports ?? []);
      if (upRes.uploads?.length > 0) {
        const latest = upRes.uploads[0];
        setUpload({
          id: latest.id,
          filename: latest.filename,
          wordCount: latest.wordCount,
          chunkCount: latest.chunkCount,
          pockets: latest.pockets,
        });
      }
    });
  }, [loadRoster]);

  async function handleFileUpload(file: File) {
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("role", "educator");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUpload(data);
      setStatusBanner(`Indexed "${data.filename}" (${data.chunkCount} RAG chunks).`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function loadSample() {
    setUploading(true);
    setUploadError("");
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loadSample: true, role: "educator" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load sample notes");
      setUpload(data);
      setStatusBanner(
        `Loaded sample KSSM notes "${data.filename}" (${data.chunkCount} RAG chunks).`
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Sample load failed");
    } finally {
      setUploading(false);
    }
  }

  async function proposeArtifact(artifactType: LearningMethodId) {
    if (!upload) {
      setUploadError("Please upload lesson notes or click 'Load Sample KSSM Notes' first.");
      return;
    }
    setUploadError("");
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
        role: "educator",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setUploadError(data.error || "Could not prepare action.");
      return;
    }
    setModalAction(data.pendingAction);
  }

  async function proposeWeeklyReport() {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weekLabel: `Week ${getIsoWeek(new Date())} · ${new Date().toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        })}`,
      }),
    });
    const data = await res.json();
    if (res.ok && data.pendingAction) {
      setModalAction(data.pendingAction);
    }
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
          setStatusBanner(resolved.result?.summary ?? "Action completed.");
        } else if (!approved) {
          setStatusBanner(`Cancelled: ${resolved.title}`);
        }
      }
      setModalAction(null);
    } finally {
      setModalBusy(false);
    }
  }

  function handleActionCompleted(action: PendingAction) {
    if (action.result?.report) {
      setReports((prev) => [action.result!.report!, ...prev]);
    }
    if (action.result?.downloadUrl && action.result.artifactKind && action.result.artifactKind !== "weekly_report") {
      const item: GeneratedItem = {
        id: action.id,
        title: action.title.replace(/^Generate\s+/, ""),
        kind: action.result.artifactKind,
        downloadUrl: action.result.downloadUrl,
        summary: action.result.summary,
        previewData: action.result.previewData,
        originalLang: ((action.args?.language as Language | undefined) || lang),
      };
      setGeneratedOutputs((prev) => [item, ...prev]);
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
      <HeaderNav active="educator" />

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 space-y-5"
      >
        <div className="rounded-2xl sm:rounded-3xl bg-parch border border-sand-mid p-4 sm:p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-terra-hi">
              {ui.educator.eyebrow}
            </p>
            <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-bark-deep">
              {ui.educator.title}
            </h1>
            <p className="text-xs sm:text-sm text-bark-soft mt-1">
              <BionicText text={ui.educator.subtitle} />
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={loadSample}
              disabled={uploading}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 min-h-[42px]"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {ui.educator.loadSample}
            </button>
            <button
              type="button"
              onClick={proposeWeeklyReport}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-terra text-white text-xs font-bold hover:opacity-90 min-h-[42px]"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {ui.educator.draftReport}
            </button>
          </div>
        </div>

        {/* Sticky Mobile / Portrait Tablet View Switcher (< lg) */}
        <div className="lg:hidden sticky top-[65px] z-20 bg-cream/95 backdrop-blur py-1.5">
          <div className="grid grid-cols-2 gap-1.5 bg-sand p-1 rounded-xl border border-sand-mid">
            <button
              type="button"
              onClick={() => setMobileView("studio")}
              className={`py-2 rounded-lg text-xs font-bold min-h-[40px] ${
                mobileView === "studio" ? "bg-parch text-bark-deep shadow-xs" : "text-bark-soft"
              }`}
            >
              {ui.pipeline.studioTab}
            </button>
            <button
              type="button"
              onClick={() => setMobileView("chat")}
              className={`py-2 rounded-lg text-xs font-bold min-h-[40px] ${
                mobileView === "chat" ? "bg-terra text-white shadow-xs" : "text-bark-soft"
              }`}
            >
              {ui.pipeline.chatTab}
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
        {uploadError && (
          <div className="rounded-xl bg-terra-lo border border-terra-mid px-4 py-2.5 text-xs font-bold text-terra-hi flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_450px] 2xl:grid-cols-[minmax(0,1fr)_500px] lg:gap-6 xl:gap-8 items-start">
          <div className={`${mobileView === "studio" ? "block" : "hidden"} lg:block space-y-5 lg:space-y-6 min-w-0`}>
            {/* 1. Upload */}
            <section className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
                  <Upload className="w-4 h-4 text-terra" />
                  {ui.educator.uploadTitle}
                </h2>
                {upload && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sage-lo text-sage-hi">
                    {upload.chunkCount} chunks
                  </span>
                )}
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-sand-mid hover:border-terra bg-cream/60 p-5 text-center transition-colors"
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
                {uploading ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-bark-soft">
                    <Loader2 className="w-6 h-6 animate-spin text-terra" />
                    Extracting &amp; indexing...
                  </div>
                ) : upload ? (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-bark-deep">{upload.filename}</p>
                    <p className="text-xs text-bark-soft inline-flex items-center justify-center gap-1.5 flex-wrap">
                      <strong>{(displayPockets ?? upload.pockets).topic}</strong> · {upload.wordCount} words ·{" "}
                      {upload.pockets.pockets.length} pockets
                      {translatingPockets && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {ui.langBar.translating}
                        </span>
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-bark-deep">{ui.educator.dropHint}</p>
                    <p className="text-xs text-bark-soft">{ui.educator.dropSub}</p>
                  </div>
                )}
              </div>
            </section>

            {/* 2. 3-Tier Universal Inclusive Pipeline */}
            <section className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-4">
              <div>
                <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
                  <Presentation className="w-4 h-4 text-terra" />
                  {ui.educator.pipelineTitle}
                </h2>
                <p className="text-xs text-bark-soft mt-0.5">{ui.educator.pipelineSub}</p>
              </div>

              <NeedChipPicker
                needs={localizedNeeds}
                selected={selectedNeeds}
                accent="terra"
                helperHint={ui.pipeline.hoverHint}
                howHelpsLabel={ui.pipeline.howHelps}
                onToggle={(id) =>
                  setSelectedNeeds((prev) =>
                    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                  )
                }
              />

              <p className="text-xs bg-honey-lo border border-honey/60 rounded-xl px-3 py-2 text-bark-deep">
                <strong>{ui.pipeline.recommended}</strong> {recs.rationale}
              </p>

              {[1, 2, 3].map((tier) => (
                <div key={tier} className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                    {tier === 1
                      ? ui.pipeline.tier1
                      : tier === 2
                        ? ui.pipeline.tier2
                        : ui.pipeline.tier3}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5">
                    {localizedMethods.filter((m) => m.tier === tier).map((m) => (
                      <MethodFormatCard
                        key={m.id}
                        method={m}
                        isRecommended={recs.recommendedIds.includes(m.id)}
                        badgeText={ui.pipeline.match}
                        accent="terra"
                        bestForLabel={ui.pipeline.bestFor}
                        evidenceLabel={ui.pipeline.evidence}
                        onSelect={() => proposeArtifact(m.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {generatedOutputs.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-sand-mid">
                  <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                    {ui.educator.generatedTitle}
                  </p>
                  {generatedOutputs.map((out) => (
                    <div
                      key={out.id}
                      className="rounded-xl bg-sage-lo border border-sage-mid px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-bark-deep truncate">{out.title}</p>
                        <p className="text-xs text-sage-hi truncate">{out.summary}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(Boolean(out.previewData) || Boolean(out.downloadUrl)) && (
                          <button
                            type="button"
                            onClick={() => setActivePreview(out)}
                            className="px-2.5 py-1.5 rounded-lg bg-parch border border-sage-mid text-bark-deep text-xs font-bold hover:border-sage transition-colors"
                          >
                            {ui.langBar.preview}
                          </button>
                        )}
                        <a
                          href={out.downloadUrl}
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

            {/* 3. Roster Enrollment & Manual Entry */}
            <EducatorRosterManager
              students={students}
              unenrolledAccounts={unenrolled}
              onChanged={loadRoster}
              onNotify={(msg) => setStatusBanner(msg)}
            />

            {/* 4. Weekly Reports */}
            <section className="rounded-2xl bg-parch border border-sand-mid p-4 sm:p-5 space-y-3">
              <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-terra" />
                {ui.educator.reportsTitle} ({reports.length})
              </h2>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl bg-cream border border-sand-mid p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-bark-deep">{r.weekLabel}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sage-lo text-sage-hi">
                          Confirmed ✓
                        </span>
                        {r.downloadUrl && (
                          <a
                            href={r.downloadUrl}
                            className="inline-flex items-center gap-1 text-xs font-bold text-terra-hi underline"
                          >
                            <Download className="w-3 h-3" /> HTML/PDF
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-bark-soft leading-relaxed">
                      <BionicText text={r.summary} />
                    </p>
                    <p className="text-xs text-bark-deep">
                      <strong>Priority:</strong> {r.focusStudents.join(", ") || "None"} ·{" "}
                      <strong>Citations:</strong> {r.citationsUsed.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className={`${mobileView === "chat" ? "block" : "hidden"} lg:block lg:sticky lg:top-20 min-w-0`}>
            <IlmAgentChat
              role="educator"
              fileId={upload?.id ?? null}
              fileName={upload?.filename ?? null}
              generatedOutputs={generatedOutputs.map((o) => o.title)}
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
              embedded
            />
          </div>
        </div>
      </main>

      <ArtifactPreviewModal
        item={activePreview}
        onClose={() => setActivePreview(null)}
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

function getIsoWeek(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
