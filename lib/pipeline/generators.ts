import { Type, type Schema } from "@google/genai";
import { generateStructuredJson } from "@/lib/ai/gemini";
import { searchKnowledgeBase } from "@/lib/rag/retriever";
import {
  buildAdhdPptx,
  buildAutismPptx,
  buildDyslexiaPptx,
  type AdhdSlide,
  type AutismSlide,
  type DyslexiaSlide,
} from "@/lib/pipeline/pptx";
import { saveArtifactFile } from "@/lib/store/db";
import type {
  ArtifactRecord,
  Condition,
  Language,
  PocketsData,
  StudentProfile,
  WeeklyReport,
} from "@/lib/store/types";

const LANG_LABEL: Record<Language, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "Simplified Mandarin (中文)",
  ta: "Tamil (தமிழ்)",
  rojak: "natural Malaysian English / light Manglish",
};

function escapeHtml(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function getPedagogyRules(condition: Condition, formatHint: string): Promise<string> {
  const res = await searchKnowledgeBase(`${condition} ${formatHint} design rules`, {
    sourceFilter: "pedagogy",
    topK: 2,
  });
  const coga = await searchKnowledgeBase(`${condition} clear language chunking`, {
    sourceFilter: "w3c_coga",
    topK: 1,
  });
  return [...res.citations, ...coga.citations]
    .map((c) => `[${c.sourceId} §${c.section}]\n${c.excerpt}`)
    .join("\n\n");
}

export async function generateSlidesArtifact(options: {
  pockets: PocketsData;
  condition: "adhd" | "autism" | "dyslexia";
  lang: Language;
}): Promise<{
  artifact: ArtifactRecord;
  slides: (AdhdSlide | AutismSlide | DyslexiaSlide)[];
  downloadUrl: string;
}> {
  const rules = await getPedagogyRules(options.condition, "slides");
  const topic = options.pockets.topic;
  const pocketsJson = JSON.stringify(options.pockets.pockets, null, 2);
  const objectivesJson = JSON.stringify(options.pockets.learning_objectives);

  if (options.condition === "adhd") {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          index: { type: Type.INTEGER },
          title: { type: Type.STRING },
          bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
          visual_hint: { type: Type.STRING },
          focus_question: { type: Type.STRING },
          timer_minutes: { type: Type.INTEGER },
          color_theme: {
            type: Type.STRING,
            enum: ["teal", "amber", "rose", "violet"],
          },
        },
        required: ["index", "title", "bullets", "visual_hint", "timer_minutes", "color_theme"],
      },
    };
    const slides = await generateStructuredJson<AdhdSlide[]>({
      systemInstruction:
        "You create ADHD-friendly lesson slides grounded STRICTLY in the provided study pockets and pedagogy rules. Do NOT invent outside facts.",
      userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${topic}
Learning Objectives: ${objectivesJson}

Retrieved Design Guidelines:
${rules}

Create 6 to 8 slides:
- Slide 1: Title + 2-3 learning objectives
- Content slides: ONE concept per slide, max 3 bullets (<= 9 words each, active verbs), timer_minutes (2-5), vivid visual_hint, short focus_question
- Last slide: "What We Learned" summary
Rotate color_theme among teal, amber, rose, violet.

STUDY POCKETS:
${pocketsJson}`,
      responseSchema: schema,
      temperature: 0.3,
    });
    const bytes = await buildAdhdPptx(slides, topic);
    const artifact = saveArtifactFile({
      kind: "adhd_slides",
      title: `${topic} — ADHD Focus Slides`,
      filename: `ilm_adhd_slides_${Date.now().toString().slice(-5)}.pptx`,
      contentType:
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      bytes,
    });
    return { artifact, slides, downloadUrl: `/api/artifacts/${artifact.id}` };
  }

  if (options.condition === "autism") {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          index: { type: Type.INTEGER },
          heading: { type: Type.STRING },
          what: { type: Type.STRING },
          details: { type: Type.ARRAY, items: { type: Type.STRING } },
          why_it_matters: { type: Type.STRING },
          visual_description: { type: Type.STRING },
        },
        required: ["index", "heading", "what", "details", "why_it_matters"],
      },
    };
    const slides = await generateStructuredJson<AutismSlide[]>({
      systemInstruction:
        "You create Autism-friendly predictable lesson slides grounded STRICTLY in the provided study pockets. Use ONLY literal, explicit language — ZERO idioms, metaphors, or figurative speech.",
      userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${topic}

Retrieved Design Guidelines:
${rules}

Create 6 to 8 slides with IDENTICAL layout:
- heading format: "<N>. <Topic>: <Subtopic>"
- what: 1 literal sentence stating exactly what it is
- details: 2-4 literal factual sentences (max 12 words each)
- why_it_matters: 1 literal sentence
- visual_description: simple concrete diagram description
Slide 1 is Overview/Agenda; final slide is Review/Key Points.

STUDY POCKETS:
${pocketsJson}`,
      responseSchema: schema,
      temperature: 0.2,
    });
    const bytes = await buildAutismPptx(slides, topic);
    const artifact = saveArtifactFile({
      kind: "autism_slides",
      title: `${topic} — Autism Structured Slides`,
      filename: `ilm_autism_slides_${Date.now().toString().slice(-5)}.pptx`,
      contentType:
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      bytes,
    });
    return { artifact, slides, downloadUrl: `/api/artifacts/${artifact.id}` };
  }

  // Dyslexia
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        index: { type: Type.INTEGER },
        title: { type: Type.STRING },
        bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
        key_phrase: { type: Type.STRING },
        visual_hint: { type: Type.STRING },
        reading_note: { type: Type.STRING },
      },
      required: ["index", "title", "bullets", "key_phrase", "reading_note"],
    },
  };
  const slides = await generateStructuredJson<DyslexiaSlide[]>({
    systemInstruction:
      "You create Dyslexia Easy-Read slides following BDA guidelines grounded STRICTLY in the provided study pockets. Short sentences, plain vocabulary, zero jargon without simple definition.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${topic}

Retrieved Design Guidelines:
${rules}

Create 6 to 8 slides:
- Max 3-4 bullets per slide, each <= 10 words, plain words
- key_phrase: 1-3 most important words
- reading_note: warm reading guidance
- Slide 1: title + overview; last slide: summary.

STUDY POCKETS:
${pocketsJson}`,
    responseSchema: schema,
    temperature: 0.25,
  });
  const bytes = await buildDyslexiaPptx(slides, topic);
  const artifact = saveArtifactFile({
    kind: "dyslexia_slides",
    title: `${topic} — Dyslexia Easy-Read Slides`,
    filename: `ilm_dyslexia_slides_${Date.now().toString().slice(-5)}.pptx`,
    contentType:
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    bytes,
  });
  return { artifact, slides, downloadUrl: `/api/artifacts/${artifact.id}` };
}

export interface WorksheetData {
  title: string;
  condition: Condition;
  word_bank: string[];
  sections: {
    title: string;
    instructions: string;
    items: { question: string; answer: string }[];
  }[];
}

export async function generateWorksheetArtifact(options: {
  pockets: PocketsData;
  condition: Condition;
  lang: Language;
}): Promise<{
  artifact: ArtifactRecord;
  worksheet: WorksheetData;
  downloadUrl: string;
}> {
  const rules = await getPedagogyRules(options.condition, "worksheet scaffold");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      condition: { type: Type.STRING },
      word_bank: { type: Type.ARRAY, items: { type: Type.STRING } },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            instructions: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ["question", "answer"],
              },
            },
          },
          required: ["title", "instructions", "items"],
        },
      },
    },
    required: ["title", "condition", "word_bank", "sections"],
  };

  const worksheet = await generateStructuredJson<WorksheetData>({
    systemInstruction:
      "You create inclusive printable worksheets grounded STRICTLY in the provided study pockets. Do NOT invent unsupported facts.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${options.pockets.topic}
Condition: ${options.condition}

Retrieved Design Guidelines:
${rules}

Create 2 sections (Part A: Fill in the Blanks with _____ and word bank; Part B: Short Check-In Questions), 3-4 items per section.
Make instructions crystal clear, encouraging, and adapted for ${options.condition}.

STUDY POCKETS:
${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(worksheet.title)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 780px; margin: 36px auto; padding: 0 24px; background: #FAF8F5; color: #2B2118; line-height: 1.7; }
  h1 { font-size: 24px; border-bottom: 3px solid #8FA68E; padding-bottom: 10px; }
  .meta { font-size: 13px; color: #6B5744; margin-bottom: 20px; }
  .bank { background: #FFF8DC; border: 1px solid #D4A853; border-radius: 10px; padding: 12px 16px; margin-bottom: 20px; }
  .bank span { display: inline-block; background: #fff; border: 1px solid #D4C5B5; border-radius: 6px; padding: 2px 10px; margin: 4px; font-weight: bold; }
  h2 { background: #EDE5D8; padding: 8px 14px; border-radius: 8px; font-size: 16px; margin-top: 24px; }
  .item { background: #fff; border: 1px solid #D4C5B5; border-radius: 8px; padding: 12px 14px; margin: 10px 0; }
  .blank { display: inline-block; min-width: 110px; border-bottom: 2px solid #5E7D5C; }
  .line { border-bottom: 1px solid #C0A898; height: 24px; margin-top: 8px; }
  .answers { margin-top: 32px; padding-top: 16px; border-top: 2px dashed #C0A898; font-size: 13px; color: #4A6A48; }
  @media print { .no-print { display: none; } body { background: #fff; } }
</style>
</head>
<body>
  <div class="no-print" style="text-align:right;margin-bottom:12px;">
    <button onclick="window.print()" style="padding:8px 16px;background:#5E7D5C;color:#fff;border:none;border-radius:8px;cursor:pointer;">Print / Save PDF</button>
  </div>
  <h1>${escapeHtml(worksheet.title)}</h1>
  <div class="meta">Topic: ${escapeHtml(options.pockets.topic)} • Adapted for: <strong>${escapeHtml(options.condition.toUpperCase())}</strong> • Generated by ilm.io v2</div>
  ${worksheet.word_bank?.length ? `<div class="bank"><strong>Word Bank:</strong><br/>${worksheet.word_bank.map((w) => `<span>${escapeHtml(w)}</span>`).join("")}</div>` : ""}
  ${worksheet.sections
    .map(
      (sec) => `<h2>${escapeHtml(sec.title)}</h2>
      <p style="font-size:14px;color:#5C4A3A;">${escapeHtml(sec.instructions)}</p>
      ${sec.items
        .map((item, i) => {
          const hasBlank = /_{2,}/.test(item.question);
          const qHtml = escapeHtml(item.question).replace(/_{2,}/g, `<span class="blank">&nbsp;</span>`);
          return `<div class="item"><strong>${i + 1}.</strong> ${qHtml}${hasBlank ? "" : '<div class="line"></div><div class="line"></div>'}</div>`;
        })
        .join("")}`
    )
    .join("")}
  <div class="answers">
    <strong>Teacher Answer Key (Tear / Hide before printing):</strong>
    <ul>${worksheet.sections
      .flatMap((s) => s.items.map((it) => `<li>${escapeHtml(it.question.slice(0, 55))}… → <strong>${escapeHtml(it.answer)}</strong></li>`))
      .join("")}</ul>
  </div>
</body>
</html>`;

  const artifact = saveArtifactFile({
    kind: "worksheet",
    title: worksheet.title,
    filename: `ilm_worksheet_${options.condition}_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });

  return { artifact, worksheet, downloadUrl: `/api/artifacts/${artifact.id}` };
}

export interface QuizData {
  title: string;
  condition: Condition;
  intro_message: string;
  questions: {
    number: number;
    question: string;
    options: string[];
    correct_index: number;
    hint: string;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
  }[];
  completion_message: string;
}

export async function generateQuizArtifact(options: {
  pockets: PocketsData;
  condition: Condition;
  lang: Language;
}): Promise<{
  artifact: ArtifactRecord;
  quiz: QuizData;
  downloadUrl: string;
}> {
  const rules = await getPedagogyRules(options.condition, "low stress quiz");
  const optCount = options.condition === "dyslexia" ? 3 : 4;
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      condition: { type: Type.STRING },
      intro_message: { type: Type.STRING },
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            number: { type: Type.INTEGER },
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correct_index: { type: Type.INTEGER },
            hint: { type: Type.STRING },
            explanation: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
          },
          required: [
            "number",
            "question",
            "options",
            "correct_index",
            "hint",
            "explanation",
            "difficulty",
          ],
        },
      },
      completion_message: { type: Type.STRING },
    },
    required: ["title", "condition", "intro_message", "questions", "completion_message"],
  };

  const quiz = await generateStructuredJson<QuizData>({
    systemInstruction:
      "You create low-stress, encouraging formative quizzes grounded STRICTLY in the provided study pockets.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${options.pockets.topic}
Condition: ${options.condition}

Retrieved Design Guidelines:
${rules}

Create exactly 5 questions ordered easy -> medium -> hard.
Each question must have exactly ${optCount} options and a gentle hint + encouraging explanation (<= 20 words).

STUDY POCKETS:
${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.3,
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(quiz.title)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 760px; margin: 36px auto; padding: 0 24px; background: #FAF8F5; color: #2B2118; line-height: 1.6; }
  h1 { border-bottom: 3px solid #C27D6E; padding-bottom: 8px; }
  .q { background: #fff; border: 1px solid #D4C5B5; border-radius: 10px; padding: 16px; margin: 14px 0; }
  .opt { padding: 6px 10px; margin: 4px 0; border-radius: 6px; background: #F7F3EC; }
  .correct { background: #DCE8DB; font-weight: bold; }
  .hint { font-size: 13px; color: #6B5744; font-style: italic; margin-top: 8px; }
  .exp { font-size: 13px; color: #4A6A48; margin-top: 4px; }
</style>
</head>
<body>
  <h1>${escapeHtml(quiz.title)}</h1>
  <p>${escapeHtml(quiz.intro_message)}</p>
  ${quiz.questions
    .map(
      (q) => `<div class="q">
        <p><strong>Q${q.number} (${escapeHtml(q.difficulty)}):</strong> ${escapeHtml(q.question)}</p>
        ${q.options
          .map(
            (opt, j) =>
              `<div class="opt ${j === q.correct_index ? "correct" : ""}">${String.fromCharCode(65 + j)}. ${escapeHtml(opt)}${j === q.correct_index ? " ✓" : ""}</div>`
          )
          .join("")}
        <div class="hint">Hint: ${escapeHtml(q.hint)}</div>
        <div class="exp">Explanation: ${escapeHtml(q.explanation)}</div>
      </div>`
    )
    .join("")}
  <p><strong>${escapeHtml(quiz.completion_message)}</strong></p>
</body>
</html>`;

  const artifact = saveArtifactFile({
    kind: "quiz",
    title: quiz.title,
    filename: `ilm_quiz_${options.condition}_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });

  return { artifact, quiz, downloadUrl: `/api/artifacts/${artifact.id}` };
}

export interface AudioLessonData {
  title: string;
  estimated_duration_minutes: number;
  word_count: number;
  character_count: number;
  intro: string;
  segments: {
    concept: string;
    narrative: string;
    transition: string;
  }[];
  outro: string;
  full_script: string;
  speech_lang: string;
}

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: "en-MY",
  ms: "ms-MY",
  zh: "zh-CN",
  ta: "ta-IN",
  rojak: "en-MY",
};

export async function generateAudioLessonArtifact(options: {
  pockets: PocketsData;
  lang: Language;
  tone?: string;
}): Promise<{
  artifact: ArtifactRecord;
  audioLesson: AudioLessonData;
  downloadUrl: string;
}> {
  const rules = await getPedagogyRules("dyslexia", "audio storytelling pause cues");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      estimated_duration_minutes: { type: Type.NUMBER },
      intro: { type: Type.STRING },
      segments: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            concept: { type: Type.STRING },
            narrative: { type: Type.STRING },
            transition: { type: Type.STRING },
          },
          required: ["concept", "narrative", "transition"],
        },
      },
      outro: { type: Type.STRING },
    },
    required: ["title", "estimated_duration_minutes", "intro", "segments", "outro"],
  };

  const raw = await generateStructuredJson<
    Omit<AudioLessonData, "word_count" | "character_count" | "full_script" | "speech_lang">
  >({
    systemInstruction:
      "You are the Transcriber Agent for ilm.io. Convert learning pockets into a warm, paced audio script grounded STRICTLY in the uploaded notes. Use short sentences (<= 15 words) and explicit [PAUSE] cues.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Tone: ${options.tone ?? "warm, calm teacher"}
Topic: ${options.pockets.topic}

Retrieved Design Guidelines:
${rules}

Include everyday Malaysian analogies where helpful without inventing scientific facts.
Use [PAUSE] between major ideas.

STUDY POCKETS:
${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.45,
  });

  const fullScript = [
    raw.intro,
    ...raw.segments.flatMap((s) => [s.narrative, s.transition]),
    raw.outro,
  ]
    .filter(Boolean)
    .join("\n\n");

  const audioLesson: AudioLessonData = {
    ...raw,
    word_count: fullScript.split(/\s+/).filter(Boolean).length,
    character_count: fullScript.length,
    full_script: fullScript,
    speech_lang: SPEECH_LANG_MAP[options.lang] ?? "en-MY",
  };

  const safeJsonScript = JSON.stringify(fullScript.replace(/\[PAUSE\]/g, ". ... "));
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(audioLesson.title)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 740px; margin: 36px auto; padding: 0 24px; background: #FAF8F5; color: #2B2118; line-height: 1.8; }
  .player { background: #EDE5D8; border: 1px solid #D4C5B5; border-radius: 14px; padding: 18px; margin-bottom: 24px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  button { background: #5E7D5C; color: #fff; border: none; border-radius: 10px; padding: 10px 18px; font-weight: bold; cursor: pointer; }
  button.stop { background: #8B4D40; }
  .seg { background: #fff; border: 1px solid #D4C5B5; border-radius: 12px; padding: 16px; margin: 14px 0; }
  h2 { margin: 0 0 8px 0; color: #5E7D5C; font-size: 17px; }
  .pause { display: inline-block; background: #F5E9C8; color: #7A5C4A; font-size: 11px; padding: 2px 7px; border-radius: 6px; font-weight: bold; }
</style>
</head>
<body>
  <h1>${escapeHtml(audioLesson.title)}</h1>
  <p>~${audioLesson.estimated_duration_minutes} min • ${audioLesson.word_count} words • Browser Speech Audio Player (zero API cost)</p>
  <div class="player">
    <button onclick="playLesson()">▶ Play Audio Lesson</button>
    <button class="stop" onclick="stopLesson()">■ Stop</button>
    <span id="status" style="font-size:13px;color:#5C4A3A;">Ready</span>
  </div>
  <div class="seg"><h2>Intro</h2><p>${escapeHtml(audioLesson.intro).replace(/\[PAUSE\]/g, '<span class="pause">PAUSE</span>')}</p></div>
  ${audioLesson.segments
    .map(
      (s) => `<div class="seg"><h2>${escapeHtml(s.concept)}</h2><p>${escapeHtml(s.narrative).replace(/\[PAUSE\]/g, '<span class="pause">PAUSE</span>')}</p><p><em>${escapeHtml(s.transition)}</em></p></div>`
    )
    .join("")}
  <div class="seg"><h2>Wrap-Up</h2><p>${escapeHtml(audioLesson.outro).replace(/\[PAUSE\]/g, '<span class="pause">PAUSE</span>')}</p></div>
  <script>
    const fullText = ${safeJsonScript};
    function playLesson() {
      if (!('speechSynthesis' in window)) { alert('Speech playback not supported in this browser.'); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(fullText);
      u.lang = ${JSON.stringify(audioLesson.speech_lang)};
      u.rate = 0.9;
      u.onstart = () => document.getElementById('status').textContent = 'Playing...';
      u.onend = () => document.getElementById('status').textContent = 'Finished';
      window.speechSynthesis.speak(u);
    }
    function stopLesson() {
      window.speechSynthesis?.cancel();
      document.getElementById('status').textContent = 'Stopped';
    }
  </script>
</body>
</html>`;

  const artifact = saveArtifactFile({
    kind: "audio_lesson",
    title: audioLesson.title,
    filename: `ilm_audio_lesson_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });

  return { artifact, audioLesson, downloadUrl: `/api/artifacts/${artifact.id}` };
}

export async function generateWeeklyReportArtifact(options: {
  weekLabel: string;
  students: StudentProfile[];
  focusStudentNames?: string[];
  extraRecommendations?: string[];
}): Promise<{
  report: WeeklyReport;
  artifact: ArtifactRecord;
}> {
  const focusList = options.focusStudentNames?.length
    ? options.students.filter((s) =>
        options.focusStudentNames!.some((n) =>
          s.name.toLowerCase().includes(n.toLowerCase())
        )
      )
    : options.students.filter((s) => s.needsAttention);

  const kb = await searchKnowledgeBase(
    "ADHD dyslexia autism accommodation weekly classroom support KSSM PPI",
    { topK: 3 }
  );
  const citationsUsed = Array.from(
    new Set(kb.citations.map((c) => `${c.sourceId} §${c.section}`))
  );

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["summary", "highlights", "recommendations"],
  };

  const drafted = await generateStructuredJson<{
    summary: string;
    highlights: string[];
    recommendations: string[];
  }>({
    systemInstruction:
      "You generate factual weekly inclusive educator reports grounded strictly in the student roster metrics and retrieved KB citations. Never fabricate metrics.",
    userPrompt: `Week: ${options.weekLabel}
Students:
${JSON.stringify(
  options.students.map((s) => ({
    name: s.name,
    condition: s.condition,
    weeklyProgress: s.weeklyProgress,
    completionRatePct: s.completionRatePct,
    attentionSpanMinutes: s.attentionSpanMinutes,
    trend: s.trend,
    needsAttention: s.needsAttention,
    attentionReason: s.attentionReason,
  })),
  null,
  2
)}

Retrieved Guidelines:
${kb.citations.map((c) => `[${c.sourceId} §${c.section}]: ${c.excerpt}`).join("\n")}

Extra teacher notes: ${(options.extraRecommendations ?? []).join("; ") || "None"}

Return a 2-sentence executive summary, 3 factual highlights, and 3 concrete cited recommendations referencing [${citationsUsed.join("], [")}].`,
    responseSchema: schema,
    temperature: 0.2,
  });

  const reportId = `rpt-${Date.now().toString(36)}`;
  const focusNames = focusList.map((s) => s.name);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Weekly Inclusive Educator Report — ${escapeHtml(options.weekLabel)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 780px; margin: 36px auto; padding: 0 24px; background: #FAF8F5; color: #2B2118; line-height: 1.65; }
  h1 { border-bottom: 3px solid #C27D6E; padding-bottom: 10px; }
  .badge { display: inline-block; background: #DCE8DB; color: #365934; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; }
  .card { background: #fff; border: 1px solid #D4C5B5; border-radius: 12px; padding: 16px; margin: 16px 0; }
  li { margin: 6px 0; }
</style>
</head>
<body>
  <div class="badge">Confirmed & Published by Educator • ilm.io v2</div>
  <h1>Weekly Inclusive Educator Report</h1>
  <p><strong>Period:</strong> ${escapeHtml(options.weekLabel)} &nbsp;|&nbsp; <strong>Report ID:</strong> ${reportId}</p>
  <div class="card"><h2>Executive Summary</h2><p>${escapeHtml(drafted.summary)}</p></div>
  <div class="card"><h2>Students Requiring Priority Support</h2><p>${escapeHtml(focusNames.join(", ") || "None flagged")}</p></div>
  <div class="card"><h2>Highlights</h2><ul>${drafted.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul></div>
  <div class="card"><h2>Actionable Recommendations</h2><ul>${drafted.recommendations.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul></div>
  <p style="font-size:12px;color:#6B5744;">Citations: ${escapeHtml(citationsUsed.join(" • "))} • Note: AI-assisted draft reviewed and confirmed by educator; non-clinical educational support only.</p>
</body>
</html>`;

  const artifact = saveArtifactFile({
    kind: "weekly_report",
    title: `Weekly Report — ${options.weekLabel}`,
    filename: `ilm_weekly_report_${reportId}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });

  const report: WeeklyReport = {
    id: reportId,
    weekLabel: options.weekLabel,
    generatedAt: new Date().toISOString(),
    summary: drafted.summary,
    highlights: drafted.highlights,
    focusStudents: focusNames,
    recommendations: drafted.recommendations,
    citationsUsed,
    confirmedByUser: true,
    artifactId: artifact.id,
    downloadUrl: `/api/artifacts/${artifact.id}`,
  };

  return { report, artifact };
}
