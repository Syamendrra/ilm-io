"use client";

import { useRef, useState } from "react";
import { SlidersHorizontal, X, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { useApp } from "@/app/providers";
import { THEMES } from "@/lib/themes";

const TRACKS = [
  { label: "Soft Rain", src: "/music/dragon-studio-copyright-free-rain-sounds-331497.mp3" },
  { label: "Relaxing Guitar", src: "/music/freesound_community-simple-relaxing-guitar-loop-60828.mp3" },
  { label: "Forest River", src: "/music/freesound_community-river-in-the-forest-17271.mp3" },
  { label: "Birds & Nature", src: "/music/freesound_community-ambient-nature-with-birds-75766.mp3" },
];

export function SideDock() {
  const {
    acc,
    updateAcc,
    resetTypography,
    themeId,
    setThemeId,
    controlsOpen,
    setControlsOpen,
    ui,
  } = useApp();
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const lightThemes = THEMES.filter((t) => !t.isDark);
  const darkThemes = THEMES.filter((t) => t.isDark);

  function toggleAudio() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.volume = 0.25;
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  function changeTrack(idx: number) {
    setTrackIdx(idx);
    const el = audioRef.current;
    if (!el) return;
    el.src = TRACKS[idx].src;
    if (playing) {
      el.play().catch(() => setPlaying(false));
    }
  }

  return (
    <>
      <audio ref={audioRef} src={TRACKS[trackIdx].src} loop preload="none" />

      {/* Desktop / Tablet left-edge tab (phones open via Mobile Bottom Nav) */}
      <button
        type="button"
        onClick={() => setControlsOpen(!controlsOpen)}
        aria-label={ui.dock.title}
        className="hidden md:flex fixed left-0 top-1/2 -translate-y-1/2 z-40 items-center gap-1.5 bg-parch border border-l-0 border-sand-mid shadow-md rounded-r-xl px-2 py-3 text-xs font-bold text-bark-deep hover:bg-sand transition-colors"
      >
        <SlidersHorizontal className="w-4 h-4 text-sage-hi" />
        <span className="[writing-mode:vertical-rl] rotate-180 tracking-wider uppercase text-xs">
          {ui.dock.tab}
        </span>
      </button>

      {controlsOpen && (
        <>
          {/* Mobile backdrop scrim */}
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-xs"
            onClick={() => setControlsOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom sheet on mobile, floating side panel below header on md+ */}
          <div className="fixed z-50 inset-x-0 bottom-0 rounded-t-3xl max-h-[86dvh] md:inset-x-auto md:left-3 md:top-20 md:bottom-4 md:w-96 md:rounded-2xl md:max-h-[calc(100dvh-6rem)] bg-parch border border-sand-mid shadow-2xl flex flex-col overflow-hidden">
            {/* Drag handle on mobile */}
            <div className="md:hidden flex justify-center pt-2.5 pb-1 bg-sand/60 shrink-0">
              <div className="w-10 h-1 rounded-full bg-sand-mid" />
            </div>

            <div className="flex items-center justify-between border-b border-sand-mid px-4 py-3 bg-sand/60 shrink-0">
              <div>
                <p className="font-bold text-base text-bark-deep">{ui.dock.title}</p>
                <p className="text-xs text-bark-soft">{ui.dock.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setControlsOpen(false)}
                className="p-2 rounded-lg hover:bg-sand text-bark-soft"
                aria-label="Close controls"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 pb-safe space-y-4 overflow-y-auto text-sm">
              {/* Font Size Slider (14px - 24px, default 17px) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="font-px-slider" className="font-bold text-bark-deep">
                    {ui.dock.fontSize}: <span className="text-sage-hi">{acc.fontSizePx}px</span>
                  </label>
                  <button
                    type="button"
                    onClick={resetTypography}
                    className="inline-flex items-center gap-1 text-xs font-bold text-bark-soft hover:text-bark-deep min-h-[32px] px-2"
                  >
                    <RotateCcw className="w-3 h-3" /> {ui.dock.reset}
                  </button>
                </div>
                <input
                  id="font-px-slider"
                  type="range"
                  min={14}
                  max={24}
                  step={1}
                  value={acc.fontSizePx}
                  onChange={(e) => updateAcc({ fontSizePx: Number(e.target.value) })}
                  className="w-full cursor-pointer h-6"
                />
                <div className="flex justify-between text-xs text-bark-soft">
                  <span>14px</span>
                  <span>17px</span>
                  <span>20px</span>
                  <span>24px</span>
                </div>
              </div>

              {/* Line Spacing Slider */}
              <div className="space-y-1.5">
                <label htmlFor="line-height-slider" className="font-bold text-bark-deep">
                  {ui.dock.lineSpacing}: <span className="text-sage-hi">{acc.lineHeight.toFixed(2)}</span>
                </label>
                <input
                  id="line-height-slider"
                  type="range"
                  min={1.3}
                  max={2.1}
                  step={0.05}
                  value={acc.lineHeight}
                  onChange={(e) => updateAcc({ lineHeight: Number(e.target.value) })}
                  className="w-full cursor-pointer h-6"
                />
              </div>

              {/* Reading Font Family */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-bark-deep">{ui.dock.fontFamily}</span>
                <div className="flex gap-1.5">
                  {(["default", "dyslexic"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => updateAcc({ font: f })}
                      className={`px-3 py-2 rounded-lg font-bold border ${
                        acc.font === f
                          ? "bg-sage text-white border-sage"
                          : "bg-sand text-bark-deep border-sand-mid"
                      }`}
                    >
                      {f === "default" ? ui.dock.standard : ui.dock.dyslexic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: ui.dock.wideSpacing, active: acc.wideSpacing, toggle: () => updateAcc({ wideSpacing: !acc.wideSpacing }) },
                  { label: ui.dock.bionic, active: acc.bionicReading, toggle: () => updateAcc({ bionicReading: !acc.bionicReading }) },
                  { label: ui.dock.autoRead, active: acc.autoRead, toggle: () => updateAcc({ autoRead: !acc.autoRead }) },
                  { label: ui.dock.reduceMotion, active: acc.motion === "off", toggle: () => updateAcc({ motion: acc.motion === "off" ? "on" : "off" }) },
                ].map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={t.toggle}
                    className={`px-3 py-2.5 rounded-xl font-bold border text-xs leading-snug text-left flex justify-between items-center gap-1.5 ${
                      t.active
                        ? "bg-sage text-white border-sage"
                        : "bg-sand text-bark-deep border-sand-mid"
                    }`}
                  >
                    <span className="leading-snug">{t.label}</span>
                    <span className="shrink-0">{t.active ? ui.dock.on : ui.dock.off}</span>
                  </button>
                ))}
              </div>

              {/* 4 Light Themes */}
              <div className="space-y-1.5 border-t border-sand-mid pt-3">
                <p className="font-bold text-bark-deep text-xs uppercase tracking-wider">
                  {ui.dock.lightThemes}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {lightThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        themeId === t.id
                          ? "border-sage-hi ring-2 ring-sage/40 bg-sand"
                          : "border-sand-mid bg-cream hover:bg-sand"
                      }`}
                    >
                      <div className="flex gap-1 mb-1">
                        {t.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <p className="font-bold text-sm text-bark-deep leading-snug">{t.label}</p>
                      <p className="text-xs text-bark-soft leading-snug mt-0.5">{t.shortDesc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Dark Themes */}
              <div className="space-y-1.5">
                <p className="font-bold text-bark-deep text-xs uppercase tracking-wider">
                  {ui.dock.darkThemes}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {darkThemes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        themeId === t.id
                          ? "border-sage-hi ring-2 ring-sage/40 bg-sand"
                          : "border-sand-mid bg-cream hover:bg-sand"
                      }`}
                    >
                      <div className="flex gap-1 mb-1">
                        {t.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <p className="font-bold text-sm text-bark-deep leading-snug">{t.label}</p>
                      <p className="text-xs text-bark-soft leading-snug mt-0.5">{t.shortDesc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambient Focus Audio */}
              <div className="border-t border-sand-mid pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-bark-deep">{ui.dock.focusAudio}</span>
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold ${
                      playing
                        ? "bg-sage text-white"
                        : "bg-sand text-bark-deep border border-sand-mid"
                    }`}
                  >
                    {playing ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    {playing ? ui.dock.pause : ui.dock.play}
                  </button>
                </div>
                <select
                  value={trackIdx}
                  onChange={(e) => changeTrack(Number(e.target.value))}
                  className="w-full bg-sand border border-sand-mid rounded-lg px-2.5 py-2 text-bark-deep text-sm md:text-xs"
                >
                  {TRACKS.map((t, i) => (
                    <option key={t.label} value={i}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
