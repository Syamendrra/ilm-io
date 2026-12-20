"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCopy,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquare,
  RotateCw,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { speakText, stopSpeech } from "@/lib/accessibility";
import { BionicText } from "@/components/BionicText";
import { useApp } from "@/app/providers";
import type { ArtifactKind } from "@/lib/store/types";
import type { AudioLessonData, QuizData, WorksheetData } from "@/lib/pipeline/generators";
import type { AdhdSlide, AutismSlide, DyslexiaSlide } from "@/lib/pipeline/pptx";
import type {
  AacBoardData,
  AacTile,
  CraBreakdownData,
  DeafVisualPackData,
  FlashcardsData,
  LiteracyDecoderData,
  ScreenReaderPackData,
  VisualScheduleData,
} from "@/lib/pipeline/generators-universal";

const FITZGERALD_BG: Record<AacTile["category"], string> = {
  pronoun: "bg-[#FFF3B0] text-[#3B3000] border-[#E0C84F]",
  verb: "bg-[#D8F3DC] text-[#143D22] border-[#74C69D]",
  noun: "bg-[#FFE5B4] text-[#4A2C00] border-[#E0AE5B]",
  adjective: "bg-[#D0EBFF] text-[#0B3954] border-[#74C0FC]",
  social: "bg-[#FFD6E7] text-[#4D0B2B] border-[#F08CAE]",
};

function arr<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function renderPauseText(text: string) {
  const parts = String(text ?? "").split(/(\[PAUSE\])/gi);
  return parts.map((part, i) =>
    part.toUpperCase() === "[PAUSE]" ? (
      <span
        key={i}
        className="inline-block mx-1 px-1.5 py-0.5 rounded bg-honey-lo border border-honey/60 text-bark-deep text-xs font-bold uppercase align-middle"
      >
        Pause
      </span>
    ) : (
      <BionicText key={i} text={part} />
    )
  );
}

function renderWorksheetBlankText(text: string) {
  const parts = String(text ?? "").split(/(_{2,})/g);
  return parts.map((part, i) =>
    /^_{2,}$/.test(part) ? (
      <span
        key={i}
        aria-label="blank"
        className="inline-block min-w-[96px] border-b-2 border-sage-hi mx-1 align-baseline"
      >
        &nbsp;
      </span>
    ) : (
      <BionicText key={i} text={part} />
    )
  );
}

export function InteractiveLearningWidget({
  kind,
  data,
  onSendToChat,
  onClose,
}: {
  kind: ArtifactKind;
  data: unknown;
  onSendToChat?: (text: string) => void;
  onClose?: () => void;
}) {
  const { lang } = useApp();
  const [aacWords, setAacWords] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [confidence, setConfidence] = useState<Record<number, "got" | "review">>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [craStage, setCraStage] = useState<"concrete" | "rep" | "abstract">("concrete");
  const [copiedBraille, setCopiedBraille] = useState(false);

  // Tier 1 widget state
  const [slideIdx, setSlideIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizHints, setQuizHints] = useState<Record<number, boolean>>({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [speakingAudio, setSpeakingAudio] = useState(false);

  if (!data) {
    return (
      <div className="rounded-2xl bg-parch border border-sand-mid p-5 text-xs text-bark-soft">
        No structured preview is attached to this artifact. Use the{" "}
        <strong>Open Full Page</strong> or <strong>Download</strong> button above to view the file.
      </div>
    );
  }

  const wrapperHeader = (label: string, badge: string) => (
    <div className="flex items-center justify-between gap-2 border-b border-sand-mid pb-2.5">
      <div className="min-w-0">
        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-dust-lo text-dust-hi">
          {badge}
        </span>
        <h3 className="font-bold text-sm text-bark-deep mt-1 break-words">{label}</h3>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-sand text-bark-soft shrink-0"
          aria-label="Close preview"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  // ── Tier 1A. Slide Deck Carousel (ADHD / Autism / Dyslexia) ────────────
  if (kind === "adhd_slides" || kind === "autism_slides" || kind === "dyslexia_slides") {
    const raw = data as { slides?: (AdhdSlide | AutismSlide | DyslexiaSlide)[]; topic?: string };
    const slides = arr<AdhdSlide | AutismSlide | DyslexiaSlide>(raw.slides);
    const topic = raw.topic ?? "Adapted Slide Deck";
    const safeIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
    const current = slides[safeIdx];
    const badge =
      kind === "adhd_slides"
        ? "ADHD Focus Slides · Interactive Preview"
        : kind === "autism_slides"
          ? "Autism Structured Slides · Interactive Preview"
          : "Dyslexia Easy-Read Slides · Interactive Preview";

    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-4">
        {wrapperHeader(topic, badge)}

        {slides.length === 0 ? (
          <p className="text-xs text-bark-soft">No slides available in this preview.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors ${
                      i === safeIdx
                        ? "bg-sage-hi text-white border-sage-hi"
                        : "bg-cream text-bark-deep border-sand-mid hover:border-sage"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-bark-soft">
                Slide {safeIdx + 1} of {slides.length}
              </span>
            </div>

            {current && kind === "autism_slides" && (() => {
              const s = current as AutismSlide;
              const details = arr<string>(s.details);
              return (
                <div className="rounded-2xl bg-cream border border-sand-mid p-4 sm:p-5 space-y-3">
                  <h4 className="font-serif text-lg font-bold text-bark-deep">
                    {s.index ?? safeIdx + 1}. {s.heading}
                  </h4>
                  <div className="rounded-xl bg-sage-lo/60 border border-sage-mid p-3 text-xs space-y-1">
                    <p className="font-bold uppercase tracking-wider text-xs text-sage-hi">What</p>
                    <p className="text-bark-deep"><BionicText text={s.what} /></p>
                  </div>
                  {details.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-bark-deep list-disc list-inside">
                      {details.map((d, i) => (
                        <li key={i}><BionicText text={d} /></li>
                      ))}
                    </ul>
                  )}
                  <div className="rounded-xl bg-honey-lo border border-honey/60 p-3 text-xs space-y-1">
                    <p className="font-bold uppercase tracking-wider text-xs text-bark">Why it matters</p>
                    <p className="text-bark-deep"><BionicText text={s.why_it_matters} /></p>
                  </div>
                  {s.visual_description && (
                    <p className="text-xs italic text-bark-soft">
                      Visual cue: {s.visual_description}
                    </p>
                  )}
                </div>
              );
            })()}

            {current && kind === "adhd_slides" && (() => {
              const s = current as AdhdSlide;
              const bullets = arr<string>(s.bullets);
              return (
                <div className="rounded-2xl bg-cream border border-sand-mid p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-lg font-bold text-bark-deep">
                      {s.index ?? safeIdx + 1}. {s.title}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {s.timer_minutes ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-honey-lo border border-honey/60 text-bark-deep text-xs font-bold">
                          ⏱ {s.timer_minutes} min
                        </span>
                      ) : null}
                      {s.color_theme && (
                        <span className="px-2 py-0.5 rounded-full bg-sand border border-sand-mid text-bark-soft text-xs font-bold uppercase">
                          {s.color_theme}
                        </span>
                      )}
                    </div>
                  </div>
                  {bullets.length > 0 && (
                    <ul className="space-y-2 text-sm text-bark-deep list-disc list-inside">
                      {bullets.map((b, i) => (
                        <li key={i}><BionicText text={b} /></li>
                      ))}
                    </ul>
                  )}
                  {s.focus_question && (
                    <div className="rounded-xl bg-terra-lo/60 border border-terra-mid p-3 text-xs text-bark-deep">
                      <strong className="text-terra-hi">Focus Question:</strong>{" "}
                      <BionicText text={s.focus_question} />
                    </div>
                  )}
                  {s.visual_hint && (
                    <p className="text-xs italic text-bark-soft">
                      Visual hint: {s.visual_hint}
                    </p>
                  )}
                </div>
              );
            })()}

            {current && kind === "dyslexia_slides" && (() => {
              const s = current as DyslexiaSlide;
              const bullets = arr<string>(s.bullets);
              return (
                <div className="rounded-2xl bg-cream border border-sand-mid p-4 sm:p-5 space-y-3 tracking-wide">
                  <h4 className="font-serif text-lg font-bold text-bark-deep">
                    {s.index ?? safeIdx + 1}. {s.title}
                  </h4>
                  {s.key_phrase && (
                    <div className="inline-block px-3 py-1 rounded-full bg-sage-lo border border-sage-mid text-sage-hi text-xs font-bold">
                      Key phrase: {s.key_phrase}
                    </div>
                  )}
                  {bullets.length > 0 && (
                    <ul className="space-y-2 text-sm leading-loose text-bark-deep list-disc list-inside">
                      {bullets.map((b, i) => (
                        <li key={i}><BionicText text={b} /></li>
                      ))}
                    </ul>
                  )}
                  {s.reading_note && (
                    <div className="rounded-xl bg-honey-lo border border-honey/60 p-3 text-xs text-bark-deep">
                      <strong>Reading note:</strong> <BionicText text={s.reading_note} />
                    </div>
                  )}
                  {s.visual_hint && (
                    <p className="text-xs italic text-bark-soft">
                      Visual hint: {s.visual_hint}
                    </p>
                  )}
                </div>
              );
            })()}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={safeIdx <= 0}
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-sand border border-sand-mid text-xs font-bold text-bark-deep disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                type="button"
                disabled={safeIdx >= slides.length - 1}
                onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Tier 1B. Interactive Low-Stress Quiz Taker ─────────────────────────
  if (kind === "quiz") {
    const qz = data as QuizData;
    const questions = arr<QuizData["questions"][number]>(qz.questions);
    const answeredCount = Object.keys(quizAnswers).length;
    const correctCount = questions.reduce(
      (acc, q) => acc + (quizAnswers[q.number] === q.correct_index ? 1 : 0),
      0
    );

    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-4">
        {wrapperHeader(
          qz.title ?? "Formative Quiz",
          `Low-Stress Quiz · ${String(qz.condition ?? "general").toUpperCase()}`
        )}

        {qz.intro_message && (
          <p className="text-xs text-bark-soft leading-relaxed">
            <BionicText text={qz.intro_message} />
          </p>
        )}

        <div className="space-y-3">
          {questions.map((q) => {
            const picked = quizAnswers[q.number];
            const isAnswered = picked !== undefined;
            const isCorrect = picked === q.correct_index;
            const hintOpen = Boolean(quizHints[q.number]);
            const options = arr<string>(q.options);

            return (
              <div
                key={q.number}
                className="rounded-xl bg-cream border border-sand-mid p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sand text-bark-soft">
                    Q{q.number} · {q.difficulty}
                  </span>
                  {q.hint && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuizHints((prev) => ({ ...prev, [q.number]: !prev[q.number] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-dust-hi hover:underline"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {hintOpen ? "Hide hint" : "Show hint"}
                    </button>
                  )}
                </div>

                <p className="text-sm font-bold text-bark-deep">
                  <BionicText text={q.question} />
                </p>

                {hintOpen && q.hint && (
                  <p className="rounded-lg bg-honey-lo border border-honey/60 px-3 py-2 text-xs text-bark-deep">
                    <strong>Hint:</strong> <BionicText text={q.hint} />
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {options.map((opt, idx) => {
                    let style = "bg-sand border-sand-mid text-bark-deep hover:border-sage";
                    if (isAnswered) {
                      if (idx === q.correct_index) {
                        style = "bg-sage-lo border-sage-hi text-sage-hi";
                      } else if (idx === picked) {
                        style = "bg-terra-lo border-terra text-terra-hi";
                      } else {
                        style = "bg-sand/60 border-sand-mid text-bark-soft opacity-75";
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [q.number]: idx }))
                        }
                        className={`text-left px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${style}`}
                      >
                        <span className="font-bold mr-1.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <BionicText text={opt} />
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`rounded-xl px-3 py-2 text-xs border ${
                      isCorrect
                        ? "bg-sage-lo border-sage-mid text-sage-hi"
                        : "bg-terra-lo border-terra-mid text-terra-hi"
                    }`}
                  >
                    <p className="font-bold">
                      {isCorrect ? "Great job!" : "Good try — let's check why:"}
                    </p>
                    <p className="text-bark-deep mt-0.5">
                      <BionicText text={q.explanation} />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {questions.length > 0 && (
          <div className="rounded-xl bg-sage-lo border border-sage-mid px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-sage-hi">
              Score: {correctCount} / {questions.length} ({answeredCount} answered)
            </span>
            {answeredCount === questions.length && qz.completion_message && (
              <span className="text-bark-deep font-semibold">{qz.completion_message}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  // ── Tier 1C. Printable Worksheet Preview ───────────────────────────────
  if (kind === "worksheet") {
    const ws = data as WorksheetData;
    const wordBank = arr<string>(ws.word_bank);
    const sections = arr<WorksheetData["sections"][number]>(ws.sections);

    return (
      <div className="rounded-2xl bg-parch border-2 border-honey p-4 space-y-4">
        {wrapperHeader(
          ws.title ?? "Adaptive Worksheet",
          `Printable Worksheet · ${String(ws.condition ?? "general").toUpperCase()}`
        )}

        {wordBank.length > 0 && (
          <div className="rounded-xl bg-honey-lo border border-honey/60 p-3 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-bark">Word Bank</p>
            <div className="flex flex-wrap gap-1.5">
              {wordBank.map((word, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-cream border border-sand-mid text-xs font-bold text-bark-deep"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {sections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-2">
              <div className="rounded-lg bg-sand px-3 py-1.5">
                <h4 className="text-xs font-bold text-bark-deep">{sec.title}</h4>
                <p className="text-xs text-bark-soft">
                  <BionicText text={sec.instructions} />
                </p>
              </div>
              <div className="space-y-2">
                {arr<{ question: string; answer: string }>(sec.items).map((it, iIdx) => {
                  const hasBlank = /_{2,}/.test(String(it.question ?? ""));
                  return (
                    <div
                      key={iIdx}
                      className="rounded-xl bg-cream border border-sand-mid p-3 text-xs space-y-2 text-bark-deep"
                    >
                      <p>
                        <strong>{iIdx + 1}.</strong> {renderWorksheetBlankText(it.question)}
                      </p>
                      {!hasBlank && (
                        <div className="border-b border-dashed border-sand-mid h-5" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-sand-mid space-y-2">
          <button
            type="button"
            onClick={() => setShowAnswerKey((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand border border-sand-mid text-xs font-bold text-bark-deep"
          >
            {showAnswerKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}
          </button>
          {showAnswerKey && (
            <div className="rounded-xl bg-sage-lo border border-sage-mid p-3 text-xs space-y-1">
              <p className="font-bold text-sage-hi mb-1">Teacher Answer Key</p>
              <ul className="space-y-1 text-bark-deep list-disc list-inside">
                {sections.flatMap((s, si) =>
                  arr<{ question: string; answer: string }>(s.items).map((it, ii) => (
                    <li key={`${si}-${ii}`}>
                      <span className="text-bark-soft">
                        {String(it.question ?? "").slice(0, 60)}
                        {String(it.question ?? "").length > 60 ? "…" : ""}
                      </span>{" "}
                      → <strong>{it.answer}</strong>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Tier 1D. Paced Audio Lesson Script & Web Speech Player ─────────────
  if (kind === "audio_lesson") {
    const al = data as AudioLessonData;
    const segments = arr<AudioLessonData["segments"][number]>(al.segments);
    const spokenText = String(al.full_script ?? "").replace(/\[PAUSE\]/gi, ". ");

    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-4">
        {wrapperHeader(
          al.title ?? "Paced Audio Lesson",
          `Audio Lesson · ~${al.estimated_duration_minutes ?? 3} min · ${al.word_count ?? 0} words`
        )}

        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-sand border border-sand-mid p-3">
          <button
            type="button"
            disabled={!spokenText}
            onClick={() => {
              setSpeakingAudio(true);
              speakText(spokenText, lang);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sage-hi text-white text-xs font-bold disabled:opacity-40"
          >
            <Volume2 className="w-4 h-4" /> Play Full Lesson
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setSpeakingAudio(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-terra text-white text-xs font-bold"
          >
            <Square className="w-3.5 h-3.5" /> Stop
          </button>
          {speakingAudio && (
            <span className="text-xs font-bold text-sage-hi">Playing via browser speech…</span>
          )}
        </div>

        <div className="space-y-2.5 text-xs text-bark-deep">
          {al.intro && (
            <div className="rounded-xl bg-cream border border-sand-mid p-3 space-y-1">
              <p className="font-bold text-sage-hi uppercase text-xs tracking-wider">Intro</p>
              <p className="leading-relaxed">{renderPauseText(al.intro)}</p>
            </div>
          )}

          {segments.map((seg, i) => (
            <div key={i} className="rounded-xl bg-cream border border-sand-mid p-3 space-y-1.5">
              <h4 className="font-bold text-sm text-sage-hi">{seg.concept}</h4>
              <p className="leading-relaxed">{renderPauseText(seg.narrative)}</p>
              {seg.transition && (
                <p className="italic text-bark-soft">{renderPauseText(seg.transition)}</p>
              )}
            </div>
          ))}

          {al.outro && (
            <div className="rounded-xl bg-sage-lo/60 border border-sage-mid p-3 space-y-1">
              <p className="font-bold text-sage-hi uppercase text-xs tracking-wider">Outro</p>
              <p className="leading-relaxed">{renderPauseText(al.outro)}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 1. Interactive AAC Board ───────────────────────────────────────────
  if (kind === "aac_board") {
    const aac = data as AacBoardData;
    const coreTiles = arr<AacTile>(aac.core_tiles);
    const fringeTiles = arr<AacTile>(aac.fringe_tiles);
    const starterSentences = arr<string>(aac.starter_sentences);
    const sentence = aacWords.join(" ");
    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-3">
        {wrapperHeader(aac.title ?? "AAC Board", "Interactive AAC Board · Fitzgerald Key")}

        <div className="rounded-xl bg-cream border-2 border-sage-mid p-3 space-y-2">
          <p className="text-sm font-bold text-bark-deep min-h-[1.5rem]">
            {sentence || "Tap tiles below to build a sentence..."}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!sentence}
              onClick={() => speakText(sentence, lang)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-sage-hi text-white text-xs font-bold disabled:opacity-40"
            >
              <Volume2 className="w-3.5 h-3.5" /> Speak
            </button>
            {onSendToChat && (
              <button
                type="button"
                disabled={!sentence}
                onClick={() => {
                  onSendToChat(sentence);
                  setAacWords([]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-terra text-white text-xs font-bold disabled:opacity-40"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Send to Ilm Chat
              </button>
            )}
            <button
              type="button"
              onClick={() => setAacWords([])}
              className="px-3 py-1 rounded-lg bg-sand border border-sand-mid text-bark-deep text-xs font-bold"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-bark-soft uppercase">Core Words</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-6 gap-2">
            {coreTiles.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setAacWords((w) => [...w, t.spokenText])}
                className={`min-h-[68px] rounded-xl border-2 p-2.5 text-center font-bold text-xs transition-transform active:scale-95 ${FITZGERALD_BG[t.category] ?? FITZGERALD_BG.noun}`}
              >
                <div className="text-xl">{t.emoji}</div>
                <div className="truncate">{t.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-bark-soft uppercase">Lesson Academic Fringe</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-6 gap-2">
            {fringeTiles.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setAacWords((w) => [...w, t.spokenText])}
                className={`min-h-[68px] rounded-xl border-2 p-2.5 text-center font-bold text-xs transition-transform active:scale-95 ${FITZGERALD_BG[t.category] ?? FITZGERALD_BG.noun}`}
              >
                <div className="text-xl">{t.emoji}</div>
                <div className="truncate">{t.label}</div>
              </button>
            ))}
          </div>
        </div>

        {starterSentences.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-sand-mid">
            <p className="text-xs font-bold text-bark-soft">One-Tap Lesson Sentences:</p>
            <div className="flex flex-wrap gap-1.5">
              {starterSentences.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => (onSendToChat ? onSendToChat(s) : speakText(s, lang))}
                  className="text-xs px-2.5 py-1 rounded-full bg-sage-lo border border-sage-mid text-sage-hi font-bold"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── 2. Dual-Coded Flip Flashcards ──────────────────────────────────────
  if (kind === "dual_coded_flashcards") {
    const fc = data as FlashcardsData;
    const cards = arr<FlashcardsData["cards"][number]>(fc.cards);
    return (
      <div className="rounded-2xl bg-parch border-2 border-dust p-4 space-y-3">
        {wrapperHeader(fc.title ?? "Dual-Coded Flashcards", "Dual-Coded Flashcards · Zero Writing")}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {cards.map((c) => {
            const isOpen = Boolean(flipped[c.id]);
            const conf = confidence[c.id];
            return (
              <div
                key={c.id}
                className="rounded-xl bg-cream border border-sand-mid p-3.5 space-y-2"
              >
                <button
                  type="button"
                  onClick={() => setFlipped((p) => ({ ...p, [c.id]: !p[c.id] }))}
                  className="w-full text-left space-y-1"
                >
                  <div className="flex items-center justify-between text-xs text-bark-soft">
                    <span>Card {c.id}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-dust-hi">
                      <RotateCw className="w-3 h-3" /> {isOpen ? "Hide" : "Flip"}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-bark-deep">
                    {c.visual_emoji} <BionicText text={c.front_prompt} />
                  </p>
                  <p className="text-xs text-bark-soft italic">
                    Visual anchor: {c.visual_anchor}
                  </p>
                </button>
                {isOpen && (
                  <div className="pt-2 border-t border-dashed border-sand-mid space-y-2 text-xs">
                    <p className="font-bold text-sage-hi">
                      <BionicText text={c.back_answer} />
                    </p>
                    <p className="text-bark-soft">
                      Hook: <BionicText text={c.memory_hook} />
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfidence((p) => ({ ...p, [c.id]: "got" }))}
                        className={`flex-1 py-1 rounded-lg font-bold border ${
                          conf === "got"
                            ? "bg-sage-hi text-white border-sage-hi"
                            : "bg-sage-lo text-sage-hi border-sage-mid"
                        }`}
                      >
                        Got it ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfidence((p) => ({ ...p, [c.id]: "review" }))}
                        className={`flex-1 py-1 rounded-lg font-bold border ${
                          conf === "review"
                            ? "bg-terra text-white border-terra"
                            : "bg-terra-lo text-terra-hi border-terra-mid"
                        }`}
                      >
                        Review soon
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 3. Blind / Low-Vision Screen-Reader Pack ───────────────────────────
  if (kind === "screen_reader_pack") {
    const sr = data as ScreenReaderPackData;
    const sections = arr<ScreenReaderPackData["sections"][number]>(sr.sections);
    return (
      <div
        role="region"
        aria-label={sr.title}
        className="rounded-2xl bg-parch border-2 border-bark-deep p-4 space-y-3"
      >
        {wrapperHeader(sr.title ?? "Screen-Reader Pack", "Blind / VI · WCAG AAA + Braille Ready")}
        <p className="text-sm text-bark-deep">
          <BionicText text={sr.executive_summary ?? ""} />
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              speakText(
                `${sr.title}. ${sr.executive_summary}. ${sections
                  .map(
                    (s) =>
                      `${s.heading}. ${s.spoken_text}. Audio description: ${s.audio_description}`
                  )
                  .join(". ")}`,
                lang
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-hi text-white text-xs font-bold"
          >
            <Volume2 className="w-3.5 h-3.5" /> Read Full Audio Description
          </button>
          <button
            type="button"
            onClick={stopSpeech}
            className="px-3 py-1.5 rounded-lg bg-sand border border-sand-mid text-bark-deep text-xs font-bold"
          >
            Stop
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(sr.braille_ready_text ?? "");
              setCopiedBraille(true);
              setTimeout(() => setCopiedBraille(false), 1800);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-honey-lo border border-honey text-bark-deep text-xs font-bold"
          >
            <ClipboardCopy className="w-3.5 h-3.5" />
            {copiedBraille ? "Copied!" : "Copy Braille-Ready Text"}
          </button>
        </div>
        <div className="space-y-2.5">
          {sections.map((s, i) => (
            <div key={i} className="rounded-xl bg-cream border border-sand-mid p-3 space-y-1 text-xs">
              <h4 className="font-bold text-sm text-bark-deep">
                {i + 1}. {s.heading}
              </h4>
              <p className="text-bark-deep">
                <BionicText text={s.spoken_text} />
              </p>
              <p className="text-dust-hi">
                <strong>Audio Description:</strong> <BionicText text={s.audio_description} />
              </p>
              <p className="text-sage-hi">
                <strong>Tactile Analogy:</strong> <BionicText text={s.tactile_analogy} />
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 4. Deaf / DHH Visual & BIM Gloss Pack ──────────────────────────────
  if (kind === "deaf_visual_pack") {
    const dv = data as DeafVisualPackData;
    const visualCards = arr<DeafVisualPackData["visual_cards"][number]>(dv.visual_cards);
    const bimCards = arr<DeafVisualPackData["bim_gloss_cards"][number]>(dv.bim_gloss_cards);
    return (
      <div className="rounded-2xl bg-parch border-2 border-dust p-4 space-y-3">
        {wrapperHeader(dv.title ?? "Deaf / DHH Visual Pack", "Deaf / DHH · Zero Audio · BIM Gloss")}
        {dv.zero_audio_note && (
          <div className="rounded-xl bg-dust-lo px-3 py-2 text-xs font-bold text-dust-hi">
            {dv.zero_audio_note}
          </div>
        )}
        <div className="space-y-2">
          {visualCards.map((c) => (
            <div key={c.step} className="rounded-xl bg-cream border border-sand-mid p-3 text-xs space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-full bg-honey-lo text-bark font-bold text-xs">
                {c.tone_badge}
              </span>
              <p className="font-bold text-sm text-bark-deep">
                Step {c.step}: {c.heading}
              </p>
              <p className="text-bark-deep">
                <BionicText text={c.caption_text} />
              </p>
              <p className="text-bark-soft">
                <strong>Visual:</strong> {c.visual_cue} · <strong>Key Term:</strong> {c.key_term}
              </p>
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-sand-mid">
          {bimCards.map((g, i) => (
            <div key={i} className="rounded-xl bg-sand border border-sand-mid p-3 text-xs space-y-0.5">
              <p className="font-bold text-bark-deep">{g.term}</p>
              <p className="text-dust-hi">Syllables: {g.syllables}</p>
              <p className="text-bark-soft">Fingerspell: {g.fingerspell_cue}</p>
              <p className="text-bark-soft">Concept Cue: {g.sign_hint}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 5. Dyscalculia CRA Stepper ─────────────────────────────────────────
  if (kind === "cra_breakdown") {
    const cra = data as CraBreakdownData;
    const concreteItems = arr<string>(cra.concrete_stage?.everyday_items);
    const visualSteps = arr<string>(cra.representational_stage?.visual_steps);
    const workedSteps = arr<string>(cra.abstract_stage?.worked_steps);
    return (
      <div className="rounded-2xl bg-parch border-2 border-honey p-4 space-y-3">
        {wrapperHeader(cra.title ?? "CRA Breakdown", "CRA Numeracy · Concrete → Abstract")}
        <div className="flex gap-1.5">
          {[
            { id: "concrete", label: "1. Concrete" },
            { id: "rep", label: "2. Visual" },
            { id: "abstract", label: "3. Formula" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCraStage(t.id as typeof craStage)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${
                craStage === t.id
                  ? "bg-bark-deep text-cream border-bark-deep"
                  : "bg-sand text-bark-deep border-sand-mid"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-cream border border-sand-mid p-3.5 text-xs space-y-2">
          {craStage === "concrete" && cra.concrete_stage && (
            <>
              <p className="font-bold text-sm text-bark-deep">{cra.concrete_stage.heading}</p>
              <p>
                <BionicText text={cra.concrete_stage.explanation} />
              </p>
              <ul className="list-disc list-inside space-y-1">
                {concreteItems.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            </>
          )}
          {craStage === "rep" && cra.representational_stage && (
            <>
              <p className="font-bold text-sm text-bark-deep">
                {cra.representational_stage.heading}
              </p>
              <ul className="list-disc list-inside space-y-1">
                {visualSteps.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
              <pre className="whitespace-pre-wrap bg-sand p-2.5 rounded-lg font-mono text-xs">
                {cra.representational_stage.diagram_text}
              </pre>
            </>
          )}
          {craStage === "abstract" && cra.abstract_stage && (
            <>
              <p className="font-bold text-sm text-bark-deep">{cra.abstract_stage.heading}</p>
              <p className="font-mono font-bold bg-honey-lo p-2 rounded-lg text-bark-deep">
                {cra.abstract_stage.formula_or_rule}
              </p>
              <ol className="list-decimal list-inside space-y-1">
                {workedSteps.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── 6. Structured Literacy Decoder ─────────────────────────────────────
  if (kind === "literacy_decoder") {
    const ld = data as LiteracyDecoderData;
    const words = arr<LiteracyDecoderData["words"][number]>(ld.words);
    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-3">
        {wrapperHeader(ld.title ?? "Literacy Decoder", "Structured Literacy · Phonics & Roots")}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {words.map((w, i) => (
            <div key={i} className="rounded-xl bg-cream border border-sand-mid p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-base text-sage-hi tracking-wide">{w.syllables}</p>
                <button
                  type="button"
                  onClick={() => speakText(w.term, lang)}
                  className="p-1 rounded-lg bg-sage-lo text-sage-hi"
                  aria-label={`Pronounce ${w.term}`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="font-bold text-bark-deep">
                {w.term} ({w.phonetic_guide})
              </p>
              <p className="text-bark-soft">
                <strong>Roots:</strong> {w.morphology}
              </p>
              <p className="text-bark-deep">
                <BionicText text={w.simple_definition} />
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 7. Predictable Visual Study Schedule ───────────────────────────────
  if (kind === "visual_schedule") {
    const vs = data as VisualScheduleData;
    const steps = arr<VisualScheduleData["steps"][number]>(vs.steps);
    return (
      <div className="rounded-2xl bg-parch border-2 border-sage p-4 space-y-3">
        {wrapperHeader(
          `${vs.title ?? "Visual Study Schedule"} (~${vs.total_minutes ?? 0} min)`,
          "Visual Schedule · Exec. Function"
        )}
        <div className="space-y-2">
          {steps.map((s) => {
            const done = Boolean(checkedSteps[s.step]);
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setCheckedSteps((p) => ({ ...p, [s.step]: !p[s.step] }))}
                className={`w-full text-left rounded-xl border p-3 flex items-center gap-3 text-xs transition-colors ${
                  done
                    ? "bg-sage-lo border-sage text-sage-hi line-through"
                    : s.is_break
                      ? "bg-honey-lo border-honey text-bark-deep"
                      : "bg-cream border-sand-mid text-bark-deep"
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${done ? "text-sage-hi" : "text-bark-faint"}`}
                />
                <span className="text-lg">{s.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">
                    {s.step}. {s.label} ({s.duration_minutes} min)
                  </p>
                  <p className="text-xs opacity-85">{s.action}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Fallback Preview Card (never return null silently) ─────────────────
  return (
    <div className="rounded-2xl bg-parch border border-sand-mid p-4 space-y-3">
      {wrapperHeader("Artifact Preview", String(kind).replace(/_/g, " "))}
      <p className="text-xs text-bark-soft">
        Raw structured preview for this artifact. You can also open the full page or download the
        file using the buttons above.
      </p>
      <pre className="whitespace-pre-wrap break-words rounded-xl bg-cream border border-sand-mid p-3 text-xs font-mono text-bark-deep max-h-96 overflow-y-auto">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
