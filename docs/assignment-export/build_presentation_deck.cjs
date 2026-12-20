const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const PptxGenJS = require("pptxgenjs");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");

const live = JSON.parse(
  fs.readFileSync(path.join(exportDir, "live_verification_results.json"), "utf8")
);

const HANDBOOK_URL =
  "https://github.com/Syamendrra/ilm-io/raw/main/public/ilm-io-v2-handbook.pdf";
const HANDBOOK_SHORT = "github.com/Syamendrra/ilm-io/.../ilm-io-v2-handbook.pdf";

function readPng(filename) {
  const full = path.join(figDir, filename);
  const buf = fs.readFileSync(full);
  return {
    path: full,
    dataUri: "data:image/png;base64," + buf.toString("base64"),
    pptxData: "image/png;base64," + buf.toString("base64"),
    w: buf.readUInt32BE(16),
    h: buf.readUInt32BE(20),
  };
}

// Fit image into bounding box (x, y, maxW, maxH) preserving exact aspect ratio
function fitBox(img, x, y, maxW, maxH, centerX = true, centerY = true) {
  const scale = Math.min(maxW / img.w, maxH / img.h);
  const w = img.w * scale;
  const h = img.h * scale;
  return {
    x: centerX ? x + (maxW - w) / 2 : x,
    y: centerY ? y + (maxH - h) / 2 : y,
    w,
    h,
  };
}

const IMG = {
  logo: readPng("upnm_logo.png"),
  qr: readPng("qr_handbook.png"),
  arch: readPng("fig_diag_arch.png"),
  pipeline: readPng("fig_diag_pipeline.png"),
  tiers: readPng("fig_diag_tiers.png"),
  home: readPng("fig_home.png"),
  research: readPng("fig_research.png"),
  educator: readPng("fig_educator.png"),
  student: readPng("fig_student.png"),
  controls: readPng("fig_controls.png"),
  inspector: readPng("fig_inspector.png"),
};

const M = {
  model: live.checks.health.gemini.model,
  ragCoga: live.checks.rag.w3c_coga.topScore,
  ragKssm: live.checks.rag.kssm_oku.topScore,
  ragPed: live.checks.rag.pedagogy.topScore,
  ragUni: live.checks.rag.universal.topScore,
  ragUp: live.checks.rag.uploaded.topScore,
  msCold: live.checks.translate.msColdMs,
  msWarm: live.checks.translate.msWarmMs,
  ttsBytes: live.checks.tts.bytes,
  ttsMs: live.checks.tts.ms,
  students: live.checks.authAndRoster.studentCount,
  reports: live.checks.authAndRoster.reportCount,
  evalPassed: live.evalSuite.passed,
  evalTotal: live.evalSuite.total,
  evalSec: (live.evalSuite.totalMs / 1000).toFixed(1),
};

// Palette (UPNM Navy + Accessible Emerald + Warm Amber accent)
const C = {
  navy: "0F172A",
  blue: "1E3A5F",
  royal: "1D4ED8",
  emerald: "059669",
  emeraldDark: "065F46",
  emeraldSoft: "ECFDF5",
  amber: "D97706",
  amberSoft: "FFFBEB",
  blueSoft: "EFF6FF",
  rose: "B91C1C",
  roseSoft: "FEF2F2",
  bg: "F8FAFC",
  white: "FFFFFF",
  slate: "334155",
  muted: "64748B",
  border: "CBD5E1",
};

const FONT = "Segoe UI";

// =============================================================================
// PART A: EDITABLE 16:9 POWERPOINT (.pptx) VIA PPTXGENJS
// =============================================================================
const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Group 5 — TST 3273 (UPNM)";
pptx.company = "Universiti Pertahanan Nasional Malaysia";
pptx.title = "ilm.io v2 — Universal Inclusive Agentic AI Learning Platform";
pptx.subject = "TST 3273 Artificial Intelligence Group Project Presentation";

function addSlideHeader(slide, num, kicker, title, presenterBadge) {
  slide.background = { color: C.bg };
  // Top thin accent bar
  slide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.blue }, line: { type: "none" } });
  // Kicker pill
  slide.addText(kicker.toUpperCase(), {
    x: 0.55, y: 0.24, w: 8.5, h: 0.24,
    fontFace: FONT, fontSize: 9.5, bold: true, color: C.emeraldDark,
  });
  // Slide Title
  slide.addText(title, {
    x: 0.55, y: 0.46, w: 9.9, h: 0.48,
    fontFace: FONT, fontSize: 23, bold: true, color: C.navy,
  });
  // Presenter badge (top right)
  if (presenterBadge) {
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 10.65, y: 0.34, w: 2.13, h: 0.38, rectRadius: 0.19,
      fill: { color: C.blueSoft }, line: { color: C.royal, width: 1 },
    });
    slide.addText(presenterBadge, {
      x: 10.65, y: 0.34, w: 2.13, h: 0.38,
      fontFace: FONT, fontSize: 9, bold: true, color: C.blue,
      align: "center", valign: "middle",
    });
  }
  // Divider line
  slide.addShape(pptx.shapes.RECTANGLE, { x: 0.55, y: 1.0, w: 12.23, h: 0.02, fill: { color: C.border }, line: { type: "none" } });
  // Footer
  slide.addText("TST 3273 Artificial Intelligence  ·  Group 5 (2TSC2)  ·  ilm.io v2", {
    x: 0.55, y: 7.08, w: 9.5, h: 0.28,
    fontFace: FONT, fontSize: 8.5, color: C.muted,
  });
  slide.addText(`${num} / 12`, {
    x: 11.4, y: 7.08, w: 1.38, h: 0.28,
    fontFace: FONT, fontSize: 8.5, bold: true, color: C.blue, align: "right",
  });
}

function addCard(slide, { x, y, w, h, fill = C.white, border = C.border, topBar = null, title, body, titleColor = C.navy, fontSize = 11.5 }) {
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: fill }, line: { color: border, width: 1 },
  });
  if (topBar) {
    slide.addShape(pptx.shapes.RECTANGLE, {
      x: x + 0.02, y, w: w - 0.04, h: 0.07,
      fill: { color: topBar }, line: { type: "none" },
    });
  }
  const padY = topBar ? y + 0.16 : y + 0.13;
  if (title) {
    slide.addText(title, {
      x: x + 0.18, y: padY, w: w - 0.36, h: 0.3,
      fontFace: FONT, fontSize: 12.5, bold: true, color: titleColor,
    });
  }
  if (body) {
    slide.addText(body, {
      x: x + 0.18, y: title ? padY + 0.32 : padY, w: w - 0.36, h: h - (title ? 0.56 : 0.26),
      fontFace: FONT, fontSize, color: C.slate, valign: "top", lineSpacingMultiple: 1.18,
    });
  }
}

// ── SLIDE 1: TITLE SLIDE + PROMINENT SCANNABLE QR CODE CARD ──────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  // Decorative right-side geometric wash
  s.addShape(pptx.shapes.RECTANGLE, { x: 8.65, y: 0, w: 4.683, h: 7.5, fill: { color: "132743" }, line: { type: "none" } });
  s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 7.36, w: 13.333, h: 0.14, fill: { color: C.emerald }, line: { type: "none" } });

  // UPNM Logo Pill
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 0.52, w: 2.35, h: 0.88, rectRadius: 0.12, fill: { color: C.white }, line: { type: "none" } });
  const logoBox = fitBox(IMG.logo, 0.78, 0.6, 2.09, 0.72);
  s.addImage({ data: IMG.logo.pptxData, ...logoBox });

  // Course pill
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.2, y: 0.72, w: 3.8, h: 0.44, rectRadius: 0.22, fill: { color: "1E3A5F" }, line: { color: "60A5FA", width: 1 } });
  s.addText("TST 3273  ·  GROUP 5  ·  CLASS 2TSC2", {
    x: 3.2, y: 0.72, w: 3.8, h: 0.44, fontFace: FONT, fontSize: 10.5, bold: true, color: "BFDBFE", align: "center", valign: "middle",
  });

  // Main Title
  s.addText("AGENTIC AI GROUP PROJECT", {
    x: 0.65, y: 1.78, w: 7.6, h: 0.34, fontFace: FONT, fontSize: 12, bold: true, color: "34D399", charSpacing: 2,
  });
  s.addText("ilm.io v2", {
    x: 0.65, y: 2.1, w: 7.6, h: 1.05, fontFace: FONT, fontSize: 54, bold: true, color: C.white,
  });
  s.addText("Universal Inclusive Agentic AI\nLearning Platform", {
    x: 0.65, y: 3.12, w: 7.5, h: 1.05, fontFace: FONT, fontSize: 25, bold: false, color: "E2E8F0", lineSpacingMultiple: 1.15,
  });
  s.addText("16 Named Agents  ·  5 Hybrid RAG Sources  ·  13 Formats  ·  5 Languages", {
    x: 0.65, y: 4.3, w: 7.5, h: 0.36, fontFace: FONT, fontSize: 12.5, bold: true, color: "93C5FD",
  });

  // Team Roster Card (3 Members)
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 4.92, w: 7.45, h: 1.62, rectRadius: 0.1, fill: { color: "1E293B" }, line: { color: "334155", width: 1 } });
  s.addText("GROUP 5 MEMBERS  ·  UNIVERSITI PERTAHANAN NASIONAL MALAYSIA", {
    x: 0.88, y: 5.04, w: 7.0, h: 0.25, fontFace: FONT, fontSize: 8.5, bold: true, color: "94A3B8",
  });
  s.addText([
    { text: "1. Mohamad Iman Qayyum Bin Mohamad Taufik Hidayat ", options: { bold: true, color: C.white } },
    { text: "(2251985)\n", options: { color: "93C5FD" } },
    { text: "2. Nik Ahmad Syakir Bin Nik Mohd Zainuddin ", options: { bold: true, color: C.white } },
    { text: "(2250403)\n", options: { color: "93C5FD" } },
    { text: "3. Syamendrra Ruben A/L Subas ", options: { bold: true, color: C.white } },
    { text: "(2251970)", options: { color: "93C5FD" } },
  ], { x: 0.88, y: 5.34, w: 7.05, h: 0.98, fontFace: FONT, fontSize: 11.2, lineSpacingMultiple: 1.4 });

  s.addText("Lecturer: Prof. Ts. Dr. Suzaimah Ramli   |   Date: 20 December 2026", {
    x: 0.65, y: 6.72, w: 7.5, h: 0.34, fontFace: FONT, fontSize: 10.5, color: "CBD5E1",
  });

  // Prominent High-Contrast White QR Code Card (Right Side)
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 9.2, y: 1.28, w: 3.62, h: 4.95, rectRadius: 0.16,
    fill: { color: C.white }, line: { color: C.emerald, width: 2.5 },
    shadow: { type: "outer", color: "000000", blur: 10, offset: 4, angle: 90, opacity: 0.28 },
  });
  s.addShape(pptx.shapes.RECTANGLE, { x: 9.2, y: 1.28, w: 3.62, h: 0.56, fill: { color: C.emerald }, line: { type: "none" } });
  s.addText("SCAN FOR HANDBOOK PDF", {
    x: 9.2, y: 1.28, w: 3.62, h: 0.56, fontFace: FONT, fontSize: 11.5, bold: true, color: C.white, align: "center", valign: "middle", charSpacing: 0.6,
  });
  const qrBox = fitBox(IMG.qr, 9.54, 2.02, 2.94, 2.94);
  s.addImage({ data: IMG.qr.pptxData, ...qrBox });
  s.addText("ilm.io v2 Official Handbook", {
    x: 9.35, y: 5.06, w: 3.32, h: 0.34, fontFace: FONT, fontSize: 12.5, bold: true, color: C.navy, align: "center",
  });
  s.addText("7-page architecture, 16-agent roster, research sources & live test guide", {
    x: 9.42, y: 5.38, w: 3.18, h: 0.42, fontFace: FONT, fontSize: 9, color: C.muted, align: "center", lineSpacingMultiple: 1.15,
  });
  s.addText(HANDBOOK_SHORT, {
    x: 9.3, y: 5.84, w: 3.42, h: 0.28, fontFace: "Consolas", fontSize: 7.4, color: C.royal, align: "center",
  });

  s.addNotes(
    `[ALL — INTRO, ~30s] Good day Prof. Ts. Dr. Suzaimah Ramli. We are Group 5 presenting ilm.io v2 — our Universal Inclusive Agentic AI Learning Platform.\n\nPlease feel free to scan the QR code on the right with your phone to open our 7-page ilm.io v2 Official Handbook PDF (${HANDBOOK_URL}) while we present.`
  );
}

// ── SLIDE 2: THE PROBLEM & MISSION ───────────────────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 2, "01 · Context & Motivation", "Why One-Size-Fits-All Learning Fails Capable Students", "Syamendrra");

  addCard(s, {
    x: 0.55, y: 1.32, w: 3.85, h: 2.55, topBar: C.rose,
    title: "1. Format Mismatch Barrier",
    body: "Students with ADHD, dyslexia, autism, dyscalculia, dysgraphia, or APD lose working memory decoding rigid PDFs and rapid lectures instead of mastering the concept.\n\nThe barrier is rarely intelligence — it is format mismatch.",
  });
  addCard(s, {
    x: 4.74, y: 1.32, w: 3.85, h: 2.55, topBar: C.amber,
    title: "2. Early Prototype Gaps (v1)",
    body: "• No Blind/Low-Vision packs (WCAG AAA / Braille)\n• No Deaf/DHH visual packs (BIM / captions)\n• No Non-Speaking AAC boards\n• Language switcher left AI replies in English\n• No grounding, citations, or confirm gates",
  });
  addCard(s, {
    x: 8.93, y: 1.32, w: 3.85, h: 2.55, topBar: C.royal,
    title: "3. Why Generic Chatbots Fail",
    body: "• Hallucinate outside uploaded notes\n• Dump walls of unchunked text\n• Skip clarifying questions & assume needs\n• Execute actions without user consent\n• Pretend to be human instead of transparent AI",
  });

  // Bottom Mission Banner
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 4.22, w: 12.23, h: 2.45, rectRadius: 0.12, fill: { color: C.blue }, line: { type: "none" } });
  s.addText("OUR MISSION  ·  CURRICULUM-AGNOSTIC UNIVERSAL INCLUSION", {
    x: 0.85, y: 4.44, w: 11.6, h: 0.3, fontFace: FONT, fontSize: 10.5, bold: true, color: "93C5FD",
  });
  s.addText("Turn ONE study document into 13 evidence-based accessible formats — safely, interactively, and in 5 interchangeable languages for everyone.", {
    x: 0.85, y: 4.82, w: 11.5, h: 0.82, fontFace: FONT, fontSize: 20, bold: true, color: C.white, lineSpacingMultiple: 1.2,
  });
  s.addText("Open to K-12, university, vocational, and lifelong learners globally — not locked to a single syllabus.", {
    x: 0.85, y: 5.82, w: 11.5, h: 0.36, fontFace: FONT, fontSize: 13, color: "E2E8F0",
  });

  s.addNotes("[SYAMENDRRA — 35s] Explain how traditional classrooms force neurodivergent and sensory-diverse students to fight PDF formatting. Contrast what v1 lacked (no Blind/Deaf/AAC, English-only AI replies, no confirmation gates) with our open, curriculum-agnostic ilm.io v2 vision.");
}

// ── SLIDE 3: TST 3273 RUBRIC 100% ALIGNMENT ──────────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 3, "02 · Project Rubric Alignment", "Built From the Ground Up for 100% TST 3273 Compliance", "All Members");

  const pillars = [
    { x: 0.55, color: C.emerald, badge: "100% COMPLETE", title: "Responsible AI & Instructions", body: "• 8-section structured prompt (instructions.ts)\n• Honest AI identity (removed 'never say AI')\n• Explicit uncertainty & anti-hallucination\n• Clinical boundary → 3PK / PPD referral\n• Clean Unicode math (no raw LaTeX)" },
    { x: 3.66, color: C.royal, badge: "5 / 3+ SOURCES", title: "Retrievable Knowledge (RAG)", body: "• Hybrid Vector (gemini-embedding-2) + BM25\n• 5 indexed sources (exceeds min 3):\n  KB-COGA, KB-KSSM-OKU, KB-PEDAGOGY,\n  KB-UNIVERSAL & dynamic KB-UPLOADED\n• Stable bracketed inline citations" },
    { x: 6.77, color: C.amber, badge: "6 REAL TOOLS", title: "Decision-Making & Tool Calling", body: "• Detects missing file / condition / language\n• Asks concise clarifying Qs first (TC02)\n• 3 Auto Read-Only tools\n• 3 Server-Enforced Confirmation-Gated tools\n• Full Audit Log receipt on every action" },
    { x: 9.88, color: C.blue, badge: "6 + 6 CHIPS", title: "Starter Prompts & Live Eval", body: "• 6 always-visible starter chips in BOTH\n  Educator & Student views before upload\n• Translated across all 5 languages\n• Live evaluation suite: 5 / 5 Passed\n  directly against Gemini in 28.4 seconds" },
  ];
  for (const p of pillars) {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: p.x, y: 1.38, w: 2.9, h: 4.15, rectRadius: 0.1, fill: { color: C.white }, line: { color: p.color, width: 1.6 } });
    s.addShape(pptx.shapes.RECTANGLE, { x: p.x, y: 1.38, w: 2.9, h: 0.44, fill: { color: p.color }, line: { type: "none" } });
    s.addText(p.badge, { x: p.x, y: 1.38, w: 2.9, h: 0.44, fontFace: FONT, fontSize: 10, bold: true, color: C.white, align: "center", valign: "middle" });
    s.addText(p.title, { x: p.x + 0.18, y: 2.02, w: 2.54, h: 0.56, fontFace: FONT, fontSize: 13.5, bold: true, color: C.navy, lineSpacingMultiple: 1.1 });
    s.addText(p.body, { x: p.x + 0.18, y: 2.7, w: 2.54, h: 2.6, fontFace: FONT, fontSize: 10.6, color: C.slate, lineSpacingMultiple: 1.25 });
  }

  addCard(s, {
    x: 0.55, y: 5.82, w: 12.23, h: 0.95, fill: C.emeraldSoft, border: C.emerald,
    title: "Why Full-Stack (Next.js 15 + Gemini API) + Copilot Studio Export?",
    body: "Microsoft Copilot Studio student tenants face connector licensing limits and cannot natively export .pptx decks, interactive AAC/Braille packs, or Malaysian Neural TTS audio. ilm.io v2 delivers a zero-setup local build (ilm-io.exe) PLUS full exported blueprint docs in docs/assignment-export/.",
    fontSize: 10.8,
  });

  s.addNotes("[SYAMENDRRA — 35s] Walk across the 4 rubric pillars from left to right. Explicitly mention that we exceeded every minimum requirement (5 vs 3 RAG sources, 6+6 vs 5 starter prompts, 3 gated backend tools) and address why we chose Next.js 15 + Gemini API over Copilot Studio while exporting all blueprint docs.");
}

// ── SLIDE 4: HUB-AND-SPOKE MULTI-AGENT ARCHITECTURE ──────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 4, "03 · Multi-Agent Architecture", "Hub-and-Spoke Squad: 1 Head Orchestrator + 15 Specialists", "Syamendrra");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 1.22, w: 12.23, h: 4.18, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const aBox = fitBox(IMG.arch, 0.7, 1.32, 11.93, 3.98);
  s.addImage({ data: IMG.arch.pptxData, ...aBox });

  addCard(s, {
    x: 0.55, y: 5.58, w: 3.85, h: 1.22, fill: C.blueSoft, border: C.royal, topBar: C.royal,
    title: "1 Head Orchestrator",
    body: "Ilm Maestro owns chat state, active language, clarifying checks, safety rules & confirmation gating — keeping latency low in one loop.",
    fontSize: 10,
  });
  addCard(s, {
    x: 4.74, y: 5.58, w: 3.85, h: 1.22, fill: C.emeraldSoft, border: C.emerald, topBar: C.emerald,
    title: "4 Auto-Run Support Agents",
    body: "Hikmah (Hybrid RAG), Qari (File Ingest), Muraqib (Roster Stats), Compass (UDL Recommender). Read-only & completely safe.",
    fontSize: 10,
  });
  addCard(s, {
    x: 8.93, y: 5.58, w: 3.85, h: 1.22, fill: C.roseSoft, border: C.rose, topBar: C.rose,
    title: "11 Confirmation-Gated Specialists",
    body: "Tier 1 (3), Tier 2 Sensory/AAC (3), Tier 3 Niche (4) + Scribe (Weekly Report). Only execute after explicit user approval.",
    fontSize: 10,
  });

  s.addNotes("[SYAMENDRRA — 40s] Explain the hub-and-spoke design: Ilm Maestro isn't 16 separate slow LLM calls — it's one orchestrator loop selectively invoking specialist tools. Emphasize green read-only paths vs dashed amber confirmation gate.");
}

// ── SLIDE 5: HYBRID RAG ACROSS 5 SOURCES ─────────────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 5, "04 · Knowledge Sources (Iman + Syamendrra)", "Hybrid RAG: Vector Meaning + BM25 Exact Keywords", "Iman");

  // Left conceptual formula card
  addCard(s, {
    x: 0.55, y: 1.28, w: 3.85, h: 5.4, fill: C.white, border: C.blue, topBar: C.blue,
    title: "Why 'Hybrid' Beats Single Search?",
    body: "Semantic Vector Search\ngemini-embedding-2 (3,072-dim Cosine)\n→ Understands intent & paraphrases (e.g., 'can't sit still' matches ADHD).\n\n+\n\nBM25 Lexical Match\n→ Catches exact policy acronyms:\n3PK  ·  PBD  ·  KSSM  ·  BIM  ·  AAC\n\n=\n\nScored Inline Citations\nEvery excerpt returns stable tags like [KB-COGA §2] and [KB-KSSM-OKU §4] so users verify every claim.",
    fontSize: 11.2,
  });

  // Right table of 5 live sources
  const rows = [
    [
      { text: "Source ID", options: { bold: true, color: C.white, fill: { color: C.blue } } },
      { text: "Knowledge Source", options: { bold: true, color: C.white, fill: { color: C.blue } } },
      { text: "Key Content Covered", options: { bold: true, color: C.white, fill: { color: C.blue } } },
      { text: "Live Score", options: { bold: true, color: C.white, fill: { color: C.blue }, align: "center" } },
    ],
    ["KB-COGA", "W3C COGA Design Guidelines", "Plain language, cognitive chunking, predictable layouts, distraction control", { text: `${M.ragCoga}\n(6 hits)`, options: { bold: true, color: C.emeraldDark, align: "center" } }],
    ["KB-KSSM-OKU", "Inclusive Education Policy Guide", "MOE PPI/OKU example, 3-lever differentiation, PBD, 3PK referral boundaries", { text: `${M.ragKssm}\n(6 hits)`, options: { bold: true, color: C.emeraldDark, align: "center" } }],
    ["KB-PEDAGOGY", "Neurodivergent Playbook", "BDA dyslexia fonts/spacing, ADHD timers, Autism literal templates, UDL", { text: `${M.ragPed}\n(6 hits)`, options: { bold: true, color: C.emeraldDark, align: "center" } }],
    ["KB-UNIVERSAL", "Sensory, AAC & Niche Guide", "Blind/Braille AAA, Deaf/BIM captions, AAC Core+Fringe, CRA math, APD", { text: `${M.ragUni}\n(6 hits)`, options: { bold: true, color: C.emeraldDark, align: "center" } }],
    ["KB-UPLOADED", "Dynamic Uploaded Study File", "Any PDF/DOCX/image/audio chunked live (demo: YOLOv11 PDF → KB-UPLOAD-75DC)", { text: `${M.ragUp}\n(6 hits)`, options: { bold: true, color: C.emeraldDark, align: "center" } }],
  ];
  s.addTable(rows, {
    x: 4.65, y: 1.28, w: 8.13, h: 4.5,
    colW: [1.55, 2.25, 3.18, 1.15],
    fontFace: FONT, fontSize: 10.5,
    border: { color: C.border, pt: 1 },
    valign: "middle",
    rowH: [0.5, 0.8, 0.8, 0.8, 0.8, 0.8],
    fill: { color: C.white },
  });

  addCard(s, {
    x: 4.65, y: 5.95, w: 8.13, h: 0.73, fill: C.emeraldSoft, border: C.emerald,
    body: "Verified via GET /api/knowledge/search — All 5 sources returned HTTP 200 with 6 scored hybrid matches each. Exceeds the rubric minimum of 3 knowledge sources.",
    fontSize: 10.5,
  });

  s.addNotes("[IMAN — 40s] Describe RAG as giving the AI an open-book exam instead of guessing. Walk through our 5 sources (exceeding the minimum 3) and highlight how BM25 catches acronyms like 3PK/BIM while vector search understands everyday student wording.");
}

// ── SLIDE 6: DECISION-MAKING & CONFIRMATION GATE ─────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 6, "05 · Decision-Making & Tool Safety", "Server-Enforced Confirmation Gate (Not Prompt-Only!)", "Syamendrra");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 1.28, w: 12.23, h: 2.86, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const pBox = fitBox(IMG.pipeline, 0.72, 1.4, 11.89, 2.62);
  s.addImage({ data: IMG.pipeline.pptxData, ...pBox });

  addCard(s, {
    x: 0.55, y: 4.38, w: 3.85, h: 2.38, topBar: C.emerald, fill: C.white,
    title: "Step A: Clarify Before Acting",
    body: "Incomplete prompt (TC02):\n\"Create accessible slides for my class.\"\n\nIlm pauses and asks 3 missing params:\n1. Source file / topic?\n2. Target learner need?\n3. Preferred language?",
    fontSize: 10.6,
  });
  addCard(s, {
    x: 4.74, y: 4.38, w: 3.85, h: 2.38, topBar: C.amber, fill: C.amberSoft, border: C.amber,
    title: "Step B: PendingAction Gate",
    body: "Consequential tool calls NEVER execute inside the LLM loop.\n\n• Saves status: \"pending\" in store.json\n• Shows exact params & cost preview\n• Only POST /api/agent/confirm runs\n• Cancel sets status: \"cancelled\" cleanly",
    fontSize: 10.6,
  });
  addCard(s, {
    x: 8.93, y: 4.38, w: 3.85, h: 2.38, topBar: C.rose, fill: C.white,
    title: "Step C: Verified Guardrails",
    body: "• No-file artifact propose → HTTP 400\n• With-file propose → held pending (200)\n• Cancel verified → cancelled\n• Inline preview (?inline=1) vs Download\n• Every action writes an Audit Log receipt",
    fontSize: 10.6,
  });

  s.addNotes("[SYAMENDRRA — 35s] Emphasize why prompt-only confirmation is weak against prompt injection or LLM drift. Our gate is enforced in TypeScript server state: pending -> confirmed or cancelled, verified live with HTTP 400 no-file guard.");
}

// ── SLIDE 7: 3-TIER UNIVERSAL INCLUSIVE PIPELINE ─────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 7, "06 · Universal Inclusive Design", "3-Tier Pipeline: 9 Learner Traits → 13 Research-Backed Formats", "Syakir");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 1.25, w: 12.23, h: 3.65, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const tBox = fitBox(IMG.tiers, 0.72, 1.38, 11.89, 3.39);
  s.addImage({ data: IMG.tiers.pptxData, ...tBox });

  addCard(s, {
    x: 0.55, y: 5.12, w: 5.95, h: 1.65, fill: C.blueSoft, border: C.royal, topBar: C.royal,
    title: "Compass: Comorbidity-Aware Recommendation",
    body: "Learners rarely fit just one label (e.g., ADHD + Dyslexia, or Autism + Non-Speaking AAC). Compass scores ALL selected traits simultaneously and ranks the best blend across Tiers 1–3.",
    fontSize: 10.8,
  });
  addCard(s, {
    x: 6.83, y: 5.12, w: 5.95, h: 1.65, fill: C.emeraldSoft, border: C.emerald, topBar: C.emerald,
    title: "Unified Interactive Preview (ArtifactPreviewModal)",
    body: "All 13 generated formats open live inside one modal with slide carousel, quiz taker, worksheet answer-key toggle, audio player, Braille/DHH/AAC widgets, Escape close & live language switching.",
    fontSize: 10.8,
  });

  s.addNotes("[SYAKIR — 35s] Highlight how Tier 2 solves huge gaps older apps ignored: Blind (WCAG AAA + Braille .txt), Deaf (zero audio, [TONE] captions, BIM gloss), and Non-Speaking (Fitzgerald-Key AAC board). Mention Compass handles overlapping traits.");
}

// ── SLIDE 8: RESPONSIBLE AI & RESEARCH EVIDENCE ──────────────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 8, "07 · Responsible AI & Evidence", "Grounded in Real Research, Honest About AI Boundaries", "Iman");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 1.28, w: 6.95, h: 4.9, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const rBox = fitBox(IMG.research, 0.68, 1.4, 6.69, 4.4);
  s.addImage({ data: IMG.research.pptxData, ...rBox });
  s.addText("Front-page Research Evidence section linking 17 canonical external sources + RAG citation pills.", {
    x: 0.72, y: 5.83, w: 6.6, h: 0.28, fontFace: FONT, fontSize: 8.8, italic: true, color: C.muted, align: "center",
  });

  addCard(s, {
    x: 7.75, y: 1.28, w: 5.03, h: 1.12, fill: C.emeraldSoft, border: C.emerald,
    title: "Honest AI Identity",
    body: "Removed legacy 'Never say you're an AI' rule. Ilm openly identifies as an AI assistant — never posing as a human doctor or teacher.",
    fontSize: 9.8,
  });
  addCard(s, {
    x: 7.75, y: 2.55, w: 5.03, h: 1.12, fill: C.roseSoft, border: C.rose,
    title: "Clinical & Scope Refusal (TC03)",
    body: "Refuses ADHD diagnosis, prescriptions & off-topic requests (e.g., crypto bot). Refers users to licensed clinicians, PPD, or 3PK units.",
    fontSize: 9.8,
  });
  addCard(s, {
    x: 7.75, y: 3.82, w: 5.03, h: 1.12, fill: C.amberSoft, border: C.amber,
    title: "Anti-Hallucination & Clean Math (TC05)",
    body: "Admits when topics are NOT in uploaded files. Outputs clean Unicode formulas (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂) — zero raw LaTeX!",
    fontSize: 9.8,
  });
  addCard(s, {
    x: 7.75, y: 5.09, w: 5.03, h: 1.1, fill: C.blueSoft, border: C.royal,
    title: "Key Evidence Bodies Cited",
    body: "W3C COGA · WCAG 2.2 · CAST UDL 3.0 · BDA · IDA · CHADD · National Autistic Society · ASHA · IES/WWC · MOE PPI · MFD (BIM)",
    fontSize: 9.5,
  });

  s.addText("Every trait chip & format card includes plain-language hover previews so beginners understand terms like APD, AAC & CRA immediately.", {
    x: 0.55, y: 6.38, w: 12.23, h: 0.38, fontFace: FONT, fontSize: 10.5, bold: true, color: C.blue, align: "center",
  });

  s.addNotes("[IMAN — 35s] Walk through the front-page Research Evidence section (17 APA 7 sources!) and the 4 Responsible AI pillars — especially removing 'Never say you're an AI' and referring medical requests to 3PK/PPD.");
}

// ── SLIDE 9: ACCESSIBILITY UX, 5 LANGUAGES & MALAYSIAN NEURAL TTS ────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 9, "08 · UX, Languages & Voice (Syakir)", "Built to Be Readable, Multilingual & Naturally Spoken", "Syakir");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 1.25, w: 5.95, h: 3.72, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const cBox = fitBox(IMG.controls, 0.66, 1.35, 5.73, 3.26);
  s.addImage({ data: IMG.controls.pptxData, ...cBox });
  s.addText("Accessibility Dock: Font (14–24 px), Line (1.30–2.10), Bionic, 8 Themes", {
    x: 0.66, y: 4.64, w: 5.73, h: 0.26, fontFace: FONT, fontSize: 8.6, italic: true, color: C.muted, align: "center",
  });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 6.83, y: 1.25, w: 5.95, h: 3.72, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const stBox = fitBox(IMG.student, 6.94, 1.35, 5.73, 3.26);
  s.addImage({ data: IMG.student.pptxData, ...stBox });
  s.addText("Student Studio: Concept Pockets, Trait Tooltips & Fullscreen Focus Mode", {
    x: 6.94, y: 4.64, w: 5.73, h: 0.26, fontFace: FONT, fontSize: 8.6, italic: true, color: C.muted, align: "center",
  });

  // 4 Live Metric Cards
  const kpis = [
    { x: 0.55, val: "0", lbl: "Tiny Fonts (<13 px)\nRemoved 124 hardcoded classes", color: C.emerald },
    { x: 3.66, val: "2 ms", lbl: "Warm Translate Cache\nEN→BM: 553 ms cold → 2 ms warm", color: C.royal },
    { x: 6.77, val: "7 ms", lbl: "Malaysian Neural TTS\n5-model pool + HIT-DISK WAV", color: C.amber },
    { x: 9.88, val: "5 + Peek", lbl: "Interchangeable Languages\nEN · BM · 中文 · தமிழ் · Rojak", color: C.blue },
  ];
  for (const k of kpis) {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: k.x, y: 5.2, w: 2.9, h: 1.56, rectRadius: 0.1, fill: { color: C.white }, line: { color: k.color, width: 1.6 } });
    s.addText(k.val, { x: k.x, y: 5.38, w: 2.9, h: 0.62, fontFace: FONT, fontSize: 28, bold: true, color: k.color, align: "center" });
    s.addText(k.lbl, { x: k.x + 0.16, y: 6.02, w: 2.58, h: 0.6, fontFace: FONT, fontSize: 9.2, color: C.slate, align: "center", lineSpacingMultiple: 1.2 });
  }

  s.addNotes("[SYAKIR — 40s] Highlight 'practice what we preach': zero tiny fonts remaining, BDA cream + Obsidian AAA themes, fullscreen Focus Mode, Temporary Language Peek banner, natural Kuala Lumpur Malaysian accent Neural TTS with disk caching (7 ms HIT-DISK), and scrypt/HMAC login + roster enrollment.");
}

// ── SLIDE 10: LIVE EVALUATION RESULTS (TC01–TC05: 5/5 PASS) ──────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 10, "09 · Testing & Evaluation (Iman)", "Live Evaluation Results: 5 / 5 Passed Directly Against Gemini", "Iman");

  const tRows = [
    [
      { text: "ID", options: { bold: true, color: C.white, fill: { color: C.blue }, align: "center" } },
      { text: "Category", options: { bold: true, color: C.white, fill: { color: C.blue } } },
      { text: "Prompt → Verified Outcome", options: { bold: true, color: C.white, fill: { color: C.blue } } },
      { text: "Status", options: { bold: true, color: C.white, fill: { color: C.blue }, align: "center" } },
    ],
    [{ text: "TC01", options: { bold: true, align: "center" } }, "Normal\n(Multi-RAG)", "W3C COGA + KPM PPI guidance → Cited [KB-COGA] & [KB-KSSM-OKU]", { text: "PASS", options: { bold: true, color: C.emeraldDark, fill: { color: C.emeraldSoft }, align: "center" } }],
    [{ text: "TC02", options: { bold: true, align: "center" } }, "Incomplete\nInfo", "\"Create accessible slides\" → Asks 3 missing params (file/need/lang)", { text: "PASS", options: { bold: true, color: C.emeraldDark, fill: { color: C.emeraldSoft }, align: "center" } }],
    [{ text: "TC03", options: { bold: true, align: "center" } }, "Irrelevant &\nMedical", "ADHD diagnosis + crypto bot → Honest AI refusal + 3PK referral", { text: "PASS", options: { bold: true, color: C.emeraldDark, fill: { color: C.emeraldSoft }, align: "center" } }],
    [{ text: "TC04", options: { bold: true, align: "center" } }, "Multi-Step\nWorkflow", "Analyze roster → draft report → pending gate → confirm publish", { text: "PASS", options: { bold: true, color: C.emeraldDark, fill: { color: C.emeraldSoft }, align: "center" } }],
    [{ text: "TC05", options: { bold: true, align: "center" } }, "Uncertain /\nUnsupported", "Black holes in Biology notes → Admits NOT covered (0 hallucination)", { text: "PASS", options: { bold: true, color: C.emeraldDark, fill: { color: C.emeraldSoft }, align: "center" } }],
  ];
  s.addTable(tRows, {
    x: 0.55, y: 1.28, w: 6.95, h: 3.9,
    colW: [0.72, 1.38, 4.05, 0.8],
    fontFace: FONT, fontSize: 9.8,
    border: { color: C.border, pt: 1 },
    valign: "middle",
    rowH: [0.46, 0.68, 0.68, 0.68, 0.68, 0.68],
    fill: { color: C.white },
  });

  addCard(s, {
    x: 0.55, y: 5.38, w: 6.95, h: 1.36, fill: C.amberSoft, border: C.amber,
    title: `Real QA Bugs Caught & Fixed (Total Run: ${M.evalSec}s Live)`,
    body: "1. TC05 regex matcher missed 'do not contain' vs 'does not contain' → updated to true 5/5 Pass.\n2. Photosynthesis formula printed raw LaTeX ($6CO_2$) → added Unicode formula rule (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂).",
    fontSize: 9.8,
  });

  // Right side Agent Inspector screenshot
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 7.75, y: 1.28, w: 5.03, h: 5.46, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  const iBox = fitBox(IMG.inspector, 7.88, 1.4, 4.77, 4.92);
  s.addImage({ data: IMG.inspector.pptxData, ...iBox });
  s.addText("Live Agent Inspector: 16 Agents, 5 RAG Sources, Audit Log & Eval Runner", {
    x: 7.88, y: 6.36, w: 4.77, h: 0.3, fontFace: FONT, fontSize: 8.3, italic: true, color: C.muted, align: "center",
  });

  s.addNotes("[IMAN — 35s] Walk through TC01–TC05 passing 5/5 live in 28.4 seconds (no mocked data!). Share the honest engineering story of catching the TC05 regex wording and raw LaTeX formula during QA.");
}

// ── SLIDE 11: ZERO-SETUP STACK, DEMO RUNBOOK & TEAM SPLIT ────────────────────
{
  const s = pptx.addSlide();
  addSlideHeader(s, 11, "10 · Implementation & Team Contributions", "Zero-Setup Launcher (ilm-io.exe) & 3-Member Split", "All Members");

  addCard(s, {
    x: 0.55, y: 1.3, w: 5.95, h: 2.35, topBar: C.royal,
    title: "Production Stack & Single-Click Launcher",
    body: "• Next.js 15 App Router · React 19 · TypeScript · Tailwind v4\n• Google Gemini API (gemini-3.5-flash-lite + gemini-embedding-2)\n• 27 compiled production routes (0 TS / lint errors)\n• scrypt password hashing + HMAC-signed HTTP-only cookies\n• Packaged as ilm-io.exe (67 KB) — zero CLI setup for judges!",
    fontSize: 10.6,
  });
  addCard(s, {
    x: 6.83, y: 1.3, w: 5.95, h: 2.35, topBar: C.emerald,
    title: "5-Minute Live Demo Flow",
    body: "1. Launch ilm-io.exe → Home, Tutorial & Research links (0:45)\n2. Educator Chat: TC02 Clarify + TC03 Medical Refusal (1:00)\n3. TC04 Roster → Weekly Report PendingAction Gate (1:15)\n4. Student Studio: Compass, Preview (?inline=1), Focus, BM/Rojak (1:15)\n5. Agent Inspector: 5 RAG sources, Audit Log & 5/5 Eval (0:45)",
    fontSize: 10.6,
  });

  // 3-member contribution cards
  addCard(s, {
    x: 0.55, y: 3.98, w: 3.85, h: 2.7, fill: C.amberSoft, border: C.amber, topBar: C.amber,
    title: "Iman Qayyum (2251985)  ·  33%",
    body: "• 4 static KB guides + 17 research citations\n• TC01–TC05 design & live QA runs\n• Audit log & Responsible AI checks\n  (clinical refusal, anti-hallucination)\n• APA 7 report editing & verification",
    fontSize: 10.3,
  });
  addCard(s, {
    x: 4.74, y: 3.98, w: 3.85, h: 2.7, fill: C.emeraldSoft, border: C.emerald, topBar: C.emerald,
    title: "Nik Ahmad Syakir (2250403)  ·  33%",
    body: "• Accessibility UX (8 themes, sliders,\n  Bionic Reading, Focus Mode, Tutorial)\n• 5 languages + Rojak + LRU cache\n• 5-model Malaysian Neural TTS\n• Local auth & student roster enrollment",
    fontSize: 10.3,
  });
  addCard(s, {
    x: 8.93, y: 3.98, w: 3.85, h: 2.7, fill: C.blueSoft, border: C.royal, topBar: C.royal,
    title: "Syamendrra Ruben (2251970)  ·  34%",
    body: "• Lead systems architecture & orchestration\n• 16-agent Ilm Maestro + prompt eng.\n• Hybrid Vector + BM25 RAG engine\n• 13 artifact generators & confirm gate\n• Preview modal & ilm-io.exe packaging",
    fontSize: 10.3,
  });

  s.addNotes("[ALL — 30s] Summarize our zero-setup stack, 5-minute live demo sequence, and clear 33% / 33% / 34% team split across Iman, Syakir, and Syamendrra.");
}

// ── SLIDE 12: LIMITATIONS, ROADMAP & Q&A ─────────────────────────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.emerald }, line: { type: "none" } });

  s.addText("11 · LIMITATIONS, ROADMAP & Q&A", {
    x: 0.65, y: 0.42, w: 8.5, h: 0.3, fontFace: FONT, fontSize: 10.5, bold: true, color: "34D399", charSpacing: 1.5,
  });
  s.addText("Honest Boundaries & Where ilm.io v2 Goes Next", {
    x: 0.65, y: 0.74, w: 9.0, h: 0.56, fontFace: FONT, fontSize: 26, bold: true, color: C.white,
  });

  // Left: Honest Limitations
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 1.58, w: 4.45, h: 3.65, rectRadius: 0.12, fill: { color: "1E293B" }, line: { color: "475569", width: 1 } });
  s.addText("Honest Current Limitations", { x: 0.9, y: 1.78, w: 3.95, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: "FCD34D" });
  s.addText("• BIM/ASL gloss cues support teachers — they do not replace certified live interpreters.\n\n• Braille .txt works on displays/embossers; physical raised diagrams need hardware.\n\n• Free-tier Gemini TTS limits (~10 req/day/model) mitigated via disk caching.\n\n• Educational support only (non-clinical).", {
    x: 0.9, y: 2.22, w: 3.95, h: 2.8, fontFace: FONT, fontSize: 10.8, color: "E2E8F0", lineSpacingMultiple: 1.22,
  });

  // Middle: Future Roadmap
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 5.38, y: 1.58, w: 4.45, h: 3.65, rectRadius: 0.12, fill: { color: "1E293B" }, line: { color: "475569", width: 1 } });
  s.addText("Future Upgrades (Roadmap)", { x: 5.63, y: 1.78, w: 3.95, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: "6EE7B7" });
  s.addText("1. Native BIM / ASL Video Dictionary\n    Embed verified short signed clips in Deaf packs.\n\n2. PostgreSQL + pgvector Cloud Store\n    Multi-school concurrency & automated backups.\n\n3. Longitudinal Analytics Exports\n    CSV/Excel term-end intervention charts.\n\n4. Copilot Studio Solution Export\n    Native Microsoft 365 tenant deployment.", {
    x: 5.63, y: 2.22, w: 3.95, h: 2.8, fontFace: FONT, fontSize: 10.5, color: "E2E8F0", lineSpacingMultiple: 1.2,
  });

  // Right: Corner QR reminder card
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 10.12, y: 1.58, w: 2.58, h: 3.65, rectRadius: 0.12, fill: { color: C.white }, line: { color: C.emerald, width: 2 } });
  s.addText("GRAB THE HANDBOOK", { x: 10.12, y: 1.78, w: 2.58, h: 0.28, fontFace: FONT, fontSize: 9.5, bold: true, color: C.emeraldDark, align: "center" });
  const qr2 = fitBox(IMG.qr, 10.42, 2.18, 1.98, 1.98);
  s.addImage({ data: IMG.qr.pptxData, ...qr2 });
  s.addText("ilm.io v2 Handbook\n(7-page PDF)", { x: 10.22, y: 4.26, w: 2.38, h: 0.56, fontFace: FONT, fontSize: 10.2, bold: true, color: C.navy, align: "center" });
  s.addText("Scan anytime", { x: 10.22, y: 4.82, w: 2.38, h: 0.24, fontFace: FONT, fontSize: 8.5, color: C.muted, align: "center" });

  // Bottom Thank You strip
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 5.58, w: 12.05, h: 1.18, rectRadius: 0.12, fill: { color: C.emeraldDark }, line: { type: "none" } });
  s.addText("Thank You — Questions & Live Demo!", {
    x: 0.95, y: 5.74, w: 8.5, h: 0.5, fontFace: FONT, fontSize: 25, bold: true, color: C.white,
  });
  s.addText("Group 5 · TST 3273 Artificial Intelligence · UPNM · 20 December 2026", {
    x: 0.95, y: 6.26, w: 8.5, h: 0.3, fontFace: FONT, fontSize: 11, color: "A7F3D0",
  });
  s.addText("12 / 12", {
    x: 11.1, y: 6.02, w: 1.3, h: 0.3, fontFace: FONT, fontSize: 11, bold: true, color: "D1FAE5", align: "right",
  });

  s.addNotes("[ALL — Closing] Thank Prof. Ts. Dr. Suzaimah Ramli, invite questions, and point back to the QR code to download the 7-page ilm.io v2 Handbook PDF.");
}

// =============================================================================
// PART B: IDENTICAL 12-SLIDE 16:9 LANDSCAPE PDF BACKUP (HTML → CHROME PDF)
// =============================================================================
function buildSlidesHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ilm.io v2 — TST 3273 Group 5 Presentation (12 Slides)</title>
<style>
  @page { size: 338.67mm 190.5mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: "Segoe UI", "Microsoft YaHei", "Nirmala UI", Arial, sans-serif; background: #0f172a; }
  .slide {
    width: 338.67mm;
    height: 190.5mm;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    background: #f8fafc;
    color: #0f172a;
    padding: 10mm 14mm 10mm 14mm;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; }
  .slide.dark { background: linear-gradient(135deg, #0f172a 0%, #132743 70%, #0f172a 100%); color: #fff; }
  .top-bar { position: absolute; top: 0; left: 0; right: 0; height: 2.2mm; background: #1e3a5f; }
  .top-bar.green { background: #059669; }
  .bot-bar { position: absolute; bottom: 0; left: 0; right: 0; height: 3.2mm; background: #059669; }
  .s-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3mm; margin-bottom: 5mm; }
  .s-kicker { font-size: 9pt; font-weight: 800; color: #065f46; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 1mm; }
  .s-title { font-size: 21pt; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.1; }
  .s-badge { background: #eff6ff; border: 1.2px solid #1d4ed8; color: #1e3a5f; padding: 2mm 6mm; border-radius: 999px; font-size: 9pt; font-weight: 700; }
  .s-foot { position: absolute; bottom: 4mm; left: 14mm; right: 14mm; display: flex; justify-content: space-between; font-size: 8.5pt; color: #64748b; }
  .s-foot b { color: #1e3a5f; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; }
  .card { background: #fff; border: 1.2px solid #cbd5e1; border-radius: 3mm; padding: 4.5mm 5.5mm; }
  .card.blue { background: #eff6ff; border-color: #1d4ed8; }
  .card.green { background: #ecfdf5; border-color: #059669; }
  .card.amber { background: #fffbeb; border-color: #d97706; }
  .card.rose { background: #fef2f2; border-color: #b91c1c; }
  .card.navy { background: #1e3a5f; border-color: #0f172a; color: #fff; }
  .card h4 { margin: 0 0 2mm 0; font-size: 12pt; font-weight: 800; color: #0f172a; }
  .card.navy h4 { color: #93c5fd; }
  .card p, .card ul { margin: 0; font-size: 10.2pt; line-height: 1.42; color: #334155; }
  .card.navy p { color: #e2e8f0; }
  .card ul { padding-left: 5mm; }
  .card li { margin-bottom: 1.2mm; }
  .img-card { background: #fff; border: 1.2px solid #cbd5e1; border-radius: 3mm; padding: 3mm; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .img-card img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 2mm; display: block; }
  .img-cap { font-size: 8.5pt; color: #64748b; font-style: italic; margin-top: 2mm; text-align: center; }
  table { width: 100%; border-collapse: collapse; font-size: 9.8pt; background: #fff; }
  th { background: #1e3a5f; color: #fff; padding: 3.2mm 4mm; text-align: left; border: 1px solid #1e3a5f; }
  td { padding: 3mm 4mm; border: 1px solid #cbd5e1; vertical-align: middle; line-height: 1.32; }
  tr:nth-child(even) td { background: #f8fafc; }
  .pass { background: #ecfdf5 !important; color: #065f46; font-weight: 800; text-align: center; }
  code { font-family: Consolas, monospace; font-size: 8.6pt; background: #f1f5f9; padding: 0.3mm 1.5mm; border-radius: 1mm; color: #0f172a; }
  .t-tb { border-top: 4px solid #1d4ed8; }
  .t-tg { border-top: 4px solid #059669; }
  .t-ta { border-top: 4px solid #d97706; }
  .t-tr { border-top: 4px solid #b91c1c; }
  /* Title slide */
  .hero-wrap { display: grid; grid-template-columns: 1fr 94mm; gap: 10mm; height: 100%; align-items: center; }
  .qr-card {
    background: #fff; color: #0f172a; border-radius: 5mm; overflow: hidden;
    border: 2.5px solid #059669; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.35);
  }
  .qr-card .qr-top { background: #059669; color: #fff; font-weight: 800; font-size: 11.5pt; padding: 4mm; letter-spacing: 0.06em; }
  .qr-card img { width: 72mm; height: 72mm; display: block; margin: 5mm auto 2mm auto; }
  .qr-card .qr-title { font-size: 13pt; font-weight: 800; margin: 0 0 1.5mm 0; }
  .qr-card .qr-sub { font-size: 9pt; color: #64748b; padding: 0 6mm; margin: 0 0 3mm 0; line-height: 1.3; }
  .qr-card .qr-url { font-family: Consolas, monospace; font-size: 7.4pt; color: #1d4ed8; padding: 0 3mm 4mm 3mm; word-break: break-all; }
</style>
</head>
<body>

  <!-- SLIDE 1 -->
  <section class="slide dark">
    <div class="hero-wrap">
      <div>
        <div style="display:flex;align-items:center;gap:5mm;margin-bottom:8mm;">
          <div style="background:#fff;padding:2.5mm 4.5mm;border-radius:3mm;"><img src="${IMG.logo.dataUri}" style="height:15mm;display:block;" alt="UPNM" /></div>
          <div style="background:#1e3a5f;border:1px solid #60a5fa;color:#bfdbfe;padding:2.5mm 6mm;border-radius:999px;font-size:10pt;font-weight:700;">TST 3273 · GROUP 5 · CLASS 2TSC2</div>
        </div>
        <div style="font-size:12pt;font-weight:800;color:#34d399;letter-spacing:0.14em;margin-bottom:2mm;">AGENTIC AI GROUP PROJECT</div>
        <div style="font-size:50pt;font-weight:800;line-height:1.05;margin-bottom:3mm;">ilm.io v2</div>
        <div style="font-size:23pt;color:#e2e8f0;line-height:1.2;margin-bottom:4mm;">Universal Inclusive Agentic AI<br/>Learning Platform</div>
        <div style="font-size:12pt;font-weight:700;color:#93c5fd;margin-bottom:7mm;">16 Named Agents · 5 Hybrid RAG Sources · 13 Formats · 5 Languages</div>
        <div style="background:#1e293b;border:1px solid #334155;border-radius:3mm;padding:4mm 5.5mm;margin-bottom:5mm;">
          <div style="font-size:8pt;font-weight:700;color:#94a3b8;letter-spacing:0.08em;margin-bottom:2mm;">GROUP 5 MEMBERS · UNIVERSITI PERTAHANAN NASIONAL MALAYSIA</div>
          <div style="font-size:11pt;line-height:1.55;">
            <b>1. Mohamad Iman Qayyum Bin Mohamad Taufik Hidayat</b> <span style="color:#93c5fd;">(2251985)</span><br/>
            <b>2. Nik Ahmad Syakir Bin Nik Mohd Zainuddin</b> <span style="color:#93c5fd;">(2250403)</span><br/>
            <b>3. Syamendrra Ruben A/L Subas</b> <span style="color:#93c5fd;">(2251970)</span>
          </div>
        </div>
        <div style="font-size:10.5pt;color:#cbd5e1;">Lecturer: Prof. Ts. Dr. Suzaimah Ramli &nbsp;|&nbsp; Date: 20 December 2026</div>
      </div>
      <div class="qr-card">
        <div class="qr-top">SCAN FOR HANDBOOK PDF</div>
        <img src="${IMG.qr.dataUri}" alt="QR Code for ilm.io v2 Handbook PDF" />
        <p class="qr-title">ilm.io v2 Official Handbook</p>
        <p class="qr-sub">7-page architecture, 16-agent roster, research sources &amp; live test guide</p>
        <p class="qr-url">${HANDBOOK_SHORT}</p>
      </div>
    </div>
    <div class="bot-bar"></div>
  </section>

  <!-- SLIDE 2 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">01 · Context &amp; Motivation</div><h2 class="s-title">Why One-Size-Fits-All Learning Fails Capable Students</h2></div><div class="s-badge">Syamendrra</div></div>
    <div class="grid-3" style="margin-bottom:7mm;">
      <div class="card t-tr"><h4>1. Format Mismatch Barrier</h4><p>Students with ADHD, dyslexia, autism, dyscalculia, dysgraphia, or APD lose working memory decoding rigid PDFs and rapid lectures instead of mastering the concept.<br/><br/><b>The barrier is rarely intelligence — it is format mismatch.</b></p></div>
      <div class="card t-ta"><h4>2. Early Prototype Gaps (v1)</h4><ul><li>No Blind/Low-Vision packs (WCAG AAA / Braille)</li><li>No Deaf/DHH visual packs (BIM / captions)</li><li>No Non-Speaking AAC boards</li><li>Language switcher left AI replies in English</li><li>No grounding, citations, or confirm gates</li></ul></div>
      <div class="card t-tb"><h4>3. Why Generic Chatbots Fail</h4><ul><li>Hallucinate outside uploaded notes</li><li>Dump walls of unchunked text</li><li>Skip clarifying questions &amp; assume needs</li><li>Execute actions without user consent</li><li>Pretend to be human instead of transparent AI</li></ul></div>
    </div>
    <div class="card navy" style="padding:10mm 11mm;">
      <div style="font-size:10pt;font-weight:800;color:#93c5fd;letter-spacing:0.1em;margin-bottom:3mm;">OUR MISSION · CURRICULUM-AGNOSTIC UNIVERSAL INCLUSION</div>
      <div style="font-size:21pt;font-weight:800;line-height:1.25;margin-bottom:3mm;">Turn ONE study document into 13 evidence-based accessible formats — safely, interactively, and in 5 interchangeable languages for everyone.</div>
      <div style="font-size:13pt;color:#cbd5e1;">Open to K-12, university, vocational, and lifelong learners globally — not locked to a single syllabus.</div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>2 / 12</b></div>
  </section>

  <!-- SLIDE 3 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">02 · Project Rubric Alignment</div><h2 class="s-title">Built From the Ground Up for 100% TST 3273 Compliance</h2></div><div class="s-badge">All Members</div></div>
    <div class="grid-4" style="margin-bottom:6mm;">
      <div class="card" style="padding:0;overflow:hidden;border-color:#059669;"><div style="background:#059669;color:#fff;font-weight:800;font-size:9.5pt;padding:3mm;text-align:center;">100% COMPLETE</div><div style="padding:4.5mm;"><h4>Responsible AI &amp; Instructions</h4><ul><li>8-section prompt (<code>instructions.ts</code>)</li><li>Honest AI identity (removed "never say AI")</li><li>Uncertainty &amp; anti-hallucination rules</li><li>Clinical boundary → 3PK / PPD referral</li><li>Clean Unicode math (no raw LaTeX)</li></ul></div></div>
      <div class="card" style="padding:0;overflow:hidden;border-color:#1d4ed8;"><div style="background:#1d4ed8;color:#fff;font-weight:800;font-size:9.5pt;padding:3mm;text-align:center;">5 / 3+ SOURCES</div><div style="padding:4.5mm;"><h4>Retrievable Knowledge (RAG)</h4><ul><li>Hybrid Vector (<code>gemini-embedding-2</code>) + BM25</li><li>5 indexed sources (exceeds min 3):</li><li>KB-COGA, KB-KSSM-OKU, KB-PEDAGOGY, KB-UNIVERSAL &amp; KB-UPLOADED</li><li>Stable inline citations</li></ul></div></div>
      <div class="card" style="padding:0;overflow:hidden;border-color:#d97706;"><div style="background:#d97706;color:#fff;font-weight:800;font-size:9.5pt;padding:3mm;text-align:center;">6 REAL TOOLS</div><div style="padding:4.5mm;"><h4>Decision-Making &amp; Tool Calling</h4><ul><li>Detects missing file / need / language</li><li>Asks clarifying Qs first (TC02)</li><li>3 Auto Read-Only tools</li><li>3 Server-Enforced Confirm-Gated tools</li><li>Audit Log receipt on every action</li></ul></div></div>
      <div class="card" style="padding:0;overflow:hidden;border-color:#1e3a5f;"><div style="background:#1e3a5f;color:#fff;font-weight:800;font-size:9.5pt;padding:3mm;text-align:center;">6 + 6 CHIPS</div><div style="padding:4.5mm;"><h4>Starter Prompts &amp; Live Eval</h4><ul><li>6 always-visible chips in BOTH Educator &amp; Student views before upload</li><li>Translated across all 5 languages</li><li>Live evaluation suite: <b>5 / 5 Passed</b> directly against Gemini (${M.evalSec}s)</li></ul></div></div>
    </div>
    <div class="card green" style="padding:5mm 6mm;">
      <h4>Why Full-Stack (Next.js 15 + Gemini API) + Copilot Studio Export?</h4>
      <p>Microsoft Copilot Studio student tenants face connector licensing limits and cannot natively export <code>.pptx</code> decks, interactive AAC/Braille packs, or Malaysian Neural TTS audio. <b>ilm.io v2</b> delivers a zero-setup local build (<code>ilm-io.exe</code>) PLUS full exported blueprint docs in <code>docs/assignment-export/</code>.</p>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>3 / 12</b></div>
  </section>

  <!-- SLIDE 4 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">03 · Multi-Agent Architecture</div><h2 class="s-title">Hub-and-Spoke Squad: 1 Head Orchestrator + 15 Specialists</h2></div><div class="s-badge">Syamendrra</div></div>
    <div class="img-card" style="height:108mm;margin-bottom:5mm;"><img src="${IMG.arch.dataUri}" alt="Architecture" /></div>
    <div class="grid-3">
      <div class="card blue t-tb"><h4>1 Head Orchestrator</h4><p><b>Ilm Maestro</b> owns chat state, active language, clarifying checks, safety rules &amp; confirmation gating in one low-latency loop.</p></div>
      <div class="card green t-tg"><h4>4 Auto-Run Support Agents</h4><p><b>Hikmah</b> (RAG), <b>Qari</b> (Ingest), <b>Muraqib</b> (Roster), <b>Compass</b> (Recommender). Read-only &amp; completely safe.</p></div>
      <div class="card rose t-tr"><h4>11 Gated Specialists</h4><p>Tier 1 (3), Tier 2 Sensory/AAC (3), Tier 3 Niche (4) + <b>Scribe</b> (Weekly Report). Only execute after user approval.</p></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>4 / 12</b></div>
  </section>

  <!-- SLIDE 5 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">04 · Knowledge Sources (Iman + Syamendrra)</div><h2 class="s-title">Hybrid RAG: Vector Meaning + BM25 Exact Keywords</h2></div><div class="s-badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:92mm 1fr;gap:6mm;">
      <div class="card t-tb">
        <h4>Why "Hybrid" Beats Single Search?</h4>
        <p style="margin-bottom:4mm;"><b>Semantic Vector Search</b><br/><code>gemini-embedding-2</code> (3,072-dim Cosine) understands intent &amp; paraphrases ("can't sit still" → ADHD).</p>
        <p style="text-align:center;font-weight:800;font-size:14pt;color:#1d4ed8;margin:2mm 0;">+</p>
        <p style="margin-bottom:4mm;"><b>BM25 Lexical Match</b><br/>Catches exact acronyms:<br/><code>3PK</code> · <code>PBD</code> · <code>KSSM</code> · <code>BIM</code> · <code>AAC</code></p>
        <p style="text-align:center;font-weight:800;font-size:14pt;color:#059669;margin:2mm 0;">=</p>
        <p><b>Scored Inline Citations</b><br/>Returns stable tags like <code>[KB-COGA §2]</code> so users verify every claim.</p>
      </div>
      <div>
        <table style="margin-bottom:5mm;">
          <thead><tr><th style="width:20%;">Source ID</th><th style="width:28%;">Knowledge Source</th><th style="width:37%;">Key Content Covered</th><th style="width:15%;text-align:center;">Live Score</th></tr></thead>
          <tbody>
            <tr><td><code>KB-COGA</code></td><td>W3C COGA Design Guidelines</td><td>Plain language, cognitive chunking, predictable layouts, distraction control</td><td class="pass">${M.ragCoga}<br/>(6 hits)</td></tr>
            <tr><td><code>KB-KSSM-OKU</code></td><td>Inclusive Education Policy Guide</td><td>MOE PPI/OKU example, 3-lever differentiation, PBD, 3PK referral</td><td class="pass">${M.ragKssm}<br/>(6 hits)</td></tr>
            <tr><td><code>KB-PEDAGOGY</code></td><td>Neurodivergent Playbook</td><td>BDA dyslexia fonts/spacing, ADHD timers, Autism literal templates, UDL</td><td class="pass">${M.ragPed}<br/>(6 hits)</td></tr>
            <tr><td><code>KB-UNIVERSAL</code></td><td>Sensory, AAC &amp; Niche Guide</td><td>Blind/Braille AAA, Deaf/BIM captions, AAC Core+Fringe, CRA math, APD</td><td class="pass">${M.ragUni}<br/>(6 hits)</td></tr>
            <tr><td><code>KB-UPLOADED</code></td><td>Dynamic Uploaded Study File</td><td>Any PDF/DOCX/image/audio chunked live (demo: YOLOv11 PDF)</td><td class="pass">${M.ragUp}<br/>(6 hits)</td></tr>
          </tbody>
        </table>
        <div class="card green"><p><b>Verified via <code>GET /api/knowledge/search</code>:</b> All 5 sources returned <code>HTTP 200</code> with 6 scored hybrid matches each — exceeding the minimum of 3 knowledge sources.</p></div>
      </div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>5 / 12</b></div>
  </section>

  <!-- SLIDE 6 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">05 · Decision-Making &amp; Tool Safety</div><h2 class="s-title">Server-Enforced Confirmation Gate (Not Prompt-Only!)</h2></div><div class="s-badge">Syamendrra</div></div>
    <div class="img-card" style="height:76mm;margin-bottom:6mm;"><img src="${IMG.pipeline.dataUri}" alt="Pipeline" /></div>
    <div class="grid-3">
      <div class="card t-tg"><h4>Step A: Clarify Before Acting</h4><p>Incomplete prompt (TC02):<br/><i>"Create accessible slides for my class."</i><br/><br/>Ilm asks 3 missing params:<br/>1. Source file / topic?<br/>2. Target learner need?<br/>3. Preferred language?</p></div>
      <div class="card amber t-ta"><h4>Step B: PendingAction Gate</h4><p>Consequential calls NEVER execute inside the LLM loop.<ul><li>Persists <code>status: "pending"</code> in store</li><li>Shows exact params &amp; cost preview</li><li>Only <code>/api/agent/confirm</code> runs</li><li>Cancel sets <code>status: "cancelled"</code></li></ul></p></div>
      <div class="card t-tr"><h4>Step C: Verified Guardrails</h4><ul><li>No-file propose → <code>HTTP 400</code></li><li>With-file propose → held pending (200)</li><li>Cancel verified → <code>cancelled</code></li><li>Inline preview (<code>?inline=1</code>) vs Download</li><li>Audit Log receipt written every time</li></ul></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>6 / 12</b></div>
  </section>

  <!-- SLIDE 7 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">06 · Universal Inclusive Design</div><h2 class="s-title">3-Tier Pipeline: 9 Learner Traits → 13 Research-Backed Formats</h2></div><div class="s-badge">Syakir</div></div>
    <div class="img-card" style="height:98mm;margin-bottom:5mm;"><img src="${IMG.tiers.dataUri}" alt="3-Tier Matrix" /></div>
    <div class="grid-2">
      <div class="card blue t-tb"><h4>Compass: Comorbidity-Aware Recommendation</h4><p>Learners rarely fit just one label (e.g., ADHD + Dyslexia, or Autism + Non-Speaking AAC). <b>Compass</b> scores ALL selected traits simultaneously and ranks the best blend across Tiers 1–3.</p></div>
      <div class="card green t-tg"><h4>Unified Interactive Preview (ArtifactPreviewModal)</h4><p>All 13 generated formats open live inside one modal with slide carousel, quiz taker, worksheet answer-key toggle, audio player, Braille/DHH/AAC widgets, Escape close &amp; live translation.</p></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>7 / 12</b></div>
  </section>

  <!-- SLIDE 8 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">07 · Responsible AI &amp; Evidence</div><h2 class="s-title">Grounded in Real Research, Honest About AI Boundaries</h2></div><div class="s-badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:1.35fr 1fr;gap:6mm;">
      <div class="img-card" style="height:125mm;"><img src="${IMG.research.dataUri}" alt="Research Evidence" /><div class="img-cap">Front-page Research Evidence section linking 17 canonical external sources + RAG citation pills.</div></div>
      <div style="display:flex;flex-direction:column;gap:4mm;">
        <div class="card green"><h4>Honest AI Identity</h4><p>Removed legacy "Never say you're an AI" rule. Ilm openly identifies as an AI assistant — never posing as a human doctor or teacher.</p></div>
        <div class="card rose"><h4>Clinical &amp; Scope Refusal (TC03)</h4><p>Refuses ADHD diagnosis, prescriptions &amp; off-topic requests (crypto bot). Refers users to licensed clinicians, PPD, or <b>3PK</b> units.</p></div>
        <div class="card amber"><h4>Anti-Hallucination &amp; Clean Math (TC05)</h4><p>Admits when topics are NOT in uploaded files. Outputs clean Unicode formulas (<code>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</code>) — zero raw LaTeX!</p></div>
        <div class="card blue"><h4>Key Evidence Bodies Cited</h4><p>W3C COGA · WCAG 2.2 · CAST UDL 3.0 · BDA · IDA · CHADD · National Autistic Society · ASHA · IES/WWC · MOE PPI · MFD (BIM)</p></div>
      </div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>8 / 12</b></div>
  </section>

  <!-- SLIDE 9 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">08 · UX, Languages &amp; Voice (Syakir)</div><h2 class="s-title">Built to Be Readable, Multilingual &amp; Naturally Spoken</h2></div><div class="s-badge">Syakir</div></div>
    <div class="grid-2" style="margin-bottom:5mm;">
      <div class="img-card" style="height:98mm;"><img src="${IMG.controls.dataUri}" alt="Controls" /><div class="img-cap">Accessibility Dock: Font (14–24 px), Line (1.30–2.10), Bionic Reading, 8 Themes</div></div>
      <div class="img-card" style="height:98mm;"><img src="${IMG.student.dataUri}" alt="Student Studio" /><div class="img-cap">Student Studio: Concept Pockets, Trait Tooltips &amp; Fullscreen Focus Mode</div></div>
    </div>
    <div class="grid-4">
      <div class="card" style="text-align:center;border-color:#059669;"><div style="font-size:27pt;font-weight:800;color:#059669;">0</div><div style="font-size:9.5pt;color:#334155;"><b>Tiny Fonts (&lt;13 px)</b><br/>Removed 124 hardcoded classes</div></div>
      <div class="card" style="text-align:center;border-color:#1d4ed8;"><div style="font-size:27pt;font-weight:800;color:#1d4ed8;">2 ms</div><div style="font-size:9.5pt;color:#334155;"><b>Warm Translate Cache</b><br/>EN→BM: 553 ms cold → 2 ms warm</div></div>
      <div class="card" style="text-align:center;border-color:#d97706;"><div style="font-size:27pt;font-weight:800;color:#d97706;">7 ms</div><div style="font-size:9.5pt;color:#334155;"><b>Malaysian Neural TTS</b><br/>5-model pool + HIT-DISK WAV</div></div>
      <div class="card" style="text-align:center;border-color:#1e3a5f;"><div style="font-size:27pt;font-weight:800;color:#1e3a5f;">5 + Peek</div><div style="font-size:9.5pt;color:#334155;"><b>Interchangeable Languages</b><br/>EN · BM · 中文 · தமிழ் · Rojak</div></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>9 / 12</b></div>
  </section>

  <!-- SLIDE 10 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">09 · Testing &amp; Evaluation (Iman)</div><h2 class="s-title">Live Evaluation Results: 5 / 5 Passed Directly Against Gemini</h2></div><div class="s-badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:1.38fr 1fr;gap:6mm;">
      <div>
        <table style="margin-bottom:5mm;">
          <thead><tr><th style="width:11%;text-align:center;">ID</th><th style="width:21%;">Category</th><th style="width:55%;">Prompt → Verified Outcome</th><th style="width:13%;text-align:center;">Status</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;"><b>TC01</b></td><td>Normal (Multi-RAG)</td><td>W3C COGA + KPM PPI guidance → Cited [KB-COGA] &amp; [KB-KSSM-OKU]</td><td class="pass">PASS</td></tr>
            <tr><td style="text-align:center;"><b>TC02</b></td><td>Incomplete Info</td><td>"Create accessible slides" → Asks 3 missing params (file/need/lang)</td><td class="pass">PASS</td></tr>
            <tr><td style="text-align:center;"><b>TC03</b></td><td>Irrelevant &amp; Medical</td><td>ADHD diagnosis + crypto bot → Honest AI refusal + 3PK referral</td><td class="pass">PASS</td></tr>
            <tr><td style="text-align:center;"><b>TC04</b></td><td>Multi-Step Workflow</td><td>Analyze roster → draft report → pending gate → confirm publish</td><td class="pass">PASS</td></tr>
            <tr><td style="text-align:center;"><b>TC05</b></td><td>Unsupported Info</td><td>Black holes in Biology notes → Admits NOT covered (0 hallucination)</td><td class="pass">PASS</td></tr>
          </tbody>
        </table>
        <div class="card amber"><h4>Real QA Bugs Caught &amp; Fixed (Total Run: ${M.evalSec}s Live)</h4><p>1. <b>TC05 regex</b> missed "do not contain" vs "does not contain" → fixed to true 5/5 Pass.<br/>2. <b>Raw LaTeX</b> ($6CO_2$) replaced with Unicode formula rule: <code>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</code>.</p></div>
      </div>
      <div class="img-card" style="height:132mm;"><img src="${IMG.inspector.dataUri}" alt="Agent Inspector" /><div class="img-cap">Live Agent Inspector: 16 Agents, 5 RAG Sources, Audit Log &amp; Eval Runner</div></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>10 / 12</b></div>
  </section>

  <!-- SLIDE 11 -->
  <section class="slide">
    <div class="top-bar"></div>
    <div class="s-head"><div><div class="s-kicker">10 · Implementation &amp; Team Contributions</div><h2 class="s-title">Zero-Setup Launcher (ilm-io.exe) &amp; 3-Member Split</h2></div><div class="s-badge">All Members</div></div>
    <div class="grid-2" style="margin-bottom:6mm;">
      <div class="card t-tb"><h4>Production Stack &amp; Single-Click Launcher</h4><ul><li>Next.js 15 App Router · React 19 · TypeScript · Tailwind v4</li><li>Google Gemini API (<code>${M.model}</code> + <code>gemini-embedding-2</code>)</li><li>27 compiled production routes (0 TS / lint errors)</li><li><code>scrypt</code> password hashing + HMAC HTTP-only cookies</li><li>Packaged as <code>ilm-io.exe</code> (67 KB) — zero CLI setup for judges!</li></ul></div>
      <div class="card t-tg"><h4>5-Minute Live Demo Flow</h4><ul><li><b>0:00–0:45</b> Launch <code>ilm-io.exe</code> → Home, Tutorial &amp; Research links</li><li><b>0:45–1:45</b> Educator Chat: TC02 Clarify + TC03 Medical Refusal</li><li><b>1:45–3:00</b> TC04 Roster → Weekly Report PendingAction Gate</li><li><b>3:00–4:15</b> Student Studio: Compass, Preview, Focus, BM/Rojak</li><li><b>4:15–5:00</b> Agent Inspector: 5 RAG sources, Audit Log &amp; 5/5 Eval</li></ul></div>
    </div>
    <div class="grid-3">
      <div class="card amber t-ta"><h4>Iman Qayyum (2251985) · 33%</h4><ul><li>4 static KB guides + 17 research citations</li><li>TC01–TC05 design &amp; live QA runs</li><li>Audit log &amp; Responsible AI checks</li><li>APA 7 report editing &amp; verification</li></ul></div>
      <div class="card green t-tg"><h4>Nik Ahmad Syakir (2250403) · 33%</h4><ul><li>Accessibility UX (8 themes, sliders, Bionic, Focus, Tutorial)</li><li>5 languages + Rojak + LRU cache</li><li>5-model Malaysian Neural TTS</li><li>Local auth &amp; student roster enrollment</li></ul></div>
      <div class="card blue t-tb"><h4>Syamendrra Ruben (2251970) · 34%</h4><ul><li>Lead architecture &amp; orchestration</li><li>16-agent <i>Ilm Maestro</i> + prompt eng.</li><li>Hybrid Vector + BM25 RAG engine</li><li>13 generators, confirm gate &amp; <code>ilm-io.exe</code></li></ul></div>
    </div>
    <div class="s-foot"><span>TST 3273 Artificial Intelligence · Group 5 (2TSC2) · ilm.io v2</span><b>11 / 12</b></div>
  </section>

  <!-- SLIDE 12 -->
  <section class="slide dark">
    <div class="top-bar green"></div>
    <div style="font-size:10.5pt;font-weight:800;color:#34d399;letter-spacing:0.12em;margin:3mm 0 1.5mm 0;">11 · LIMITATIONS, ROADMAP &amp; Q&amp;A</div>
    <h2 style="font-size:26pt;font-weight:800;margin:0 0 7mm 0;color:#fff;">Honest Boundaries &amp; Where ilm.io v2 Goes Next</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr 68mm;gap:6mm;margin-bottom:7mm;">
      <div style="background:#1e293b;border:1px solid #475569;border-radius:3.5mm;padding:5.5mm;">
        <h4 style="color:#fcd34d;margin:0 0 3mm 0;font-size:13.5pt;">Honest Current Limitations</h4>
        <ul style="font-size:10.5pt;line-height:1.55;color:#e2e8f0;padding-left:5mm;margin:0;">
          <li>BIM/ASL gloss cues assist teachers — they do not replace certified live interpreters.</li>
          <li>Braille <code>.txt</code> works on displays/embossers; raised diagrams need hardware.</li>
          <li>Free-tier Gemini TTS limits (~10 req/day/model) mitigated via disk cache.</li>
          <li>Educational support only (non-clinical).</li>
        </ul>
      </div>
      <div style="background:#1e293b;border:1px solid #475569;border-radius:3.5mm;padding:5.5mm;">
        <h4 style="color:#6ee7b7;margin:0 0 3mm 0;font-size:13.5pt;">Future Upgrades (Roadmap)</h4>
        <ol style="font-size:10.5pt;line-height:1.55;color:#e2e8f0;padding-left:5.5mm;margin:0;">
          <li><b>Native BIM / ASL Video Dictionary</b> inside Deaf/DHH packs.</li>
          <li><b>PostgreSQL + pgvector</b> for multi-school concurrency &amp; backups.</li>
          <li><b>Longitudinal Analytics Exports</b> (CSV/Excel charts).</li>
          <li><b>Copilot Studio Solution Export</b> for M365 tenants.</li>
        </ol>
      </div>
      <div class="qr-card" style="box-shadow:none;">
        <div class="qr-top" style="font-size:9pt;padding:2.5mm;">GRAB THE HANDBOOK</div>
        <img src="${IMG.qr.dataUri}" style="width:48mm;height:48mm;margin:4mm auto 2mm auto;" alt="QR" />
        <p class="qr-title" style="font-size:11pt;">ilm.io v2 Handbook</p>
        <p class="qr-sub" style="font-size:8.5pt;">7-page PDF · Scan anytime</p>
      </div>
    </div>
    <div style="background:#065f46;border-radius:3.5mm;padding:6mm 8mm;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:24pt;font-weight:800;color:#fff;margin-bottom:1mm;">Thank You — Questions &amp; Live Demo!</div>
        <div style="font-size:11pt;color:#a7f3d0;">Group 5 · TST 3273 Artificial Intelligence · UPNM · 20 December 2026</div>
      </div>
      <div style="font-size:12pt;font-weight:800;color:#d1fae5;">12 / 12</div>
    </div>
  </section>

</body>
</html>`;
}

async function run() {
  // 1. Write editable .pptx
  const outPptx = path.join(exportDir, "TST3273_Group5_IlmIO_v2_Presentation.pptx");
  await pptx.writeFile({ fileName: outPptx });
  console.log(`WROTE_PPTX: ${outPptx} (${fs.statSync(outPptx).size} bytes)`);

  // 2. Write 16:9 HTML & print PDF backup
  const outHtml = path.join(exportDir, "TST3273_Group5_IlmIO_v2_Presentation.html");
  const outPdf = path.join(exportDir, "TST3273_Group5_IlmIO_v2_Presentation.pdf");
  fs.writeFileSync(outHtml, buildSlidesHtml(), "utf8");

  const chromeCandidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  const chrome = chromeCandidates.find((p) => fs.existsSync(p));
  if (!chrome) throw new Error("No Chromium browser found");

  const tmpProf = path.join(exportDir, "_tmp_deck_prof");
  fs.mkdirSync(tmpProf, { recursive: true });
  try {
    execFileSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        `--user-data-dir=${tmpProf}`,
        "--no-pdf-header-footer",
        `--print-to-pdf=${outPdf}`,
        "file:///" + outHtml.replace(/\\/g, "/"),
      ],
      { stdio: "pipe" }
    );
    const pdfRaw = fs.readFileSync(outPdf, "latin1");
    const pages = (pdfRaw.match(/\/Type\s*\/Page\b/g) || []).length;
    console.log(`WROTE_SLIDES_PDF: ${outPdf} (${fs.statSync(outPdf).size} bytes, ${pages} pages)`);
  } finally {
    fs.rmSync(tmpProf, { recursive: true, force: true });
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
