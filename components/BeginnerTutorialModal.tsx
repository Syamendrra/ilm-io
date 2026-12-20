"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  MessageSquare,
  SlidersHorizontal,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/app/providers";
import { getTutorialContent } from "@/lib/i18n/tutorial";
import { BionicText } from "@/components/BionicText";

const STEP_ICONS = [Compass, SlidersHorizontal, Globe, Upload, Layers, MessageSquare];

function renderSimpleBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="px-1 py-0.5 rounded bg-sand text-xs font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <BionicText key={i} text={part} />;
  });
}

export function BeginnerTutorialModal() {
  const { tutorialOpen, closeTutorial, lang } = useApp();
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!tutorialOpen) return;
    setStepIdx(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTutorial();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [tutorialOpen, closeTutorial]);

  if (!tutorialOpen) return null;

  const content = getTutorialContent(lang);
  const total = content.steps.length;
  const safeIdx = Math.min(stepIdx, total - 1);
  const step = content.steps[safeIdx];
  const Icon = STEP_ICONS[safeIdx] ?? Compass;
  const isLast = safeIdx === total - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeTutorial}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-3xl bg-cream border border-sand-mid shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-parch border-b border-sand-mid px-5 py-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-terra-hi">
              {content.eyebrow}
            </p>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-bark-deep">
              {content.title}
            </h2>
            <p className="text-xs text-bark-soft mt-0.5 leading-relaxed">
              {content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={closeTutorial}
            aria-label="Close tutorial"
            className="p-1.5 rounded-xl bg-sand border border-sand-mid text-bark-soft hover:text-bark-deep shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-lo border border-sage-mid text-sage-hi text-xs font-bold">
              <Icon className="w-3.5 h-3.5" />
              {step.badge}
            </span>
            <span className="text-xs font-bold text-bark-soft">
              {content.stepOf(safeIdx + 1, total)}
            </span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-bold text-bark-deep">
            {step.title}
          </h3>

          <p className="text-sm text-bark-deep leading-relaxed">
            {renderSimpleBold(step.summary)}
          </p>

          <div className="rounded-2xl bg-parch border border-sand-mid p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
              {content.tryLabel}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-bark-deep">
              {step.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-terra shrink-0" />
                  <span>{renderSimpleBold(tip)}</span>
                </li>
              ))}
            </ul>
          </div>

          {isLast && (
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/student"
                onClick={closeTutorial}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sage text-white text-xs font-bold hover:opacity-90"
              >
                <GraduationCap className="w-4 h-4" />
                {content.goStudent}
              </Link>
              <Link
                href="/educator"
                onClick={closeTutorial}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-terra text-white text-xs font-bold hover:opacity-90"
              >
                <Users className="w-4 h-4" />
                {content.goEducator}
              </Link>
            </div>
          )}
        </div>

        {/* Footer nav */}
        <div className="bg-parch border-t border-sand-mid px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {content.steps.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                aria-label={`Step ${idx + 1}: ${st.title}`}
                onClick={() => setStepIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === safeIdx ? "w-6 bg-terra" : "w-2.5 bg-sand-mid hover:bg-bark-soft"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeTutorial}
              className="px-3 py-2 rounded-xl text-xs font-bold text-bark-soft hover:text-bark-deep"
            >
              {content.skip}
            </button>
            {safeIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sand border border-sand-mid text-bark-deep text-xs font-bold"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {content.prev}
              </button>
            )}
            {isLast ? (
              <button
                type="button"
                onClick={closeTutorial}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold hover:opacity-90"
              >
                {content.done}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(total - 1, i + 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-terra text-white text-xs font-bold hover:opacity-90"
              >
                {content.next}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
