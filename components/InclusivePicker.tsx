"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { BionicText } from "@/components/BionicText";
import type { LearningMethodDef, NeedMeta } from "@/lib/pipeline/recommender";
import type { AccessibilityNeed } from "@/lib/store/types";

export function NeedChipPicker({
  needs,
  selected,
  onToggle,
  accent = "sage",
  helperHint = "Hover or focus any pill to learn what it means.",
  howHelpsLabel = "How ilm.io helps:",
}: {
  needs: NeedMeta[];
  selected: AccessibilityNeed[];
  onToggle: (id: AccessibilityNeed) => void;
  accent?: "terra" | "sage";
  helperHint?: string;
  howHelpsLabel?: string;
}) {
  const [hoveredId, setHoveredId] = useState<AccessibilityNeed | null>(null);
  const [lastTouchedId, setLastTouchedId] = useState<AccessibilityNeed | null>(null);

  const activeInfoId = hoveredId ?? lastTouchedId;
  const activeNeed = activeInfoId ? needs.find((n) => n.id === activeInfoId) : null;
  const selectedClass =
    accent === "terra" ? "bg-terra text-white border-terra" : "bg-sage text-white border-sage";

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Learning needs selector">
        {needs.map((n, idx) => {
          const isSelected = selected.includes(n.id);
          const isHovered = hoveredId === n.id;
          const alignClass =
            idx <= 1
              ? "left-0"
              : idx >= needs.length - 2
                ? "right-0"
                : "left-1/2 -translate-x-1/2";
          const tipId = `need-tip-${accent}-${n.id}`;

          return (
            <div key={n.id} className="relative">
              <button
                type="button"
                aria-pressed={isSelected}
                aria-describedby={tipId}
                title={`${n.label}: ${n.plainMeaning}`}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                onFocus={() => setHoveredId(n.id)}
                onBlur={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                onClick={() => {
                  setLastTouchedId(n.id);
                  onToggle(n.id);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold border transition-colors min-h-[32px] ${
                  isSelected
                    ? selectedClass
                    : "bg-sand text-bark-deep border-sand-mid hover:border-sage"
                }`}
              >
                <span>{n.shortLabel}</span>
                <Info
                  className={`w-3 h-3 shrink-0 ${
                    isSelected ? "text-white/80" : "text-bark-soft"
                  }`}
                />
              </button>

              {isHovered && (
                <div
                  id={tipId}
                  role="tooltip"
                  className={`hidden sm:block pointer-events-none absolute bottom-full mb-2 ${alignClass} z-40 w-72 sm:w-80 rounded-2xl bg-parch border-2 border-sand-mid p-3.5 shadow-xl text-left space-y-1.5`}
                >
                  <p className="text-sm font-bold text-bark-deep leading-snug">{n.label}</p>
                  <p className="text-xs text-bark-deep leading-relaxed">
                    {n.plainMeaning}
                  </p>
                  <p className="text-xs text-sage-hi leading-relaxed border-t border-sand-mid pt-1.5">
                    <strong>{howHelpsLabel}</strong> {n.description}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Persistent live explanation bar for touch/mobile & quick scanning */}
      <div className="rounded-xl bg-cream border border-sand-mid px-3 py-2 text-xs leading-relaxed">
        {activeNeed ? (
          <div className="space-y-0.5">
            <p className="font-bold text-bark-deep">
              {activeNeed.label} — <span className="font-normal">{activeNeed.plainMeaning}</span>
            </p>
            <p className="text-sage-hi">
              <strong>{howHelpsLabel}</strong> {activeNeed.description}
            </p>
          </div>
        ) : (
          <p className="text-bark-soft inline-flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>{helperHint}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function MethodFormatCard({
  method,
  isRecommended,
  badgeText,
  accent = "sage",
  onSelect,
  showTierBadge = false,
  bestForLabel = "Best for:",
  evidenceLabel = "Evidence:",
}: {
  method: LearningMethodDef;
  isRecommended: boolean;
  badgeText: string;
  accent?: "terra" | "sage";
  onSelect: () => void;
  showTierBadge?: boolean;
  bestForLabel?: string;
  evidenceLabel?: string;
}) {
  const [hovered, setHovered] = useState(false);

  const borderHover = accent === "terra" ? "hover:border-terra" : "hover:border-sage";
  const recClass =
    accent === "terra"
      ? "bg-sage-lo/55 border-sage-mid hover:border-sage-hi"
      : "bg-sage-lo/60 border-sage hover:bg-sage-lo";

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={onSelect}
        className={`w-full h-full text-left rounded-xl border p-3 space-y-1.5 transition-colors flex flex-col ${
          isRecommended ? recClass : `bg-sand border-sand-mid ${borderHover}`
        }`}
      >
        <div className="flex items-center justify-between gap-1 text-xs">
          <span className="font-bold px-1.5 py-0.5 rounded bg-parch text-bark-soft">
            {showTierBadge ? `Tier ${method.tier} · ` : ""}
            {method.outputFormat}
          </span>
          {isRecommended && <span className="font-bold text-sage-hi">{badgeText}</span>}
        </div>
        <p className="text-sm font-bold text-bark-deep leading-snug">{method.title}</p>
        <p className="text-xs font-semibold text-bark-soft leading-snug">{method.subtitle}</p>
        <p className="text-xs text-bark-deep/90 leading-relaxed line-clamp-3 pt-0.5">
          <BionicText text={method.context} />
        </p>
      </button>

      {hovered && (
        <div
          role="tooltip"
          className="hidden sm:block pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-40 w-80 rounded-2xl bg-parch border-2 border-sand-mid p-4 shadow-xl text-left space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-bark-deep">{method.title}</p>
            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-sand text-bark-soft shrink-0">
              {method.outputFormat}
            </span>
          </div>
          <p className="text-xs text-bark-deep leading-relaxed">{method.context}</p>
          <p className="text-xs text-sage-hi leading-relaxed pt-1 border-t border-sand-mid">
            <strong>{bestForLabel}</strong> {method.bestFor}
          </p>
          <p className="text-xs text-bark-soft">
            <strong>{evidenceLabel}</strong> {method.evidenceTag} [{method.citation}]
          </p>
        </div>
      )}
    </div>
  );
}
