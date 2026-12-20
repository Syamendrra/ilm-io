"use client";

import { useState } from "react";
import {
  Pencil,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useUi } from "@/app/providers";
import { ACCESSIBILITY_NEEDS } from "@/lib/pipeline/recommender";
import type {
  AccessibilityNeed,
  PublicUserAccount,
  StudentProfile,
} from "@/lib/store/types";

export function EducatorRosterManager({
  students,
  unenrolledAccounts,
  onChanged,
  onNotify,
}: {
  students: StudentProfile[];
  unenrolledAccounts: PublicUserAccount[];
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const ui = useUi();
  const [mode, setMode] = useState<"none" | "enroll" | "manual">("none");
  const [enrollQuery, setEnrollQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  // Manual / edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formLevel, setFormLevel] = useState("Grade 10");
  const [formNeeds, setFormNeeds] = useState<AccessibilityNeed[]>(["adhd"]);
  const [formProgress, setFormProgress] = useState(60);
  const [formCompletion, setFormCompletion] = useState(65);
  const [formAttention, setFormAttention] = useState(15);
  const [formTrend, setFormTrend] = useState<"improving" | "stable" | "declining">("stable");
  const [formNotes, setFormNotes] = useState("");

  function toggleNeed(id: AccessibilityNeed) {
    setFormNeeds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function resetForm() {
    setEditingId(null);
    setFormName("");
    setFormLevel("Grade 10");
    setFormNeeds(["adhd"]);
    setFormProgress(60);
    setFormCompletion(65);
    setFormAttention(15);
    setFormTrend("stable");
    setFormNotes("");
    setErr("");
  }

  function openEdit(s: StudentProfile) {
    setEditingId(s.id);
    setFormName(s.name);
    setFormLevel(s.formLevel);
    setFormNeeds(s.needs ?? ["adhd"]);
    setFormProgress(s.weeklyProgress);
    setFormCompletion(s.completionRatePct);
    setFormAttention(s.attentionSpanMinutes);
    setFormTrend(s.trend);
    setFormNotes(s.notes || s.attentionReason || "");
    setMode("manual");
    setErr("");
  }

  async function enrollAccount(payload: { userId?: string; query?: string }) {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/students/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enrollment failed");
      setEnrollQuery("");
      await onChanged();
      onNotify(`Enrolled "${data.student.name}" (${data.student.condition}).`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Enrollment failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveManualOrEdit() {
    if (!formName.trim()) {
      setErr("Student name is required.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const payload = {
        name: formName.trim(),
        formLevel: formLevel.trim() || "Form 4",
        needs: formNeeds.length > 0 ? formNeeds : ["adhd"],
        weeklyProgress: Number(formProgress),
        completionRatePct: Number(formCompletion),
        attentionSpanMinutes: Number(formAttention),
        trend: formTrend,
        notes: formNotes.trim(),
      };
      const url = editingId ? `/api/students/${editingId}` : "/api/students/manual";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save student");
      await onChanged();
      onNotify(
        editingId
          ? `Updated progress for "${data.student.name}".`
          : `Added student "${data.student.name}" for progress analysis.`
      );
      resetForm();
      setMode("none");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function removeStudent(s: StudentProfile) {
    setBusy(true);
    try {
      const res = await fetch(`/api/students/${s.id}`, { method: "DELETE" });
      if (res.ok) {
        await onChanged();
        onNotify(`Removed "${s.name}" from roster.`);
      }
    } finally {
      setBusy(false);
    }
  }

  const flaggedCount = students.filter((s) => s.needsAttention).length;

  return (
    <section className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-base text-bark-deep flex items-center gap-2">
          <Users className="w-4 h-4 text-terra" />
          {ui.educator.rosterTitle}
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-terra-lo text-terra-hi">
            {flaggedCount} {ui.educator.needAttention}
          </span>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setMode(mode === "enroll" ? "none" : "enroll");
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sage-lo text-sage-hi border border-sage-mid text-xs font-bold"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {ui.roster.enrollTab}
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setMode(mode === "manual" ? "none" : "manual");
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-terra-lo text-terra-hi border border-terra-mid text-xs font-bold"
          >
            <Pencil className="w-3.5 h-3.5" />
            {ui.roster.manualTab}
          </button>
        </div>
      </div>

      {err && (
        <div className="rounded-xl bg-terra-lo border border-terra-mid px-3 py-2 text-xs font-bold text-terra-hi">
          {err}
        </div>
      )}

      {/* Enroll Existing Account Panel */}
      {mode === "enroll" && (
        <div className="rounded-xl bg-sand border border-sand-mid p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold text-bark-deep">{ui.roster.enrollHeading}</p>
            <button type="button" onClick={() => setMode("none")} className="text-bark-soft">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={enrollQuery}
              onChange={(e) => setEnrollQuery(e.target.value)}
              placeholder={ui.roster.enrollByCode}
              className="flex-1 bg-parch border border-sand-mid rounded-xl px-3 py-2 text-base sm:text-xs text-bark-deep min-h-[40px]"
            />
            <button
              type="button"
              disabled={busy || !enrollQuery.trim()}
              onClick={() => enrollAccount({ query: enrollQuery })}
              className="px-4 py-2 rounded-xl bg-sage-hi text-white font-bold disabled:opacity-50 min-h-[40px] shrink-0"
            >
              {ui.roster.enrollBtn}
            </button>
          </div>
          {unenrolledAccounts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {unenrolledAccounts.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  disabled={busy}
                  onClick={() => enrollAccount({ userId: u.id })}
                  className="text-left rounded-xl bg-parch border border-sand-mid hover:border-sage-hi p-2.5 space-y-0.5"
                >
                  <p className="font-bold text-bark-deep truncate">{u.name}</p>
                  <p className="text-xs text-bark-soft font-mono">
                    {u.studentCode ?? u.email}
                  </p>
                  <p className="text-xs text-sage-hi font-bold">
                    {u.accessibilityNeeds.join(", ") || "General"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manual Entry / Edit Progress Panel */}
      {mode === "manual" && (
        <div className="rounded-xl bg-sand border border-sand-mid p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold text-bark-deep">
              {editingId ? `${ui.roster.editBtn}: ${formName}` : ui.roster.manualHeading}
            </p>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setMode("none");
              }}
              className="text-bark-soft"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.nameLabel}</label>
              <input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Adam Iskandar"
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.formLabel}</label>
              <input
                value={formLevel}
                onChange={(e) => setFormLevel(e.target.value)}
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.progressLabel}</label>
              <input
                type="number"
                min={0}
                max={100}
                value={formProgress}
                onChange={(e) => setFormProgress(Number(e.target.value))}
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.completionLabel}</label>
              <input
                type="number"
                min={0}
                max={100}
                value={formCompletion}
                onChange={(e) => setFormCompletion(Number(e.target.value))}
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.attentionLabel}</label>
              <input
                type="number"
                min={1}
                max={120}
                value={formAttention}
                onChange={(e) => setFormAttention(Number(e.target.value))}
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-bark-soft">{ui.roster.trendLabel}</label>
              <select
                value={formTrend}
                onChange={(e) => setFormTrend(e.target.value as typeof formTrend)}
                className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
              >
                <option value="improving">Improving</option>
                <option value="stable">Stable</option>
                <option value="declining">Declining</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-bark-soft">{ui.auth.needsLabel}</label>
            <div className="flex flex-wrap gap-1.5">
              {ACCESSIBILITY_NEEDS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => toggleNeed(n.id)}
                  className={`px-2 py-0.5 rounded-full text-xs font-bold border ${
                    formNeeds.includes(n.id)
                      ? "bg-terra text-white border-terra"
                      : "bg-parch text-bark-deep border-sand-mid"
                  }`}
                >
                  {n.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-bark-soft">{ui.roster.notesLabel}</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="e.g. Prefers audio descriptions and shorter quiz sets."
              className="w-full bg-parch border border-sand-mid rounded-lg px-2.5 py-1.5 text-bark-deep"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={saveManualOrEdit}
              className="px-4 py-1.5 rounded-xl bg-terra text-white font-bold disabled:opacity-50"
            >
              {editingId ? ui.roster.saveBtn : ui.roster.addBtn}
            </button>
          </div>
        </div>
      )}

      {/* Roster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
        {students.map((s) => (
          <div
            key={s.id}
            className={`rounded-xl border p-3.5 space-y-2 ${
              s.needsAttention
                ? "bg-terra-lo/35 border-terra-mid"
                : "bg-cream border-sand-mid"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-bark-deep truncate">
                  {s.emoji} {s.name}
                </p>
                <p className="text-xs text-bark-soft">
                  {s.condition} · {s.formLevel}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                    s.needsAttention
                      ? "bg-terra text-white"
                      : "bg-sage-lo text-sage-hi"
                  }`}
                >
                  {s.trend === "improving" && <TrendingUp className="w-3 h-3" />}
                  {s.trend === "declining" && <TrendingDown className="w-3 h-3" />}
                  {s.needsAttention ? "Priority" : s.trend}
                </span>
                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-sand text-bark-soft">
                  {s.entryType === "manual_entry"
                    ? ui.roster.manualBadge
                    : `${ui.roster.enrolledBadge}${s.studentCode ? ` · ${s.studentCode}` : ""}`}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-bark-deep font-semibold">
              <span>Progress: {s.weeklyProgress}%</span>
              <span>Focus: {s.attentionSpanMinutes}m</span>
              <span>Done: {s.completionRatePct}%</span>
            </div>

            <p className="text-xs text-bark-soft leading-snug">
              {s.needsAttention ? s.attentionReason : s.recommendation}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-sand-mid/70">
              <button
                type="button"
                onClick={() => openEdit(s)}
                className="inline-flex items-center gap-1 text-xs font-bold text-bark-deep hover:underline"
              >
                <Pencil className="w-3 h-3" /> {ui.roster.editBtn}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => removeStudent(s)}
                className="inline-flex items-center gap-1 text-xs font-bold text-terra-hi hover:underline"
              >
                <Trash2 className="w-3 h-3" /> {ui.roster.removeBtn}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
