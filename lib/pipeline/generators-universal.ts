import { Type, type Schema } from "@google/genai";
import { generateStructuredJson } from "@/lib/ai/gemini";
import { searchKnowledgeBase } from "@/lib/rag/retriever";
import { saveArtifactFile } from "@/lib/store/db";
import type { ArtifactRecord, Language, PocketsData } from "@/lib/store/types";

const LANG_LABEL: Record<Language, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "Simplified Mandarin (中文)",
  ta: "Tamil (தமிழ்)",
  rojak: "natural Malaysian English / light Manglish",
};

function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function getUniversalRules(query: string): Promise<string> {
  const res = await searchKnowledgeBase(query, { sourceFilter: "universal", topK: 2 });
  return res.citations.map((c) => `[${c.sourceId} §${c.section}]\n${c.excerpt}`).join("\n\n");
}

// ── 1. Blind / Low-Vision Screen-Reader Pack (Tier 2) ─────────────────────

export interface ScreenReaderPackData {
  title: string;
  executive_summary: string;
  sections: {
    heading: string;
    spoken_text: string;
    audio_description: string;
    tactile_analogy: string;
  }[];
  braille_ready_text: string;
  self_check_question: string;
}

export async function generateScreenReaderPackArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: ScreenReaderPackData; downloadUrl: string }> {
  const rules = await getUniversalRules("blind visually impaired screen reader audio description tactile Braille");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      executive_summary: { type: Type.STRING },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            heading: { type: Type.STRING },
            spoken_text: { type: Type.STRING },
            audio_description: { type: Type.STRING },
            tactile_analogy: { type: Type.STRING },
          },
          required: ["heading", "spoken_text", "audio_description", "tactile_analogy"],
        },
      },
      self_check_question: { type: Type.STRING },
    },
    required: ["title", "executive_summary", "sections", "self_check_question"],
  };

  const raw = await generateStructuredJson<Omit<ScreenReaderPackData, "braille_ready_text">>({
    systemInstruction:
      "You create WCAG 2.2 AAA semantic screen-reader packs for blind and low-vision learners, grounded strictly in the provided lesson pockets. NEVER write 'as you can see' or 'look at this diagram'. Describe every spatial relation verbally.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${options.pockets.topic}
Guidelines:\n${rules}

Create 4-5 sections covering all key concepts. For each include:
- heading (clear linear title)
- spoken_text (2-4 concise screen-reader-friendly sentences)
- audio_description (verbose non-visual description of the process/diagram)
- tactile_analogy (hands-on physical object analogy like stacked coins or raised shapes)

POCKETS:\n${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const brailleText = [
    raw.title.toUpperCase(),
    "=".repeat(Math.min(raw.title.length, 48)),
    "",
    `SUMMARY: ${raw.executive_summary}`,
    "",
    ...raw.sections.flatMap((s, i) => [
      `${i + 1}. ${s.heading}`,
      s.spoken_text,
      `[AUDIO DESCRIPTION] ${s.audio_description}`,
      `[TACTILE ANALOGY] ${s.tactile_analogy}`,
      "",
    ]),
    `SELF CHECK: ${raw.self_check_question}`,
  ].join("\n");

  const data: ScreenReaderPackData = { ...raw, braille_ready_text: brailleText };

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)} — Screen Reader Pack</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 780px; margin: 24px auto; padding: 0 24px; background: #000; color: #fff; font-size: 19px; line-height: 1.75; }
  a.skip { position: absolute; left: -999px; } a.skip:focus { position: static; background: #ffdd00; color: #000; padding: 8px; display: inline-block; }
  nav, section, main { border: 1px solid #555; border-radius: 12px; padding: 18px; margin: 18px 0; background: #0e0e0e; }
  h1, h2 { color: #33ffaa; } .tag { color: #ffdd00; font-weight: bold; } pre { white-space: pre-wrap; background: #141414; padding: 14px; border-radius: 8px; font-size: 15px; }
</style></head><body>
<a class="skip" href="#main-content">Skip to main lesson</a>
<header role="banner"><h1>${esc(data.title)}</h1><p>WCAG AAA Linear Screen-Reader &amp; Braille-Ready Lesson</p></header>
<nav aria-label="Lesson sections"><ol>${data.sections.map((s, i) => `<li><a style="color:#66ccff" href="#sec-${i + 1}">${esc(s.heading)}</a></li>`).join("")}</ol></nav>
<main id="main-content"><section aria-labelledby="sum-h"><h2 id="sum-h">Executive Summary</h2><p>${esc(data.executive_summary)}</p></section>
${data.sections.map((s, i) => `<section id="sec-${i + 1}" aria-labelledby="h-${i + 1}"><h2 id="h-${i + 1}">${i + 1}. ${esc(s.heading)}</h2><p>${esc(s.spoken_text)}</p><p><span class="tag">Audio Description:</span> ${esc(s.audio_description)}</p><p><span class="tag">Tactile Analogy:</span> ${esc(s.tactile_analogy)}</p></section>`).join("")}
<section aria-labelledby="check-h"><h2 id="check-h">Self Check</h2><p>${esc(data.self_check_question)}</p></section>
<section aria-labelledby="braille-h"><h2 id="braille-h">Braille-Ready Plain Text</h2><pre>${esc(data.braille_ready_text)}</pre></section></main></body></html>`;

  const artifact = saveArtifactFile({
    kind: "screen_reader_pack",
    title: `${options.pockets.topic} — Blind/VI Screen-Reader Pack`,
    filename: `ilm_screen_reader_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 2. Deaf / Hard-of-Hearing Visual & BIM Gloss Pack (Tier 2) ────────────

export interface DeafVisualPackData {
  title: string;
  zero_audio_note: string;
  visual_cards: {
    step: number;
    heading: string;
    caption_text: string;
    tone_badge: string;
    visual_cue: string;
    key_term: string;
  }[];
  bim_gloss_cards: {
    term: string;
    syllables: string;
    fingerspell_cue: string;
    sign_hint: string;
    plain_meaning: string;
  }[];
}

export async function generateDeafVisualPackArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: DeafVisualPackData; downloadUrl: string }> {
  const rules = await getUniversalRules("deaf hard of hearing BIM ASL captions visual dispersion phonics");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      zero_audio_note: { type: Type.STRING },
      visual_cards: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            step: { type: Type.INTEGER },
            heading: { type: Type.STRING },
            caption_text: { type: Type.STRING },
            tone_badge: { type: Type.STRING },
            visual_cue: { type: Type.STRING },
            key_term: { type: Type.STRING },
          },
          required: ["step", "heading", "caption_text", "tone_badge", "visual_cue", "key_term"],
        },
      },
      bim_gloss_cards: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            syllables: { type: Type.STRING },
            fingerspell_cue: { type: Type.STRING },
            sign_hint: { type: Type.STRING },
            plain_meaning: { type: Type.STRING },
          },
          required: ["term", "syllables", "fingerspell_cue", "sign_hint", "plain_meaning"],
        },
      },
    },
    required: ["title", "zero_audio_note", "visual_cards", "bim_gloss_cards"],
  };

  const data = await generateStructuredJson<DeafVisualPackData>({
    systemInstruction:
      "You create Deaf & Hard-of-Hearing visual-first learning packs with ZERO audio dependency, enhanced paralinguistic captions, and honest BIM/ASL concept gloss notes (never claim to show official video signs — provide text gloss & fingerspelling cues for teachers/interpreters).",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${options.pockets.topic}
Guidelines:\n${rules}

Create 4-6 sequential visual_cards (1 focal idea each to prevent visual dispersion) with enhanced caption tags like [KEY POINT], [SLOW STEP], [CAUSE -> EFFECT].
Create 4-5 bim_gloss_cards for core vocabulary with syllable breakdown (Visual Phonics), fingerspell_cue, sign_hint (honest conceptual cue for interpreter/student), and plain_meaning.

POCKETS:\n${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)} — Deaf/DHH Visual Pack</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 820px; margin: 32px auto; padding: 0 24px; background: #F7FAFC; color: #182934; line-height: 1.7; }
  .banner { background: #D4E8F2; border-left: 5px solid #235570; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; }
  .card { background: #fff; border: 1px solid #BCCFD7; border-radius: 14px; padding: 18px; margin: 14px 0; }
  .badge { display: inline-block; background: #F5E9C8; color: #5F4C24; font-size: 12px; font-weight: bold; padding: 3px 10px; border-radius: 999px; }
  .gloss { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; }
</style></head><body>
<h1>${esc(data.title)}</h1>
<div class="banner"><strong>Zero Audio Required:</strong> ${esc(data.zero_audio_note)}</div>
<h2>Sequential Visual Cards</h2>
${data.visual_cards.map((c) => `<div class="card"><span class="badge">${esc(c.tone_badge)}</span><h3>Step ${c.step}: ${esc(c.heading)}</h3><p>${esc(c.caption_text)}</p><p><strong>Visual Focus:</strong> ${esc(c.visual_cue)} &nbsp;|&nbsp; <strong>Key Term:</strong> ${esc(c.key_term)}</p></div>`).join("")}
<h2>BIM / ASL Vocabulary Gloss &amp; Visual Phonics</h2>
<div class="gloss">${data.bim_gloss_cards.map((g) => `<div class="card"><h3>${esc(g.term)}</h3><p><strong>Syllables:</strong> ${esc(g.syllables)}</p><p><strong>Fingerspell:</strong> ${esc(g.fingerspell_cue)}</p><p><strong>Concept Cue:</strong> ${esc(g.sign_hint)}</p><p>${esc(g.plain_meaning)}</p></div>`).join("")}</div>
</body></html>`;

  const artifact = saveArtifactFile({
    kind: "deaf_visual_pack",
    title: `${options.pockets.topic} — Deaf/DHH Visual & BIM Pack`,
    filename: `ilm_deaf_visual_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 3. Interactive AAC Communication Board (Tier 2) ───────────────────────

export interface AacTile {
  label: string;
  emoji: string;
  category: "pronoun" | "verb" | "noun" | "adjective" | "social";
  spokenText: string;
}

export interface AacBoardData {
  title: string;
  core_tiles: AacTile[];
  fringe_tiles: AacTile[];
  starter_sentences: string[];
}

export async function generateAacBoardArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: AacBoardData; downloadUrl: string }> {
  const rules = await getUniversalRules("AAC non-speaking Fitzgerald core fringe vocabulary aided language");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      fringe_tiles: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            emoji: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ["pronoun", "verb", "noun", "adjective", "social"],
            },
            spokenText: { type: Type.STRING },
          },
          required: ["label", "emoji", "category", "spokenText"],
        },
      },
      starter_sentences: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["title", "fringe_tiles", "starter_sentences"],
  };

  const generated = await generateStructuredJson<{
    title: string;
    fringe_tiles: AacTile[];
    starter_sentences: string[];
  }>({
    systemInstruction:
      "You create academic AAC Fringe vocabulary tiles grounded strictly in the lesson pockets for non-speaking learners using Fitzgerald Key color categories.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}
Topic: ${options.pockets.topic}
Guidelines:\n${rules}

Generate 10-12 lesson-specific fringe_tiles (1-2 word labels, matching emoji, Fitzgerald category, clear spokenText) and 4 helpful starter_sentences learners can tap to ask Ilm questions about this lesson.

POCKETS:\n${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const coreTiles: AacTile[] = [
    { label: "I", emoji: "🙋", category: "pronoun", spokenText: "I" },
    { label: "You", emoji: "👉", category: "pronoun", spokenText: "you" },
    { label: "Need help", emoji: "🆘", category: "social", spokenText: "need help" },
    { label: "Explain", emoji: "💡", category: "verb", spokenText: "explain" },
    { label: "More", emoji: "➕", category: "adjective", spokenText: "more" },
    { label: "Simple", emoji: "✨", category: "adjective", spokenText: "simple" },
    { label: "Understand", emoji: "✅", category: "verb", spokenText: "understand" },
    { label: "Confused", emoji: "❓", category: "adjective", spokenText: "am confused about" },
    { label: "Quiz me", emoji: "🎯", category: "verb", spokenText: "quiz me on" },
    { label: "Example", emoji: "📌", category: "noun", spokenText: "example" },
    { label: "Break", emoji: "☕", category: "social", spokenText: "I need a short break" },
    { label: "Thank you", emoji: "🙏", category: "social", spokenText: "thank you" },
  ];

  const data: AacBoardData = {
    title: generated.title,
    core_tiles: coreTiles,
    fringe_tiles: generated.fringe_tiles,
    starter_sentences: generated.starter_sentences,
  };

  const colorMap: Record<AacTile["category"], string> = {
    pronoun: "#FFF3B0",
    verb: "#D8F3DC",
    noun: "#FFE5B4",
    adjective: "#D0EBFF",
    social: "#FFD6E7",
  };

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)} — AAC Board</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 900px; margin: 24px auto; padding: 0 20px; background: #F7F3EC; color: #241911; }
  .strip { background: #fff; border: 2px solid #718F70; border-radius: 14px; padding: 14px; min-height: 54px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 18px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(125px, 1fr)); gap: 10px; }
  .tile { border: 2px solid rgba(0,0,0,0.12); border-radius: 14px; padding: 14px 8px; text-align: center; cursor: pointer; font-weight: bold; font-size: 14px; }
  .btn { padding: 10px 16px; border: none; border-radius: 10px; font-weight: bold; cursor: pointer; background: #446242; color: #fff; }
</style></head><body>
<h1>${esc(data.title)}</h1>
<p>Fitzgerald Key Colors: Yellow=Pronouns · Green=Verbs · Orange=Lesson Nouns · Blue=Descriptors · Pink=Social/Help</p>
<div class="strip"><span id="out" style="flex:1;font-size:18px;font-weight:bold;">Tap tiles to build a sentence...</span><button class="btn" onclick="speak()">🔊 Speak</button><button class="btn" style="background:#874739" onclick="clr()">Clear</button></div>
<h2>Core Words</h2><div class="grid">${coreTiles.map((t) => `<button class="tile" style="background:${colorMap[t.category]}" onclick="add('${esc(t.spokenText)}')"><div style="font-size:26px">${t.emoji}</div>${esc(t.label)}</button>`).join("")}</div>
<h2>Lesson Vocabulary</h2><div class="grid">${data.fringe_tiles.map((t) => `<button class="tile" style="background:${colorMap[t.category]}" onclick="add('${esc(t.spokenText)}')"><div style="font-size:26px">${t.emoji}</div>${esc(t.label)}</button>`).join("")}</div>
<script>let words=[]; function add(w){words.push(w);document.getElementById('out').textContent=words.join(' ');} function clr(){words=[];document.getElementById('out').textContent='Tap tiles to build a sentence...';} function speak(){if(words.length && 'speechSynthesis' in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(words.join(' ')));}}</script></body></html>`;

  const artifact = saveArtifactFile({
    kind: "aac_board",
    title: `${options.pockets.topic} — Interactive AAC Board`,
    filename: `ilm_aac_board_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 4. CRA Step-by-Step Breakdown (Tier 3 — Dyscalculia) ──────────────────

export interface CraBreakdownData {
  title: string;
  concept_focus: string;
  concrete_stage: { heading: string; explanation: string; everyday_items: string[] };
  representational_stage: { heading: string; visual_steps: string[]; diagram_text: string };
  abstract_stage: { heading: string; formula_or_rule: string; worked_steps: string[] };
  mini_check: { question: string; answer: string };
}

export async function generateCraBreakdownArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: CraBreakdownData; downloadUrl: string }> {
  const rules = await getUniversalRules("dyscalculia CRA concrete representational abstract");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      concept_focus: { type: Type.STRING },
      concrete_stage: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING },
          explanation: { type: Type.STRING },
          everyday_items: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["heading", "explanation", "everyday_items"],
      },
      representational_stage: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING },
          visual_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
          diagram_text: { type: Type.STRING },
        },
        required: ["heading", "visual_steps", "diagram_text"],
      },
      abstract_stage: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING },
          formula_or_rule: { type: Type.STRING },
          worked_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["heading", "formula_or_rule", "worked_steps"],
      },
      mini_check: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "answer"],
      },
    },
    required: ["title", "concept_focus", "concrete_stage", "representational_stage", "abstract_stage", "mini_check"],
  };

  const data = await generateStructuredJson<CraBreakdownData>({
    systemInstruction:
      "You apply the Concrete → Representational → Abstract (CRA) pedagogy for dyscalculia learners, grounded strictly in the provided study pockets. Use familiar Malaysian everyday items.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}\nTopic: ${options.pockets.topic}\nGuidelines:\n${rules}\n\nBreak down the most numeric/equation/multi-step process in these pockets:\n${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)}</title>
<style>body{font-family:Arial,sans-serif;max-width:780px;margin:30px auto;padding:0 20px;background:#FAF3DD;color:#242119;line-height:1.7}.box{background:#fff;border:2px solid #D7C99E;border-radius:14px;padding:18px;margin:16px 0}pre{background:#F2E8C8;padding:12px;border-radius:8px;overflow:auto}</style></head><body>
<h1>${esc(data.title)}</h1><p>Focus: ${esc(data.concept_focus)}</p>
<div class="box"><h2>1. Concrete — ${esc(data.concrete_stage.heading)}</h2><p>${esc(data.concrete_stage.explanation)}</p><ul>${data.concrete_stage.everyday_items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
<div class="box"><h2>2. Representational — ${esc(data.representational_stage.heading)}</h2><ul>${data.representational_stage.visual_steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><pre>${esc(data.representational_stage.diagram_text)}</pre></div>
<div class="box"><h2>3. Abstract — ${esc(data.abstract_stage.heading)}</h2><p><strong>${esc(data.abstract_stage.formula_or_rule)}</strong></p><ol>${data.abstract_stage.worked_steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>
<div class="box"><h3>Mini Check</h3><p>${esc(data.mini_check.question)}</p><p><em>Answer: ${esc(data.mini_check.answer)}</em></p></div></body></html>`;

  const artifact = saveArtifactFile({
    kind: "cra_breakdown",
    title: `${options.pockets.topic} — CRA Step Breakdown`,
    filename: `ilm_cra_breakdown_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 5. Dual-Coded Flashcards (Tier 3 — Dysgraphia / EF / Memory) ──────────

export interface FlashcardsData {
  title: string;
  cards: {
    id: number;
    front_prompt: string;
    visual_emoji: string;
    visual_anchor: string;
    back_answer: string;
    memory_hook: string;
  }[];
}

export async function generateDualCodedFlashcardsArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: FlashcardsData; downloadUrl: string }> {
  const rules = await getUniversalRules("dual coding retrieval practice dysgraphia zero writing flashcards");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      cards: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            front_prompt: { type: Type.STRING },
            visual_emoji: { type: Type.STRING },
            visual_anchor: { type: Type.STRING },
            back_answer: { type: Type.STRING },
            memory_hook: { type: Type.STRING },
          },
          required: ["id", "front_prompt", "visual_emoji", "visual_anchor", "back_answer", "memory_hook"],
        },
      },
    },
    required: ["title", "cards"],
  };

  const data = await generateStructuredJson<FlashcardsData>({
    systemInstruction:
      "You create Dual-Coded Retrieval Practice flashcards for learners with dysgraphia, ADHD, APD, or working-memory barriers. Ground strictly in the provided pockets.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}\nTopic: ${options.pockets.topic}\nGuidelines:\n${rules}\nCreate 6 concise flip flashcards.\nPOCKETS:\n${JSON.stringify(options.pockets.pockets, null, 2)}`,
    responseSchema: schema,
    temperature: 0.3,
  });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)}</title>
<style>body{font-family:Arial,sans-serif;max-width:800px;margin:30px auto;padding:0 20px;background:#F7F3EC;color:#3D2B1F}.card{background:#fff;border:1px solid #D4C5B5;border-radius:14px;padding:16px;margin:12px 0;cursor:pointer}.back{display:none;margin-top:10px;padding-top:10px;border-top:1px dashed #D4C5B5;color:#446242}.open .back{display:block}</style></head><body>
<h1>${esc(data.title)}</h1><p>Click any card to flip — zero writing required!</p>
${data.cards.map((c) => `<div class="card" onclick="this.classList.toggle('open')"><strong>${c.visual_emoji} Card ${c.id}: ${esc(c.front_prompt)}</strong><div style="font-size:13px;color:#7E6354">Visual anchor: ${esc(c.visual_anchor)}</div><div class="back"><p><strong>${esc(c.back_answer)}</strong></p><p><em>Memory hook: ${esc(c.memory_hook)}</em></p></div></div>`).join("")}</body></html>`;

  const artifact = saveArtifactFile({
    kind: "dual_coded_flashcards",
    title: `${options.pockets.topic} — Dual-Coded Flashcards`,
    filename: `ilm_flashcards_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 6. Structured Literacy Decoder (Tier 3 — Severe Dyslexia / Phonics) ───

export interface LiteracyDecoderData {
  title: string;
  words: {
    term: string;
    syllables: string;
    phonetic_guide: string;
    morphology: string;
    simple_definition: string;
    example_sentence: string;
  }[];
}

export async function generateLiteracyDecoderArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: LiteracyDecoderData; downloadUrl: string }> {
  const rules = await getUniversalRules("structured literacy dyslexia phonics syllable morphology");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      words: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            syllables: { type: Type.STRING },
            phonetic_guide: { type: Type.STRING },
            morphology: { type: Type.STRING },
            simple_definition: { type: Type.STRING },
            example_sentence: { type: Type.STRING },
          },
          required: ["term", "syllables", "phonetic_guide", "morphology", "simple_definition", "example_sentence"],
        },
      },
    },
    required: ["title", "words"],
  };

  const data = await generateStructuredJson<LiteracyDecoderData>({
    systemInstruction:
      "You create Structured Literacy word-decoding guides (syllable splits, phonics, morphology) strictly from the lesson vocabulary and pockets.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}\nTopic: ${options.pockets.topic}\nGuidelines:\n${rules}\nVocabulary:\n${JSON.stringify(options.pockets.vocabulary)}\nPockets:\n${JSON.stringify(options.pockets.pockets.slice(0, 5))}`,
    responseSchema: schema,
    temperature: 0.2,
  });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)}</title>
<style>body{font-family:Arial,sans-serif;max-width:780px;margin:30px auto;padding:0 20px;background:#FAF3DD;color:#242119;line-height:1.75;font-size:17px}.w{background:#fff;border:1px solid #D7C99E;border-radius:12px;padding:16px;margin:12px 0}.syl{font-size:21px;font-weight:bold;color:#1D4F6E;letter-spacing:0.06em}</style></head><body>
<h1>${esc(data.title)}</h1>
${data.words.map((w) => `<div class="w"><div class="syl">${esc(w.syllables)}</div><p><strong>${esc(w.term)}</strong> (${esc(w.phonetic_guide)})</p><p><strong>Parts:</strong> ${esc(w.morphology)}</p><p>${esc(w.simple_definition)}</p><p><em>${esc(w.example_sentence)}</em></p></div>`).join("")}</body></html>`;

  const artifact = saveArtifactFile({
    kind: "literacy_decoder",
    title: `${options.pockets.topic} — Structured Literacy Decoder`,
    filename: `ilm_literacy_decoder_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}

// ── 7. Visual Study Schedule (Tier 3 — Autism / Executive Function) ────────

export interface VisualScheduleData {
  title: string;
  total_minutes: number;
  steps: {
    step: number;
    emoji: string;
    label: string;
    duration_minutes: number;
    action: string;
    is_break: boolean;
  }[];
}

export async function generateVisualScheduleArtifact(options: {
  pockets: PocketsData;
  lang: Language;
}): Promise<{ artifact: ArtifactRecord; data: VisualScheduleData; downloadUrl: string }> {
  const rules = await getUniversalRules("visual schedule autism executive function timers breaks");
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      total_minutes: { type: Type.INTEGER },
      steps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            step: { type: Type.INTEGER },
            emoji: { type: Type.STRING },
            label: { type: Type.STRING },
            duration_minutes: { type: Type.INTEGER },
            action: { type: Type.STRING },
            is_break: { type: Type.BOOLEAN },
          },
          required: ["step", "emoji", "label", "duration_minutes", "action", "is_break"],
        },
      },
    },
    required: ["title", "total_minutes", "steps"],
  };

  const data = await generateStructuredJson<VisualScheduleData>({
    systemInstruction:
      "You create predictable, calm Visual Study Schedules with explicit short timers and sensory breaks for Autism & ADHD / Executive Function learners.",
    userPrompt: `Language: ${LANG_LABEL[options.lang]}\nTopic: ${options.pockets.topic}\nGuidelines:\n${rules}\nCreate 6-7 sequential steps (including 1-2 short 2-3 minute movement/water breaks).\nPOCKETS:\n${JSON.stringify(options.pockets.pockets)}`,
    responseSchema: schema,
    temperature: 0.25,
  });

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)}</title>
<style>body{font-family:Arial,sans-serif;max-width:740px;margin:30px auto;padding:0 20px;background:#EFF5F0;color:#1A2D20;line-height:1.6}.st{background:#fff;border:1px solid #BED1C1;border-radius:12px;padding:14px;margin:10px 0;display:flex;gap:12px;align-items:center}.brk{background:#F5E9CB;border-color:#C69A42}</style></head><body>
<h1>${esc(data.title)}</h1><p>Total planned time: ~${data.total_minutes} minutes</p>
${data.steps.map((s) => `<label class="st ${s.is_break ? "brk" : ""}"><input type="checkbox" style="width:20px;height:20px"/><span style="font-size:24px">${s.emoji}</span><div><strong>${s.step}. ${esc(s.label)} (${s.duration_minutes} min)</strong><div>${esc(s.action)}</div></div></label>`).join("")}</body></html>`;

  const artifact = saveArtifactFile({
    kind: "visual_schedule",
    title: `${options.pockets.topic} — Visual Study Schedule`,
    filename: `ilm_visual_schedule_${Date.now().toString().slice(-5)}.html`,
    contentType: "text/html; charset=utf-8",
    bytes: Buffer.from(html, "utf-8"),
  });
  return { artifact, data, downloadUrl: `/api/artifacts/${artifact.id}` };
}
