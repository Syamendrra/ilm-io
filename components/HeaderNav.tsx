"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle2,
  Users,
} from "lucide-react";
import { useApp } from "@/app/providers";
import { LANG_LABELS } from "@/lib/i18n/translate-client";
import type { Language } from "@/lib/store/types";

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ms", label: "Bahasa Melayu" },
  { code: "zh", label: "中文" },
  { code: "ta", label: "தமிழ்" },
  { code: "rojak", label: "Rojak" },
];

export function HeaderNav({ active }: { active: "home" | "educator" | "student" }) {
  const {
    lang,
    primaryLang,
    isTemporaryLang,
    setLang,
    revertToPrimaryLang,
    commitPrimaryLang,
    setInspectorOpen,
    setTutorialOpen,
    controlsOpen,
    setControlsOpen,
    user,
    setAuthModalOpen,
    ui,
  } = useApp();

  return (
    <>
      <header className="sticky top-0 z-30 bg-parch/95 backdrop-blur border-b border-sand-mid">
        <div className="w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-8 min-h-[68px] py-2 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0">
            <Image
              src="/ilmio-logo-mark.png"
              alt="ilm.io logo"
              width={34}
              height={34}
              className="rounded-xl object-cover border border-sand-mid shrink-0"
            />
            <div className="leading-tight min-w-0">
              <p className="font-serif font-bold text-base sm:text-lg text-bark-deep tracking-tight whitespace-nowrap">
                ilm.io{" "}
                <span className="text-xs font-sans font-bold text-sage-hi bg-sage-lo px-1.5 py-0.5 rounded-md ml-0.5">
                  v2
                </span>
              </p>
              <p className="text-xs text-bark-soft hidden sm:block truncate">
                {ui.nav.subtitle}
              </p>
            </div>
          </Link>

          {/* Desktop / Tablet inline nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-sand p-1 rounded-xl border border-sand-mid"
          >
            <Link
              href="/"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                active === "home"
                  ? "bg-parch text-bark-deep shadow-sm"
                  : "text-bark-soft hover:text-bark-deep"
              }`}
            >
              {ui.nav.home}
            </Link>
            <Link
              href="/educator"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                active === "educator"
                  ? "bg-terra text-white shadow-sm"
                  : "text-bark-soft hover:text-bark-deep"
              }`}
            >
              {ui.nav.educator}
            </Link>
            <Link
              href="/student"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                active === "student"
                  ? "bg-sage text-white shadow-sm"
                  : "text-bark-soft hover:text-bark-deep"
              }`}
            >
              {ui.nav.student}
            </Link>
          </nav>

          {/* Right controls (touch-friendly min-h-40px) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-sand border border-sand-mid rounded-xl px-2 min-h-[40px]">
              <Globe className="w-3.5 h-3.5 text-bark-soft shrink-0" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                aria-label="Language"
                className="bg-transparent text-sm font-bold text-bark-deep focus:outline-none cursor-pointer max-w-[96px] sm:max-w-none"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code} className="bg-parch text-bark-deep">
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={user ? user.name : ui.nav.signIn}
              className="flex items-center gap-1.5 px-3 min-h-[42px] rounded-xl bg-sand border border-sand-mid text-bark-deep text-sm font-bold hover:bg-sand-mid/60"
            >
              <UserCircle2 className="w-4 h-4 text-sage-hi shrink-0" />
              <span className="hidden sm:inline max-w-[115px] truncate">
                {user ? user.name.split(" ")[0] : ui.nav.signIn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              aria-label={ui.home.ctaTutorial}
              title={ui.home.ctaTutorial}
              className="flex items-center gap-1.5 px-3 min-h-[42px] rounded-xl bg-sand border border-sand-mid text-bark-deep text-sm font-bold hover:border-sage"
            >
              <HelpCircle className="w-4 h-4 text-terra shrink-0" />
              <span className="hidden xl:inline">{ui.nav.tutorial}</span>
            </button>

            <button
              type="button"
              onClick={() => setInspectorOpen(true)}
              aria-label={ui.nav.inspector}
              className="flex items-center gap-1.5 px-3 min-h-[42px] rounded-xl bg-honey-lo border border-honey text-bark-deep text-sm font-bold hover:opacity-90"
            >
              <ShieldCheck className="w-4 h-4 text-bark shrink-0" />
              <span className="hidden lg:inline">{ui.nav.inspector}</span>
            </button>
          </div>
        </div>
        {isTemporaryLang && (
          <div
            role="status"
            aria-live="polite"
            className="bg-honey-lo border-t border-honey/70 text-bark-deep"
          >
            <div className="w-full max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <Globe className="w-3.5 h-3.5 text-bark shrink-0" />
                <span className="truncate">
                  <strong>
                    {ui.langBar.tempPrefix}: {LANG_LABELS[lang]}
                  </strong>{" "}
                  — {ui.langBar.tempSub}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={revertToPrimaryLang}
                  className="px-2.5 py-1 rounded-full bg-bark-deep text-cream font-bold hover:opacity-90 transition-opacity"
                >
                  {ui.langBar.backTo} {LANG_LABELS[primaryLang]}
                </button>
                <button
                  type="button"
                  onClick={() => commitPrimaryLang(lang)}
                  className="underline font-bold text-bark-deep hover:text-terra-hi"
                >
                  {ui.langBar.setDefault}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-parch/95 backdrop-blur border-t border-sand-mid pb-safe"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          <Link
            href="/"
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
              active === "home"
                ? "bg-sand text-bark-deep"
                : "text-bark-soft"
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="truncate max-w-full">{ui.nav.home}</span>
          </Link>
          <Link
            href="/educator"
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
              active === "educator"
                ? "bg-terra text-white"
                : "text-bark-soft"
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="truncate max-w-full">{ui.nav.educator}</span>
          </Link>
          <Link
            href="/student"
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
              active === "student"
                ? "bg-sage text-white"
                : "text-bark-soft"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span className="truncate max-w-full">{ui.nav.student}</span>
          </Link>
          <button
            type="button"
            onClick={() => setControlsOpen(!controlsOpen)}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
              controlsOpen
                ? "bg-sage-lo text-sage-hi"
                : "text-bark-soft"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="truncate max-w-full">{ui.dock.tab}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
