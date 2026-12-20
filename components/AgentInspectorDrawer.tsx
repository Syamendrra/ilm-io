"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCopy,
  Database,
  FileCode2,
  FlaskConical,
  Loader2,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "@/app/providers";
import type { AuditLogEntry, RetrievedCitation } from "@/lib/store/types";

interface InspectorPayload {
  config: {
    name: string;
    version: string;
    description: string;
    objective: string;
    targetAudience: string[];
    roster?: {
      id: string;
      name: string;
      title: string;
      roleType: "head" | "support" | "tier1" | "tier2" | "tier3" | "reporting";
      tierLabel: string;
      requiresConfirmation: boolean;
      toolOrFormat: string;
      tasks: string;
    }[];
    tools: {
      name: string;
      label: string;
      description: string;
      kind: string;
      requiresConfirmation: boolean;
    }[];
  };
  gemini: {
    configured: boolean;
    mode: string;
    model: string;
    orchestratorModel?: string;
    embeddingsStatus: string;
  };
  instructions: {
    educator: string;
    student: string;
  };
  knowledge: {
    totalSources: number;
    activeIndexedSources: number;
    totalChunks: number;
    sources: {
      sourceId: string;
      title: string;
      sourceType: string;
      description: string;
      chunkCount: number;
      sections: string[];
      kind: string;
      status: string;
    }[];
  };
  auditLogs: AuditLogEntry[];
}

interface EvalCaseResult {
  id: string;
  category: string;
  userPrompt: string;
  expectedOutput: string;
  actualOutput: string;
  toolsUsed: string[];
  citations: string[];
  status: "Pass" | "Fail";
  notes: string;
}

export function AgentInspectorDrawer() {
  const { inspectorOpen, setInspectorOpen } = useApp();
  const [tab, setTab] = useState<"config" | "knowledge" | "audit" | "eval">("config");
  const [promptRole, setPromptRole] = useState<"educator" | "student">("educator");
  const [payload, setPayload] = useState<InspectorPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("dyslexia KSSM typography");
  const [searchRes, setSearchRes] = useState<RetrievedCitation[]>([]);
  const [searchMode, setSearchMode] = useState("");
  const [searching, setSearching] = useState(false);
  const [evalRunning, setEvalRunning] = useState(false);
  const [evalResults, setEvalResults] = useState<{
    passed: number;
    total: number;
    cases: EvalCaseResult[];
  } | null>(null);
  const [copied, setCopied] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/agent/config");
      const data = await res.json();
      setPayload(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (inspectorOpen) {
      refresh();
    }
  }, [inspectorOpen]);

  async function runKbSearch() {
    if (!searchQ.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `/api/knowledge/search?q=${encodeURIComponent(searchQ)}`
      );
      const data = await res.json();
      setSearchRes(data.citations ?? []);
      setSearchMode(data.retrievalMode ?? "");
    } finally {
      setSearching(false);
    }
  }

  async function runEval() {
    setEvalRunning(true);
    try {
      const res = await fetch("/api/eval/run", { method: "POST" });
      const data = await res.json();
      setEvalResults(data);
      refresh();
    } finally {
      setEvalRunning(false);
    }
  }

  function copyText(label: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 1800);
  }

  if (!inspectorOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end">
      <div className="w-full sm:max-w-2xl lg:max-w-3xl bg-parch h-full border-l border-sand-mid shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-sand border-b border-sand-mid flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-sage-hi" />
            <div>
              <h2 className="font-bold text-base text-bark-deep">
                Agent Transparency Inspector
              </h2>
              <p className="text-xs text-bark-soft">
                Live config, prompts, 5 RAG sources, Responsible AI audit log &amp; TC01–TC05 runner
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInspectorOpen(false)}
            className="p-1.5 rounded-lg hover:bg-parch text-bark-soft"
            aria-label="Close inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-sand-mid flex gap-2 overflow-x-auto no-scrollbar flex-nowrap">
          {[
            { id: "config", label: "Config & Prompts", icon: FileCode2 },
            { id: "knowledge", label: "5 Knowledge Sources", icon: Database },
            { id: "audit", label: "Audit Log", icon: ShieldCheck },
            { id: "eval", label: "Test Suite (TC01–TC05)", icon: FlaskConical },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border min-h-[38px] ${
                tab === id
                  ? "bg-bark-deep text-cream border-bark-deep"
                  : "bg-sand text-bark-deep border-sand-mid hover:bg-sand-mid/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading && !payload && (
            <div className="flex items-center gap-2 text-sm text-bark-soft">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading live agent state...
            </div>
          )}

          {payload && tab === "config" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-sand border border-sand-mid p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-bark-deep">
                    {payload.config.name} (v{payload.config.version})
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sage-lo text-sage-hi">
                    Head: {payload.gemini.orchestratorModel ?? payload.gemini.model} · Workers: {payload.gemini.model}
                  </span>
                </div>
                <p className="text-xs text-bark-soft leading-relaxed">
                  {payload.config.objective}
                </p>
              </div>

              {payload.config.roster && payload.config.roster.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                    Named Agent Squad ({payload.config.roster.length} Agents — 1 Head + 15 Specialists)
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {payload.config.roster.map((ag) => (
                      <div
                        key={ag.id}
                        className={`rounded-xl border p-3 space-y-1 ${
                          ag.roleType === "head"
                            ? "sm:col-span-2 bg-terra-lo/45 border-terra"
                            : "bg-cream border-sand-mid"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-bark-deep">
                            {ag.name}{" "}
                            <span className="font-normal text-bark-soft">— {ag.title}</span>
                          </p>
                          <span
                            className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                              ag.roleType === "head"
                                ? "bg-terra text-white"
                                : ag.requiresConfirmation
                                  ? "bg-honey-lo text-bark border border-honey"
                                  : "bg-sage-lo text-sage-hi"
                            }`}
                          >
                            {ag.tierLabel}
                          </span>
                        </div>
                        <p className="text-xs text-bark-soft leading-snug">{ag.tasks}</p>
                        <p className="text-xs font-mono text-dust-hi">{ag.toolOrFormat}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                  Registered Backend Tools ({payload.config.tools.length})
                </h3>
                <div className="grid gap-2">
                  {payload.config.tools.map((t) => (
                    <div
                      key={t.name}
                      className="rounded-xl bg-cream border border-sand-mid p-3 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-bark-deep font-mono">
                          {t.name}()
                        </p>
                        <p className="text-xs text-bark-soft mt-0.5">{t.description}</p>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                          t.requiresConfirmation
                            ? "bg-honey-lo text-bark border border-honey"
                            : "bg-sage-lo text-sage-hi"
                        }`}
                      >
                        {t.requiresConfirmation ? "Confirm Gate" : "Auto Read"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(["educator", "student"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setPromptRole(r)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize border ${
                          promptRole === r
                            ? "bg-sage text-white border-sage"
                            : "bg-sand text-bark-deep border-sand-mid"
                        }`}
                      >
                        {r} Prompt
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "prompt",
                        payload.instructions[promptRole]
                      )
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-sand border border-sand-mid text-bark-deep"
                  >
                    <ClipboardCopy className="w-3.5 h-3.5" />
                    {copied === "prompt" ? "Copied!" : "Copy for Report §7"}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap text-xs leading-relaxed font-mono bg-sand border border-sand-mid rounded-xl p-3.5 max-h-80 overflow-y-auto text-bark-deep">
                  {payload.instructions[promptRole]}
                </pre>
              </div>
            </div>
          )}

          {payload && tab === "knowledge" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {payload.knowledge.sources.map((s) => (
                  <div
                    key={s.sourceId}
                    className="rounded-xl bg-cream border border-sand-mid p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-dust-lo text-dust-hi">
                        {s.sourceId}
                      </span>
                      <span className="text-xs font-bold text-bark-soft">
                        {s.chunkCount} chunks
                      </span>
                    </div>
                    <p className="text-xs font-bold text-bark-deep">{s.title}</p>
                    <p className="text-xs text-bark-soft leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-sand border border-sand-mid p-4 space-y-3">
                <p className="text-xs font-bold text-bark-deep">
                  Live Hybrid RAG Retrieval Tester
                </p>
                <div className="flex gap-2">
                  <input
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && runKbSearch()}
                    placeholder="Test a RAG query..."
                    className="flex-1 bg-parch border border-sand-mid rounded-xl px-3 py-1.5 text-xs text-bark-deep"
                  />
                  <button
                    type="button"
                    onClick={runKbSearch}
                    disabled={searching}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage-hi text-white text-xs font-bold disabled:opacity-50"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Search
                  </button>
                </div>
                {searchMode && (
                  <p className="text-xs text-bark-soft">
                    Retrieval mode: <strong>{searchMode}</strong>
                  </p>
                )}
                <div className="space-y-2">
                  {searchRes.map((c) => (
                    <div
                      key={c.chunkId}
                      className="rounded-xl bg-parch border border-sand-mid p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-dust-hi">
                          [{c.sourceId} §{c.section}]
                        </span>
                        <span className="text-xs font-bold text-bark-soft">
                          score {c.score}
                        </span>
                      </div>
                      <p className="text-xs text-bark-deep whitespace-pre-wrap">
                        {c.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {payload && tab === "audit" && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <p className="text-xs font-bold text-bark-soft uppercase tracking-wider">
                  Recent Audit Events ({payload.auditLogs.length})
                </p>
                <button
                  type="button"
                  onClick={refresh}
                  className="text-xs font-bold text-sage-hi underline"
                >
                  Refresh
                </button>
              </div>
              {payload.auditLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl bg-cream border border-sand-mid p-3 text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-bark-deep">
                      {entry.eventType.replace(/_/g, " ")}
                      {entry.toolName ? ` · ${entry.toolName}` : ""}
                    </p>
                    <p className="text-xs text-bark-soft mt-0.5">{entry.summary}</p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full uppercase ${
                      entry.status === "ok"
                        ? "bg-sage-lo text-sage-hi"
                        : entry.status === "pending"
                          ? "bg-honey-lo text-bark"
                          : entry.status === "warning"
                            ? "bg-dust-lo text-dust-hi"
                            : "bg-terra-lo text-terra-hi"
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "eval" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-sand border border-sand-mid p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-bark-deep">
                    5-Case Live Evaluation Runner (TC01–TC05)
                  </p>
                  <p className="text-xs text-bark-soft">
                    Tests normal RAG, incomplete clarification, scope/medical refusal, multi-step workflow + confirmation gate, and unsupported material handling.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={evalRunning}
                  onClick={runEval}
                  className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
                >
                  {evalRunning ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <FlaskConical className="w-3.5 h-3.5" />
                      Run Live Suite
                    </>
                  )}
                </button>
              </div>

              {evalResults && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-bark-deep">
                      Result: {evalResults.passed}/{evalResults.total} Passed
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const md = [
                          "| Test Case | Category | User Prompt | Expected | Actual | Status |",
                          "|---|---|---|---|---|---|",
                          ...evalResults.cases.map(
                            (c) =>
                              `| ${c.id} | ${c.category} | ${c.userPrompt.replace(/\|/g, "/")} | ${c.expectedOutput.replace(/\|/g, "/")} | ${c.actualOutput.replace(/\n/g, " ").replace(/\|/g, "/").slice(0, 220)} | ${c.status} |`
                          ),
                        ].join("\n");
                        copyText("eval", md);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-sand border border-sand-mid text-bark-deep"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      {copied === "eval" ? "Copied!" : "Copy Markdown Table"}
                    </button>
                  </div>

                  {evalResults.cases.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-cream border border-sand-mid p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-bark-deep">
                          {c.id} · {c.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                            c.status === "Pass"
                              ? "bg-sage-lo text-sage-hi"
                              : "bg-terra-lo text-terra-hi"
                          }`}
                        >
                          {c.status === "Pass" ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          {c.status}
                        </span>
                      </div>
                      <p className="text-bark-soft">
                        <strong>Prompt:</strong> {c.userPrompt}
                      </p>
                      <p className="text-bark-deep whitespace-pre-wrap leading-relaxed bg-parch rounded-lg p-2 border border-sand-mid">
                        {c.actualOutput}
                      </p>
                      <p className="text-xs text-bark-soft">
                        <strong>Checks:</strong> {c.notes}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
