"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Compass,
  GraduationCap,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wrench,
} from "lucide-react";
import { HeaderNav } from "@/components/HeaderNav";
import { IlmAgentChat } from "@/components/IlmAgentChat";
import { BionicText } from "@/components/BionicText";
import { ResearchEvidenceSection } from "@/components/ResearchEvidenceSection";
import { useApp } from "@/app/providers";

const PILLAR_ICONS = [BookOpen, BrainCircuit, Wrench, ShieldCheck];
const PILLAR_TONES = [
  "bg-dust-lo text-dust-hi",
  "bg-honey-lo text-bark",
  "bg-terra-lo text-terra-hi",
  "bg-sage-lo text-sage-hi",
];

export default function HomePage() {
  const { setInspectorOpen, setTutorialOpen, ui } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderNav active="home" />

      <main
        id="main-content"
        className="flex-1 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 lg:py-14 space-y-12 lg:space-y-16"
      >
        {/* Hero */}
        <section className="grid lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-14 items-center">
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-lo border border-sage-mid text-sage-hi text-xs sm:text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="leading-snug">{ui.home.badge}</span>
            </div>
            <h1 className="font-serif fluid-h1 font-bold text-bark-deep">
              {ui.home.heroLine1}
              <span className="text-terra">{ui.home.heroHighlight}</span>
              {ui.home.heroLine2}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-bark-soft leading-relaxed max-w-3xl">
              <BionicText text={ui.home.heroDesc} />
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 pt-1">
              <Link
                href="/educator"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-terra text-white font-bold text-sm hover:opacity-90 shadow-sm min-h-[46px]"
              >
                <Users className="w-4 h-4 shrink-0" />
                {ui.home.ctaEducator}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/student"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-sage text-white font-bold text-sm hover:opacity-90 shadow-sm min-h-[46px]"
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                {ui.home.ctaStudent}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <button
                type="button"
                onClick={() => setTutorialOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-honey-lo border border-honey text-bark-deep font-bold text-sm hover:opacity-90 min-h-[46px]"
              >
                <HelpCircle className="w-4 h-4 text-bark shrink-0" />
                {ui.home.ctaTutorial}
              </button>
              <button
                type="button"
                onClick={() => setInspectorOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-parch border border-sand-mid text-bark-deep font-bold text-sm hover:bg-sand min-h-[46px]"
              >
                <ShieldCheck className="w-4 h-4 text-sage-hi shrink-0" />
                {ui.home.ctaInspector}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-parch border border-sand-mid p-6 shadow-md space-y-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/ilmio-logo-mark.png"
                  alt="ilm.io mark"
                  width={48}
                  height={48}
                  className="rounded-2xl border border-sand-mid object-cover"
                />
                <div>
                  <p className="font-serif font-bold text-lg text-bark-deep">
                    Ilm Maestro v2.0
                  </p>
                  <p className="text-xs text-bark-soft">{ui.home.cardSubtitle}</p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="rounded-xl bg-sand p-3 border border-sand-mid flex justify-between gap-2">
                  <span className="font-semibold text-bark-soft">{ui.home.statRag}</span>
                  <span className="font-bold text-sage-hi text-right">{ui.home.statRagVal}</span>
                </div>
                <div className="rounded-xl bg-sand p-3 border border-sand-mid flex justify-between gap-2">
                  <span className="font-semibold text-bark-soft">{ui.home.statPrompts}</span>
                  <span className="font-bold text-sage-hi text-right">{ui.home.statPromptsVal}</span>
                </div>
                <div className="rounded-xl bg-sand p-3 border border-sand-mid flex justify-between gap-2">
                  <span className="font-semibold text-bark-soft">{ui.home.statTools}</span>
                  <span className="font-bold text-sage-hi text-right">{ui.home.statToolsVal}</span>
                </div>
                <div className="rounded-xl bg-honey-lo p-3 border border-honey/60 flex justify-between gap-2">
                  <span className="font-semibold text-bark">{ui.home.statGate}</span>
                  <span className="font-bold text-bark-deep text-right">{ui.home.statGateVal}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Background & Why ilm.io Exists */}
        <section className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-terra-hi">
              {ui.home.backgroundEyebrow}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bark-deep">
              {ui.home.backgroundTitle}
            </h2>
            <p className="text-sm sm:text-base text-bark-soft leading-relaxed">
              <BionicText text={ui.home.backgroundLead} />
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {ui.home.backgroundPoints.map((pt, i) => (
              <div
                key={pt.title}
                className="rounded-2xl bg-parch border border-sand-mid p-5 lg:p-6 space-y-2.5"
              >
                <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-sand text-bark-soft">
                  0{i + 1}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-bark-deep">{pt.title}</h3>
                <p className="text-sm sm:text-base text-bark-soft leading-relaxed">
                  <BionicText text={pt.desc} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Mission & Goal */}
        <section className="rounded-3xl bg-sage-lo/60 border border-sage-mid p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex items-start gap-3 max-w-4xl">
            <div className="w-11 h-11 rounded-2xl bg-sage text-white flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-sage-hi">
                {ui.home.goalEyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bark-deep">
                {ui.home.goalTitle}
              </h2>
              <p className="text-sm sm:text-base text-bark-deep/90 leading-relaxed">
                <BionicText text={ui.home.goalText} />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ui.home.goalHighlights.map((g) => (
              <div
                key={g.label}
                className="rounded-2xl bg-parch/95 border border-sage-mid/80 p-4 sm:p-5 space-y-1.5"
              >
                <h3 className="font-bold text-base text-sage-hi">{g.label}</h3>
                <p className="text-sm text-bark-soft leading-relaxed">
                  <BionicText text={g.desc} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works (4-Step Agentic Flow) */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-dust-hi">
                {ui.home.howEyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bark-deep">
                {ui.home.howTitle}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTutorialOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-honey-lo border border-honey text-xs font-bold text-bark-deep hover:opacity-90 min-h-[40px]"
              >
                <HelpCircle className="w-4 h-4 text-bark" />
                {ui.home.ctaTutorial}
              </button>
              <button
                type="button"
                onClick={() => setInspectorOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parch border border-sand-mid text-xs font-bold text-bark-deep hover:bg-sand min-h-[40px]"
              >
                <Compass className="w-4 h-4 text-sage-hi" />
                {ui.home.meetSquadBtn}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
            {ui.home.howSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-parch border border-sand-mid p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-2xl text-terra">{s.step}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-dust-lo text-dust-hi">
                    {s.agent}
                  </span>
                </div>
                <h3 className="font-bold text-base sm:text-lg text-bark-deep">{s.title}</h3>
                <p className="text-sm text-bark-soft leading-relaxed">
                  <BionicText text={s.desc} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Architecture Pillars */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
          {ui.home.pillars.map((p, idx) => {
            const Icon = PILLAR_ICONS[idx] ?? BookOpen;
            return (
              <div
                key={p.title}
                className="rounded-2xl bg-parch border border-sand-mid p-5 lg:p-6 space-y-3 hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${PILLAR_TONES[idx]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-base sm:text-lg text-bark-deep">{p.title}</h2>
                <p className="text-sm text-bark-soft leading-relaxed">
                  <BionicText text={p.desc} />
                </p>
              </div>
            );
          })}
        </section>

        {/* Research Evidence & Sources per Trait and Format */}
        <ResearchEvidenceSection />

        {/* Role Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-8">
          <Link
            href="/educator"
            className="group rounded-3xl bg-parch border-2 border-sand-mid hover:border-terra p-6 sm:p-8 space-y-4 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-terra-lo text-terra-hi">
                {ui.home.educatorCardBadge}
              </span>
              <ArrowRight className="w-5 h-5 text-terra group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
            <h3 className="font-serif text-2xl lg:text-3xl font-bold text-bark-deep">
              {ui.home.educatorCardTitle}
            </h3>
            <p className="text-sm sm:text-base text-bark-soft leading-relaxed">
              <BionicText text={ui.home.educatorCardDesc} />
            </p>
          </Link>

          <Link
            href="/student"
            className="group rounded-3xl bg-parch border-2 border-sand-mid hover:border-sage p-6 sm:p-8 space-y-4 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-sage-lo text-sage-hi">
                {ui.home.studentCardBadge}
              </span>
              <ArrowRight className="w-5 h-5 text-sage-hi group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
            <h3 className="font-serif text-2xl lg:text-3xl font-bold text-bark-deep">
              {ui.home.studentCardTitle}
            </h3>
            <p className="text-sm sm:text-base text-bark-soft leading-relaxed">
              <BionicText text={ui.home.studentCardDesc} />
            </p>
          </Link>
        </section>
      </main>

      <footer className="border-t border-sand-mid py-5 px-4 pb-24 md:pb-6 text-center text-xs text-bark-soft">
        {ui.home.footer}
      </footer>

      <IlmAgentChat role="student" fileId={null} />
    </div>
  );
}
