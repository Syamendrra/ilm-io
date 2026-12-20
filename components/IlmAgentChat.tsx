"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Globe,
  Loader2,
  Send,
  Sparkles,
  Volume2,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import { getStarterPrompts } from "@/lib/agent/config";
import { speakText } from "@/lib/accessibility";
import { renderBionicInline } from "@/components/BionicText";
import { LANG_SHORT, translateBatch } from "@/lib/i18n/translate-client";
import { useApp } from "@/app/providers";
import type {
  Language,
  MoodKey,
  PendingAction,
  RetrievedCitation,
  Role,
  ToolTrace,
} from "@/lib/store/types";

const PEEK_LANGS: Language[] = ["en", "ms", "zh", "ta", "rojak"];

interface ChatMessageItem {
  id: string;
  from: "user" | "assistant";
  text: string;
  originalLang?: Language;
  originalText?: string;
  translations?: Partial<Record<Language, string>>;
  overrideLang?: Language | null;
  citations?: RetrievedCitation[];
  toolTraces?: ToolTrace[];
  pendingAction?: PendingAction | null;
  clarificationOptions?: string[];
  suggestions?: string[];
}

function renderFormattedText(text: string, bionic: boolean) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-base leading-relaxed">
      {lines.map((line, i) => {
        const t = line.trim();
        if (!t) return <div key={i} className="h-1" />;
        const isBullet = /^[-•*]\s+/.test(t);
        const content = isBullet ? t.replace(/^[-•*]\s+/, "") : t;
        const segments = content.split(
          /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[KB-[A-Z0-9-]+\s*§?[^\]]*\])/g
        );
        const rendered = segments.map((seg, j) => {
          if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
            return <strong key={j}>{seg.slice(2, -2)}</strong>;
          }
          if (seg.startsWith("*") && seg.endsWith("*") && !seg.startsWith("**") && seg.length > 2) {
            return (
              <em key={j} className="italic">
                {renderBionicInline(seg.slice(1, -1), bionic)}
              </em>
            );
          }
          if (seg.startsWith("`") && seg.endsWith("`")) {
            return (
              <code key={j} className="px-1 py-0.5 rounded bg-black/10 text-sm font-mono">
                {seg.slice(1, -1)}
              </code>
            );
          }
          if (/^\[KB-[A-Z0-9-]+/.test(seg)) {
            return (
              <span
                key={j}
                className="inline-block px-1.5 py-0.5 rounded bg-dust-lo text-dust-hi text-xs font-bold mx-0.5"
              >
                {seg}
              </span>
            );
          }
          return <span key={j}>{renderBionicInline(seg, bionic)}</span>;
        });

        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />
              <span>{rendered}</span>
            </div>
          );
        }
        return <p key={i}>{rendered}</p>;
      })}
    </div>
  );
}

export function IlmAgentChat({
  role,
  fileId,
  fileName,
  mood = "okay",
  generatedOutputs = [],
  onLoadSample,
  onActionCompleted,
  onPreviewAction,
  externalPrompt,
  onExternalPromptConsumed,
  defaultOpen = false,
  embedded = false,
}: {
  role: Role;
  fileId: string | null;
  fileName?: string | null;
  mood?: MoodKey;
  generatedOutputs?: string[];
  onLoadSample?: () => Promise<void>;
  onActionCompleted?: (action: PendingAction) => void;
  onPreviewAction?: (action: PendingAction) => void;
  externalPrompt?: string | null;
  onExternalPromptConsumed?: () => void;
  defaultOpen?: boolean;
  embedded?: boolean;
}) {
  const { lang, acc, ui } = useApp();
  const isEducator = role === "educator";
  const starterPrompts = getStarterPrompts(role, lang);

  const welcomeText = isEducator
    ? fileId
      ? ui.chat.welcomeEducatorFile
      : ui.chat.welcomeEducatorNoFile
    : fileId
      ? ui.chat.welcomeStudentFile
      : ui.chat.welcomeStudentNoFile;

  const [open, setOpen] = useState(embedded || defaultOpen);
  const [sessionId] = useState(
    () => `sess-${role}-${Math.random().toString(36).slice(2, 10)}`
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    { id: "welcome", from: "assistant", text: welcomeText, originalText: welcomeText, originalLang: lang },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [expandedCiteId, setExpandedCiteId] = useState<string | null>(null);
  const [promptsOpen, setPromptsOpen] = useState(true);
  const [translatingAll, setTranslatingAll] = useState(false);
  const [translatingMsgId, setTranslatingMsgId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessageItem[]>(messages);
  messagesRef.current = messages;

  // Always update welcome message whenever language or file state changes
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === "welcome"
          ? { ...m, text: welcomeText, originalText: welcomeText, originalLang: lang }
          : m
      )
    );
  }, [lang, welcomeText]);

  // Auto-translate all prior assistant messages when global language changes
  useEffect(() => {
    const current = messagesRef.current;
    // Clear any per-message overrides so the global switch applies universally
    setMessages((prev) => prev.map((m) => (m.overrideLang ? { ...m, overrideLang: null } : m)));

    const toTranslate = current.filter(
      (m) =>
        m.from === "assistant" &&
        m.id !== "welcome" &&
        (m.originalLang ?? "en") !== lang &&
        !m.translations?.[lang]
    );
    if (toTranslate.length === 0) {
      setTranslatingAll(false);
      return;
    }

    let cancelled = false;
    setTranslatingAll(true);
    translateBatch(
      toTranslate.map((m) => ({ key: m.id, text: m.originalText ?? m.text })),
      lang
    )
      .then((map) => {
        if (cancelled) return;
        setMessages((prev) =>
          prev.map((m) => {
            const tr = map[m.id];
            if (!tr) return m;
            return {
              ...m,
              translations: { ...(m.translations ?? {}), [lang]: tr },
            };
          })
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslatingAll(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  async function peekMessageLang(msg: ChatMessageItem, target: Language) {
    const baseLang = msg.originalLang ?? "en";
    if (target === lang) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, overrideLang: null } : m))
      );
      return;
    }
    if (target === baseLang || msg.translations?.[target]) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, overrideLang: target } : m))
      );
      return;
    }
    setTranslatingMsgId(msg.id);
    try {
      const map = await translateBatch(
        [{ key: msg.id, text: msg.originalText ?? msg.text }],
        target
      );
      const tr = map[msg.id];
      if (tr) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id
              ? {
                  ...m,
                  overrideLang: target,
                  translations: { ...(m.translations ?? {}), [target]: tr },
                }
              : m
          )
        );
      }
    } finally {
      setTranslatingMsgId(null);
    }
  }

  function getDisplayText(msg: ChatMessageItem): { text: string; activeLang: Language } {
    if (msg.from === "user" || msg.id === "welcome") {
      return { text: msg.text, activeLang: msg.originalLang ?? lang };
    }
    const baseLang = msg.originalLang ?? "en";
    const target = msg.overrideLang ?? lang;
    if (target === baseLang) {
      return { text: msg.originalText ?? msg.text, activeLang: baseLang };
    }
    return {
      text: msg.translations?.[target] ?? msg.originalText ?? msg.text,
      activeLang: msg.translations?.[target] ? target : baseLang,
    };
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? input).trim();
      if (!text || thinking) return;

      if (
        (text === "Load Sample KSSM Notes" ||
          text === "Load Sample Study Notes" ||
          text === "Muat Nota Contoh" ||
          text === "加载示例学习笔记" ||
          text === "மாதிரி குறிப்பு ஏற்று") &&
        onLoadSample
      ) {
        setInput("");
        await onLoadSample();
        return;
      }

      setInput("");
      setMessages((prev) => [...prev, { id: `u-${Date.now()}`, from: "user", text }]);
      setThinking(true);
      setPromptsOpen(false);

      try {
        const res = await fetch("/api/agent/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            role,
            message: text,
            lang: lang as Language,
            mood,
            fileId,
            generatedOutputs,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Agent request failed.");
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            from: "assistant",
            text: data.message,
            originalText: data.message,
            originalLang: lang,
            citations: data.citations ?? [],
            toolTraces: data.toolTraces ?? [],
            pendingAction: data.pendingAction ?? null,
            clarificationOptions: data.clarificationOptions ?? [],
            suggestions: data.suggestions ?? [],
          },
        ]);
        if (acc.autoRead) speakText(data.message, lang);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not reach the agent.";
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, from: "assistant", text: `Error: ${msg}` },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [acc.autoRead, fileId, generatedOutputs, input, lang, mood, onLoadSample, role, sessionId, thinking]
  );

  // Allow AAC Board to send built sentences directly to chat
  useEffect(() => {
    if (externalPrompt && externalPrompt.trim()) {
      setOpen(true);
      sendMessage(externalPrompt);
      onExternalPromptConsumed?.();
    }
  }, [externalPrompt, onExternalPromptConsumed, sendMessage]);

  async function handleConfirm(msgId: string, actionId: string, approved: boolean) {
    setResolvingId(actionId);
    try {
      const res = await fetch("/api/agent/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionId, approved }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not resolve action.");
      const resolved = data.action as PendingAction;
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, pendingAction: resolved } : m))
      );
      if (approved && resolved.status === "confirmed") {
        onActionCompleted?.(resolved);
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : "Confirmation failed.";
      setMessages((prev) => [
        ...prev,
        { id: `ce-${Date.now()}`, from: "assistant", text: `Action failed: ${errText}` },
      ]);
    } finally {
      setResolvingId(null);
    }
  }

  const accentBg = isEducator ? "bg-terra" : "bg-sage";
  const accentChip = isEducator
    ? "bg-terra-lo text-terra-hi border-terra-mid hover:bg-terra-mid/50"
    : "bg-sage-lo text-sage-hi border-sage-mid hover:bg-sage-mid/50";

  const chatPanel = (
    <div
      className={`bg-parch border border-sand-mid flex flex-col overflow-hidden ${
        embedded
          ? "rounded-2xl shadow-sm h-[calc(100dvh-14.5rem)] lg:h-[calc(100dvh-6.25rem)] min-h-[460px]"
          : "fixed inset-0 sm:inset-auto sm:bottom-24 sm:right-6 sm:w-[440px] sm:h-[min(640px,80dvh)] rounded-none sm:rounded-2xl shadow-2xl z-50"
      }`}
    >
      <div className={`${accentBg} px-4 py-3 flex items-center justify-between text-white shrink-0`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">
              {isEducator ? ui.chat.educatorTitle : ui.chat.studentTitle}
            </p>
            <p className="text-xs text-white/85 truncate">{ui.chat.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {fileId && (
            <span
              title={fileName ?? undefined}
              className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full"
            >
              {ui.chat.notesLoaded}
            </span>
          )}
          {!embedded && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/15"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 6 Starter Prompts always visible */}
      <div className="px-3 py-2 border-b border-sand-mid bg-cream/60 shrink-0">
        <button
          type="button"
          onClick={() => setPromptsOpen((o) => !o)}
          className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-bark-soft"
        >
          <span>
            {ui.chat.suggestedPrompts} ({starterPrompts.length})
          </span>
          {promptsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {promptsOpen && (
          <div className="mt-2 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {starterPrompts.map((sp) => (
              <button
                key={sp.id}
                type="button"
                disabled={thinking}
                onClick={() => sendMessage(sp.prompt)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors text-left disabled:opacity-50 ${accentChip}`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0">
        {translatingAll && (
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-bark-soft bg-honey-lo border border-honey/60 rounded-xl px-3 py-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            {ui.langBar.translating}
          </div>
        )}
        {messages.map((m) => {
          const displayed = getDisplayText(m);
          const isPeeking = Boolean(m.overrideLang && m.overrideLang !== lang);
          return (
          <div
            key={m.id}
            className={`flex flex-col ${m.from === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                m.from === "user"
                  ? `${accentBg} text-white rounded-tr-sm`
                  : "bg-sand text-bark-deep rounded-tl-sm border border-sand-mid"
              }`}
            >
              {m.from === "assistant" ? renderFormattedText(displayed.text, acc.bionicReading) : (
                <p className="text-base leading-relaxed">{m.text}</p>
              )}
              {m.from === "assistant" && m.id !== "welcome" && (
                <div className="mt-2 pt-1.5 border-t border-sand-mid/70 flex flex-wrap items-center justify-between gap-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1">
                    <Globe className="w-2.5 h-2.5 text-bark-soft" />
                    {PEEK_LANGS.map((pl) => {
                      const active = displayed.activeLang === pl;
                      return (
                        <button
                          key={pl}
                          type="button"
                          disabled={translatingMsgId === m.id}
                          onClick={() => peekMessageLang(m, pl)}
                          className={`px-1.5 py-0.5 rounded font-bold transition-colors ${
                            active
                              ? isEducator
                                ? "bg-terra text-white"
                                : "bg-sage-hi text-white"
                              : "bg-parch text-bark-soft border border-sand-mid hover:text-bark-deep"
                          }`}
                        >
                          {LANG_SHORT[pl]}
                        </button>
                      );
                    })}
                    {translatingMsgId === m.id && (
                      <Loader2 className="w-3 h-3 animate-spin text-bark-soft ml-0.5" />
                    )}
                    {isPeeking && (
                      <span className="ml-0.5 text-bark font-bold">({ui.langBar.tempPrefix})</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(displayed.text, displayed.activeLang)}
                    aria-label={ui.langBar.readAloud}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-parch border border-sand-mid text-bark-soft hover:text-bark-deep font-bold"
                  >
                    <Volume2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}
            </div>

            {m.toolTraces && m.toolTraces.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1 max-w-[94%]">
                {m.toolTraces.map((tr, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${
                      tr.status === "awaiting_confirmation"
                        ? "bg-honey-lo border-honey text-bark"
                        : tr.status === "missing_prerequisite"
                          ? "bg-terra-lo border-terra-mid text-terra-hi"
                          : "bg-parch border-sand-mid text-bark-soft"
                    }`}
                  >
                    <Wrench className="w-2.5 h-2.5" />
                    {tr.summary}
                  </span>
                ))}
              </div>
            )}

            {m.citations && m.citations.length > 0 && (
              <div className="mt-1.5 space-y-1 max-w-[94%]">
                <div className="flex flex-wrap gap-1">
                  {m.citations.map((c) => {
                    const key = `${m.id}-${c.chunkId}`;
                    const expanded = expandedCiteId === key;
                    return (
                      <button
                        key={c.chunkId}
                        type="button"
                        onClick={() => setExpandedCiteId(expanded ? null : key)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-dust-lo text-dust-hi text-xs font-bold border border-dust/25 hover:opacity-85"
                      >
                        <BookOpen className="w-2.5 h-2.5" />
                        {c.sourceId} · {c.section.slice(0, 24)}
                      </button>
                    );
                  })}
                </div>
                {m.citations.map((c) => {
                  const key = `${m.id}-${c.chunkId}`;
                  if (expandedCiteId !== key) return null;
                  return (
                    <div
                      key={key}
                      className="rounded-xl bg-parch border border-dust/30 p-2.5 text-xs text-bark-deep shadow-xs"
                    >
                      <p className="font-bold text-dust-hi">
                        {c.sourceTitle} — {c.section} (score: {c.score})
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-bark-soft leading-relaxed">
                        {c.excerpt}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {m.pendingAction && (
              <div className="mt-2 w-full max-w-[95%] rounded-2xl border-2 border-honey bg-parch p-3.5 shadow-sm space-y-2.5">
                <div className="flex items-start gap-2">
                  {m.pendingAction.status === "pending" && (
                    <AlertTriangle className="w-4 h-4 text-bark shrink-0 mt-0.5" />
                  )}
                  {m.pendingAction.status === "confirmed" && (
                    <CheckCircle2 className="w-4 h-4 text-sage-hi shrink-0 mt-0.5" />
                  )}
                  {(m.pendingAction.status === "cancelled" ||
                    m.pendingAction.status === "failed") && (
                    <XCircle className="w-4 h-4 text-terra-hi shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-bark">
                      {m.pendingAction.status === "pending"
                        ? ui.chat.confirmRequired
                        : m.pendingAction.status === "confirmed"
                          ? ui.chat.confirmedDone
                          : m.pendingAction.status === "cancelled"
                            ? ui.chat.cancelled
                            : ui.chat.failed}
                    </p>
                    <p className="text-xs font-bold text-bark-deep">
                      {m.pendingAction.title}
                    </p>
                  </div>
                </div>

                <div className="bg-sand/80 rounded-xl p-2 space-y-1 text-xs">
                  {m.pendingAction.parametersPreview.map((p) => (
                    <div key={p.label} className="flex justify-between gap-2">
                      <span className="text-bark-soft">{p.label}:</span>
                      <span className="font-bold text-bark-deep text-right">{p.value}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-bark-soft">{m.pendingAction.costNote}</p>

                {m.pendingAction.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={resolvingId === m.pendingAction.id}
                      onClick={() => handleConfirm(m.id, m.pendingAction!.id, true)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
                    >
                      {resolvingId === m.pendingAction.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {ui.chat.confirmBtn}
                    </button>
                    <button
                      type="button"
                      disabled={resolvingId === m.pendingAction.id}
                      onClick={() => handleConfirm(m.id, m.pendingAction!.id, false)}
                      className="px-3.5 py-2 rounded-xl bg-sand border border-sand-mid text-bark-deep text-xs font-bold"
                    >
                      {ui.chat.cancelBtn}
                    </button>
                  </div>
                )}

                {m.pendingAction.status === "confirmed" && m.pendingAction.result && (
                  <div className="rounded-xl bg-sage-lo border border-sage-mid p-2.5 space-y-2">
                    <p className="text-xs font-semibold text-sage-hi">
                      {m.pendingAction.result.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {onPreviewAction &&
                        m.pendingAction.result.previewData !== undefined &&
                        m.pendingAction.result.artifactKind &&
                        m.pendingAction.result.artifactKind !== "weekly_report" && (
                          <button
                            type="button"
                            onClick={() => onPreviewAction(m.pendingAction!)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-parch border border-sage-mid text-bark-deep text-xs font-bold hover:border-sage transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                        )}
                      {m.pendingAction.result.downloadUrl && (
                        <a
                          href={m.pendingAction.result.downloadUrl}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-hi text-white text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {ui.chat.downloadBtn}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {m.clarificationOptions && m.clarificationOptions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                {m.clarificationOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={thinking}
                    onClick={() => sendMessage(opt)}
                    className="text-xs font-bold px-2.5 py-1 rounded-full bg-honey-lo border border-honey text-bark-deep"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {m.suggestions && m.suggestions.length > 0 && m.id === messages[messages.length - 1]?.id && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {m.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={thinking}
                    onClick={() => sendMessage(s)}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-parch border border-sand-mid text-bark-soft hover:text-bark-deep"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          );
        })}

        {thinking && (
          <div className="flex items-center gap-2 text-xs text-bark-soft bg-sand border border-sand-mid rounded-2xl px-3.5 py-2.5 w-fit">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {ui.chat.thinking}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-sand-mid bg-cream/60 flex gap-2 shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          disabled={thinking}
          placeholder={isEducator ? ui.chat.placeholderEducator : ui.chat.placeholderStudent}
          className="flex-1 bg-parch border border-sand-mid rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-bark-deep placeholder-bark-faint focus:outline-none focus:ring-2 focus:ring-sage min-h-[44px]"
        />
        <button
          type="button"
          disabled={thinking || !input.trim()}
          onClick={() => sendMessage()}
          aria-label="Send message"
          className={`w-11 h-11 rounded-xl ${accentBg} text-white flex items-center justify-center hover:opacity-90 disabled:opacity-40 shrink-0`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  if (embedded) return chatPanel;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={isEducator ? ui.chat.educatorTitle : ui.chat.studentTitle}
        className={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full shadow-lg text-white font-bold text-sm hover:opacity-90 transition-opacity min-h-[48px] ${accentBg}`}
      >
        {open ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
        <span>{open ? "Close" : isEducator ? ui.chat.educatorTitle : ui.chat.studentTitle}</span>
      </button>
      {open && chatPanel}
    </>
  );
}
