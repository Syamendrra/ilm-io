"use client";

import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import type { PendingAction } from "@/lib/store/types";

export function ConfirmModal({
  action,
  busy,
  onConfirm,
  onCancel,
}: {
  action: PendingAction | null;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!action) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-parch border-2 border-honey rounded-t-3xl sm:rounded-2xl shadow-2xl pb-safe">
        <div className="bg-honey-lo px-5 py-4 flex items-start justify-between gap-3 border-b border-honey/40">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-bark shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-bark">
                Responsible AI Confirmation Gate
              </p>
              <h3 className="text-base font-bold text-bark-deep">{action.title}</h3>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="p-1 rounded-lg hover:bg-sand text-bark-soft"
            aria-label="Close confirmation dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-bark-deep leading-relaxed">{action.impactSummary}</p>

          <div className="bg-sand rounded-xl border border-sand-mid divide-y divide-sand-mid">
            {action.parametersPreview.map((p) => (
              <div
                key={p.label}
                className="flex items-center justify-between gap-4 px-3.5 py-2 text-xs"
              >
                <span className="font-semibold text-bark-soft">{p.label}</span>
                <span className="font-bold text-bark-deep text-right">{p.value}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-dust-lo border border-dust/30 px-3.5 py-2.5 text-xs text-dust-hi">
            <strong>Resource / Side-Effect Notice:</strong> {action.costNote}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-sand text-bark-deep border border-sand-mid hover:bg-sand-mid/60 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-sage-hi text-white hover:opacity-90 disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Executing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Confirm &amp; Execute
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
