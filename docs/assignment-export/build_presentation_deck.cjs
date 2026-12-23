const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const PptxGenJS = require("pptxgenjs");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");

const HANDBOOK_URL =
  "https://github.com/Syamendrra/ilm-io/raw/main/public/ilm-io-v2-handbook.pdf";
const HANDBOOK_SHORT = "github.com/Syamendrra/ilm-io/.../ilm-io-v2-handbook.pdf";

function readImg(filename) {
  const full = path.join(figDir, filename);
  const buf = fs.readFileSync(full);
  const isGif = filename.toLowerCase().endsWith(".gif");
  const w = isGif ? buf.readUInt16LE(6) : buf.readUInt32BE(16);
  const h = isGif ? buf.readUInt16LE(8) : buf.readUInt32BE(20);
  const mime = isGif ? "image/gif" : "image/png";
  return {
    path: full,
    dataUri: `data:${mime};base64,` + buf.toString("base64"),
    pptxData: `${mime};base64,` + buf.toString("base64"),
    w,
    h,
  };
}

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
  logo: readImg("upnm_logo.png"),
  qr: readImg("qr_handbook.png"),
  arch: readImg("fig_diag_arch.png"),
  pipeline: readImg("fig_diag_pipeline.png"),
  tiers: readImg("fig_diag_tiers.png"),
  gPreview: readImg("demo_preview_artifact.gif"),
  gThemes: readImg("demo_themes_access.gif"),
  gLang: readImg("demo_languages_student.gif"),
  gInsp: readImg("demo_inspector_safety.gif"),
};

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
  rose: "DC2626",
  roseSoft: "FEF2F2",
  bg: "F8FAFC",
  white: "FFFFFF",
  slate: "334155",
  muted: "64748B",
  border: "CBD5E1",
};
const FONT = "Segoe UI";

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Group 1 — TST 3273 (UPNM)";
pptx.company = "Universiti Pertahanan Nasional Malaysia";
pptx.title = "ilm.io v2 — Visual Keynote Presentation";
pptx.subject = "TST 3273 Artificial Intelligence Group Project";

function header(slide, num, kicker, title, badge) {
  slide.background = { color: C.bg };
  slide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: C.emerald }, line: { type: "none" } });
  slide.addText(kicker.toUpperCase(), {
    x: 0.6, y: 0.28, w: 8.5, h: 0.24, fontFace: FONT, fontSize: 10, bold: true, color: C.emeraldDark, charSpacing: 1.2,
  });
  slide.addText(title, {
    x: 0.6, y: 0.52, w: 9.8, h: 0.55, fontFace: FONT, fontSize: 27, bold: true, color: C.navy,
  });
  if (badge) {
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 10.65, y: 0.42, w: 2.08, h: 0.42, rectRadius: 0.21,
      fill: { color: C.blueSoft }, line: { color: C.royal, width: 1.2 },
    });
    slide.addText(badge, {
      x: 10.65, y: 0.42, w: 2.08, h: 0.42, fontFace: FONT, fontSize: 9.5, bold: true, color: C.blue, align: "center", valign: "middle",
    });
  }
  slide.addText("ilm.io v2  ·  TST 3273 Group 1  ·  UPNM", {
    x: 0.6, y: 7.06, w: 8.5, h: 0.28, fontFace: FONT, fontSize: 8.5, color: C.muted,
  });
  slide.addText(`${num} / 12`, {
    x: 11.4, y: 7.06, w: 1.33, h: 0.28, fontFace: FONT, fontSize: 9, bold: true, color: C.blue, align: "right",
  });
}

function pill(slide, x, y, w, text, bg = C.blueSoft, fg = C.blue, border = C.royal) {
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h: 0.48, rectRadius: 0.24,
    fill: { color: bg }, line: { color: border, width: 1.2 },
  });
  slide.addText(text, {
    x, y, w, h: 0.48, fontFace: FONT, fontSize: 11.5, bold: true, color: fg, align: "center", valign: "middle",
  });
}

function gifFrame(slide, img, x, y, w, h, label) {
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.14,
    fill: { color: C.white }, line: { color: C.navy, width: 2 },
    shadow: { type: "outer", color: "000000", blur: 10, offset: 4, angle: 90, opacity: 0.18 },
  });
  // Browser top bar dots
  slide.addShape(pptx.shapes.RECTANGLE, { x: x + 0.02, y: y + 0.02, w: w - 0.04, h: 0.36, fill: { color: C.navy }, line: { type: "none" } });
  slide.addShape(pptx.shapes.OVAL, { x: x + 0.18, y: y + 0.13, w: 0.13, h: 0.13, fill: { color: "EF4444" }, line: { type: "none" } });
  slide.addShape(pptx.shapes.OVAL, { x: x + 0.38, y: y + 0.13, w: 0.13, h: 0.13, fill: { color: "F59E0B" }, line: { type: "none" } });
  slide.addShape(pptx.shapes.OVAL, { x: x + 0.58, y: y + 0.13, w: 0.13, h: 0.13, fill: { color: "10B981" }, line: { type: "none" } });
  slide.addText(`●  LIVE DEMO  ·  ${label}`, {
    x: x + 0.9, y: y + 0.02, w: w - 1.1, h: 0.36, fontFace: FONT, fontSize: 9.5, bold: true, color: "6EE7B7", valign: "middle",
  });
  const b = fitBox(img, x + 0.12, y + 0.44, w - 0.24, h - 0.56);
  slide.addImage({ data: img.pptxData, ...b });
}

// ── SLIDE 1: HERO COVER + SCANNABLE QR CODE ──────────────────────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.shapes.RECTANGLE, { x: 8.6, y: 0, w: 4.733, h: 7.5, fill: { color: "132743" }, line: { type: "none" } });
  s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 7.36, w: 13.333, h: 0.14, fill: { color: C.emerald }, line: { type: "none" } });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 0.58, w: 2.35, h: 0.88, rectRadius: 0.12, fill: { color: C.white }, line: { type: "none" } });
  s.addImage({ data: IMG.logo.pptxData, ...fitBox(IMG.logo, 0.78, 0.66, 2.09, 0.72) });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.22, y: 0.78, w: 3.55, h: 0.44, rectRadius: 0.22, fill: { color: "1E3A5F" }, line: { color: "60A5FA", width: 1 } });
  s.addText("TST 3273  ·  GROUP 1  ·  2TSC2", {
    x: 3.22, y: 0.78, w: 3.55, h: 0.44, fontFace: FONT, fontSize: 10.5, bold: true, color: "BFDBFE", align: "center", valign: "middle",
  });

  s.addText("ilm.io v2", {
    x: 0.65, y: 1.98, w: 7.6, h: 1.15, fontFace: FONT, fontSize: 64, bold: true, color: C.white,
  });
  s.addText("Learning that adapts to how\nevery brain & body learns.", {
    x: 0.65, y: 3.22, w: 7.5, h: 1.05, fontFace: FONT, fontSize: 27, color: "6EE7B7", lineSpacingMultiple: 1.18,
  });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 4.82, w: 7.35, h: 1.56, rectRadius: 0.12, fill: { color: "1E293B" }, line: { color: "334155", width: 1 } });
  s.addText([
    { text: "1. Mohamad Iman Qayyum  ", options: { bold: true, color: C.white } }, { text: "(2251985)\n", options: { color: "93C5FD" } },
    { text: "2. Nik Ahmad Syakir  ", options: { bold: true, color: C.white } }, { text: "(2250403)\n", options: { color: "93C5FD" } },
    { text: "3. Syamendrra Ruben  ", options: { bold: true, color: C.white } }, { text: "(2251970)", options: { color: "93C5FD" } },
  ], { x: 0.92, y: 5.06, w: 6.9, h: 1.12, fontFace: FONT, fontSize: 13.5, lineSpacingMultiple: 1.42 });

  s.addText("Dr. Sharifah Nabila binti S Azli Sham   ·   23 December 2026", {
    x: 0.65, y: 6.66, w: 7.4, h: 0.34, fontFace: FONT, fontSize: 11.5, color: "CBD5E1",
  });

  // Prominent QR Code Card
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 9.18, y: 1.28, w: 3.62, h: 4.95, rectRadius: 0.16,
    fill: { color: C.white }, line: { color: C.emerald, width: 2.5 },
    shadow: { type: "outer", color: "000000", blur: 10, offset: 4, angle: 90, opacity: 0.28 },
  });
  s.addShape(pptx.shapes.RECTANGLE, { x: 9.18, y: 1.28, w: 3.62, h: 0.56, fill: { color: C.emerald }, line: { type: "none" } });
  s.addText("SCAN FOR VISUAL HANDBOOK", {
    x: 9.18, y: 1.28, w: 3.62, h: 0.56, fontFace: FONT, fontSize: 11, bold: true, color: C.white, align: "center", valign: "middle", charSpacing: 0.6,
  });
  s.addImage({ data: IMG.qr.pptxData, ...fitBox(IMG.qr, 9.52, 2.02, 2.94, 2.94) });
  s.addText("ilm.io v2 Handbook", {
    x: 9.32, y: 5.08, w: 3.34, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.navy, align: "center",
  });
  s.addText("6-page easy visual guide (PDF)", {
    x: 9.32, y: 5.42, w: 3.34, h: 0.3, fontFace: FONT, fontSize: 10, color: C.muted, align: "center",
  });
  s.addText(HANDBOOK_SHORT, {
    x: 9.26, y: 5.84, w: 3.46, h: 0.28, fontFace: "Consolas", fontSize: 7.4, color: C.royal, align: "center",
  });

  s.addNotes(`[ALL — INTRO] Welcome Dr. Sharifah Nabila binti S Azli Sham! Feel free to scan the QR code on the right to open our 6-page Visual Handbook PDF (${HANDBOOK_URL}) on your phone while we present ilm.io v2.`);
}

// ── SLIDE 2: PROBLEM VS SOLUTION (VISUAL CONTRAST) ───────────────────────────
{
  const s = pptx.addSlide();
  header(s, 2, "The Big Idea", "Same Notes. Wrong Format. Fixed.", "Syamendrra");

  // LEFT: BEFORE
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.48, w: 5.55, h: 4.95, rectRadius: 0.16, fill: { color: C.roseSoft }, line: { color: "FCA5A5", width: 2 } });
  s.addShape(pptx.shapes.RECTANGLE, { x: 0.6, y: 1.48, w: 5.55, h: 0.68, fill: { color: C.rose }, line: { type: "none" } });
  s.addText("BEFORE  ·  ONE RIGID PDF", { x: 0.6, y: 1.48, w: 5.55, h: 0.68, fontFace: FONT, fontSize: 15, bold: true, color: C.white, align: "center", valign: "middle" });
  // Fake wall of text bars
  [2.55, 2.86, 3.17, 3.48, 3.79, 4.1].forEach((yy, i) => {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 1.15, y: yy, w: i % 2 === 0 ? 4.45 : 3.9, h: 0.16, rectRadius: 0.08, fill: { color: "FCA5A5" }, line: { type: "none" } });
  });
  s.addText("Dense  ·  Stressful  ·  One-Size-Fits-All", { x: 0.85, y: 4.78, w: 5.05, h: 0.45, fontFace: FONT, fontSize: 16, bold: true, color: "991B1B", align: "center" });
  s.addText("Learners fight the format,\nnot the lesson.", { x: 0.9, y: 5.3, w: 4.95, h: 0.8, fontFace: FONT, fontSize: 15, color: "7F1D1D", align: "center", lineSpacingMultiple: 1.25 });

  // BIG ARROW
  s.addShape(pptx.shapes.RIGHT_ARROW, { x: 6.32, y: 3.55, w: 0.72, h: 0.78, fill: { color: C.navy }, line: { type: "none" } });

  // RIGHT: AFTER
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 7.2, y: 1.48, w: 5.55, h: 4.95, rectRadius: 0.16, fill: { color: C.emeraldSoft }, line: { color: "6EE7B7", width: 2 } });
  s.addShape(pptx.shapes.RECTANGLE, { x: 7.2, y: 1.48, w: 5.55, h: 0.68, fill: { color: C.emerald }, line: { type: "none" } });
  s.addText("AFTER  ·  ilm.io v2", { x: 7.2, y: 1.48, w: 5.55, h: 0.68, fontFace: FONT, fontSize: 15, bold: true, color: C.white, align: "center", valign: "middle" });
  const cards = [
    ["Calm Slides", 7.62, 2.52, C.emeraldDark],
    ["Voice Lessons", 10.12, 2.52, C.blue],
    ["Blind & Deaf", 7.62, 3.45, C.royal],
    ["Tap-to-Talk", 10.12, 3.45, C.amber],
  ];
  for (const [txt, x, y, col] of cards) {
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.22, h: 0.72, rectRadius: 0.12, fill: { color: C.white }, line: { color: col, width: 1.6 } });
    s.addText(txt, { x, y, w: 2.22, h: 0.72, fontFace: FONT, fontSize: 14.5, bold: true, color: col, align: "center", valign: "middle" });
  }
  s.addText("13 Friendly Formats  ·  5 Languages", { x: 7.45, y: 4.78, w: 5.05, h: 0.45, fontFace: FONT, fontSize: 16, bold: true, color: C.emeraldDark, align: "center" });
  s.addText("Open to ANY subject & ANY learner\nglobally — zero syllabus lock-in.", { x: 7.45, y: 5.3, w: 5.05, h: 0.8, fontFace: FONT, fontSize: 15, color: "064E3B", align: "center", lineSpacingMultiple: 1.25 });

  s.addNotes("[SYAMENDRRA — 30s] Traditional classrooms hand everyone the same dense PDF. For students with ADHD, dyslexia, autism, blindness, deafness, or speech needs, the barrier is format mismatch — not intelligence. ilm.io v2 solves that globally across any subject.");
}

// ── SLIDE 3: HOW IT WORKS IN 4 SIMPLE STEPS ──────────────────────────────────
{
  const s = pptx.addSlide();
  header(s, 3, "How It Works", "4 Easy Steps — Explained Like Everyday Life", "Iman");

  const steps = [
    ["1", "Upload Notes", "Drop any PDF,\nphoto, or doc", C.blue, "Just like ingredients"],
    ["2", "Pick Needs", "Choose ADHD,\nBlind, Deaf & more", C.emerald, "Like picking diet"],
    ["3", "Confirm First", "AI stops & asks\nbefore creating", C.amber, "Shopee checkout!"],
    ["4", "Learn Your Way", "Slides, voice,\nBraille & 5 langs", C.royal, "Served warm"],
  ];
  steps.forEach(([num, title, desc, col, analog], i) => {
    const x = 0.6 + i * 3.12;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x, y: 1.65, w: 2.76, h: 3.35, rectRadius: 0.16, fill: { color: C.white }, line: { color: col, width: 2 } });
    s.addShape(pptx.shapes.OVAL, { x: x + 0.98, y: 1.98, w: 0.8, h: 0.8, fill: { color: col }, line: { type: "none" } });
    s.addText(num, { x: x + 0.98, y: 1.98, w: 0.8, h: 0.8, fontFace: FONT, fontSize: 24, bold: true, color: C.white, align: "center", valign: "middle" });
    s.addText(title, { x: x + 0.15, y: 2.98, w: 2.46, h: 0.42, fontFace: FONT, fontSize: 17, bold: true, color: C.navy, align: "center" });
    s.addText(desc, { x: x + 0.18, y: 3.45, w: 2.4, h: 0.78, fontFace: FONT, fontSize: 13, color: C.slate, align: "center", lineSpacingMultiple: 1.2 });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: 4.35, w: 2.26, h: 0.4, rectRadius: 0.2, fill: { color: C.bg }, line: { color: C.border, width: 1 } });
    s.addText(analog, { x: x + 0.25, y: 4.35, w: 2.26, h: 0.4, fontFace: FONT, fontSize: 10.5, italic: true, color: C.muted, align: "center", valign: "middle" });
    if (i < 3) {
      s.addShape(pptx.shapes.RIGHT_ARROW, { x: x + 2.81, y: 3.16, w: 0.26, h: 0.36, fill: { color: C.navy }, line: { type: "none" } });
    }
  });

  // Bottom analogy strip
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 5.45, w: 12.13, h: 1.15, rectRadius: 0.14, fill: { color: C.navy }, line: { type: "none" } });
  s.addText("Head Chef  (Ilm Maestro)     ·     Open-Book Librarian  (5 Trusted Guides)     ·     Checkout Brake  (Confirm Gate)", {
    x: 0.8, y: 5.45, w: 11.73, h: 1.15, fontFace: FONT, fontSize: 15.5, bold: true, color: "6EE7B7", align: "center", valign: "middle",
  });

  s.addNotes("[IMAN — 30s] Keep it super relatable! Think of Ilm Maestro as a Head Chef, Hybrid RAG as an Open-Book Librarian checking 5 trusted guides, and the Confirmation Gate as a Shopee checkout button asking 'Confirm?' before acting.");
}

// ── SLIDE 4: MEET THE 16 AI HELPERS ──────────────────────────────────────────
{
  const s = pptx.addSlide();
  header(s, 4, "The Team Behind the Screen", "1 Head Guide + 15 Specialist Helpers", "Syamendrra");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.28, w: 12.13, h: 4.78, rectRadius: 0.14, fill: { color: C.white }, line: { color: C.border, width: 1.2 } });
  s.addImage({ data: IMG.arch.pptxData, ...fitBox(IMG.arch, 0.78, 1.4, 11.77, 4.54) });

  pill(s, 0.9, 6.28, 3.55, "1 Head Guide  (Ilm Maestro)", C.blueSoft, C.blue, C.royal);
  pill(s, 4.89, 6.28, 3.55, "4 Safe Readers  (Auto-Run)", C.emeraldSoft, C.emeraldDark, C.emerald);
  pill(s, 8.88, 6.28, 3.55, "11 Makers  (Ask First!)", C.roseSoft, C.rose, C.rose);

  s.addNotes("[SYAMENDRRA — 35s] Technical note for Q&A: Built on Next.js 15 + TypeScript + Google Gemini API (gemini-3.5-flash-lite + gemini-embedding-2). Single orchestrator loop invokes specialist tools selectively so latency stays low. Full blueprint exported for Copilot Studio.");
}

// ── SLIDE 5: OPEN-BOOK AI (5 TRUSTED RULEBOOKS) ──────────────────────────────
{
  const s = pptx.addSlide();
  header(s, 5, "No Guessing Allowed", "Open-Book AI: Always Checks 5 Trusted Sources", "Iman");

  const books = [
    ["1", "W3C\nEasy-Read", "Short, calm sentences\n& clear layout", C.royal],
    ["2", "Malaysia\nInclusion", "Classroom tips &\n3PK referral rules", C.emerald],
    ["3", "Neurodivergent\nPlaybook", "ADHD, Dyslexia &\nAutism strategies", C.amber],
    ["4", "Blind, Deaf\n& AAC", "Braille, captions &\ntap-to-talk rules", C.blue],
    ["5", "Your Uploaded\nNotes", "Reads your exact\nPDF / photo / audio", C.rose],
  ];
  books.forEach(([n, title, desc, col], i) => {
    const x = 0.55 + i * 2.48;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x, y: 1.72, w: 2.28, h: 3.65, rectRadius: 0.14, fill: { color: C.white }, line: { color: col, width: 2.2 } });
    s.addShape(pptx.shapes.RECTANGLE, { x, y: 1.72, w: 2.28, h: 0.58, fill: { color: col }, line: { type: "none" } });
    s.addText(`SOURCE ${n}`, { x, y: 1.72, w: 2.28, h: 0.58, fontFace: FONT, fontSize: 12, bold: true, color: C.white, align: "center", valign: "middle" });
    s.addText(title, { x: x + 0.14, y: 2.58, w: 2.0, h: 0.85, fontFace: FONT, fontSize: 17, bold: true, color: C.navy, align: "center", valign: "middle", lineSpacingMultiple: 1.1 });
    s.addText(desc, { x: x + 0.14, y: 3.65, w: 2.0, h: 1.0, fontFace: FONT, fontSize: 12, color: C.slate, align: "center", lineSpacingMultiple: 1.25 });
  });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.55, y: 5.75, w: 12.23, h: 0.92, rectRadius: 0.14, fill: { color: C.emeraldSoft }, line: { color: C.emerald, width: 1.5 } });
  s.addText("Searches by BOTH exact words AND meaning  ·  Always adds proof tags like [KB-COGA]  ·  Exceeds min 3 sources!", {
    x: 0.75, y: 5.75, w: 11.83, h: 0.92, fontFace: FONT, fontSize: 14.5, bold: true, color: C.emeraldDark, align: "center", valign: "middle",
  });

  s.addNotes("[IMAN — 30s] Technical note for Q&A: Hybrid Vector (gemini-embedding-2, 3,072-dim cosine) + BM25 lexical matching. Live GET /api/knowledge/search scores: KB-COGA 7.14, KB-KSSM-OKU 6.53, KB-PEDAGOGY 5.59, KB-UNIVERSAL 6.68, KB-UPLOADED 5.48 (6 hits each).");
}

// ── SLIDE 6: BUILT-IN SAFETY BRAKE ───────────────────────────────────────────
{
  const s = pptx.addSlide();
  header(s, 6, "Responsible & Safe AI", "Built-In Safety Brake — You Stay in Control", "Syamendrra");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.38, w: 12.13, h: 3.25, rectRadius: 0.14, fill: { color: C.white }, line: { color: C.border, width: 1.2 } });
  s.addImage({ data: IMG.pipeline.pptxData, ...fitBox(IMG.pipeline, 0.78, 1.52, 11.77, 2.97) });

  const stamps = [
    ["1. Asks First", "Missing info? Asks\n3 quick questions.", C.emerald, C.emeraldSoft],
    ["2. Pauses for OK", "Nothing saves until\nyou click Confirm.", C.amber, C.amberSoft],
    ["3. Honest Limits", "Says 'I am AI' &\nno medical advice.", C.rose, C.roseSoft],
  ];
  stamps.forEach(([title, sub, col, bg], i) => {
    const x = 0.6 + i * 4.18;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x, y: 4.95, w: 3.77, h: 1.72, rectRadius: 0.14, fill: { color: bg }, line: { color: col, width: 2 } });
    s.addText(title, { x: x + 0.2, y: 5.2, w: 3.37, h: 0.45, fontFace: FONT, fontSize: 19, bold: true, color: col, align: "center" });
    s.addText(sub, { x: x + 0.2, y: 5.7, w: 3.37, h: 0.75, fontFace: FONT, fontSize: 13.5, color: C.navy, align: "center", lineSpacingMultiple: 1.2 });
  });

  s.addNotes("[SYAMENDRRA — 35s] Technical note for Q&A: The confirmation gate is enforced server-side (not prompt-only!). PendingAction persists status='pending' in store.json; only POST /api/agent/confirm executes or cancels. Proposing with no file returns HTTP 400. TC03 refuses ADHD diagnosis and refers to 3PK/PPD.");
}

// ── SLIDE 7: 1 NOTE -> 13 FRIENDLY FORMATS ───────────────────────────────────
{
  const s = pptx.addSlide();
  header(s, 7, "Universal Inclusion", "1 Study File  →  13 Friendly Ways to Learn", "Syakir");

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.32, w: 12.13, h: 4.5, rectRadius: 0.14, fill: { color: C.white }, line: { color: C.border, width: 1.2 } });
  s.addImage({ data: IMG.tiers.pptxData, ...fitBox(IMG.tiers, 0.78, 1.44, 11.77, 4.26) });

  pill(s, 0.6, 6.08, 3.85, "Tier 1 · Everyday Core (6)", C.emeraldSoft, C.emeraldDark, C.emerald);
  pill(s, 4.74, 6.08, 3.85, "Tier 2 · Blind, Deaf & Speech (3)", C.blueSoft, C.blue, C.royal);
  pill(s, 8.88, 6.08, 3.85, "Tier 3 · Targeted Aids (4)", C.amberSoft, "92400E", C.amber);

  s.addNotes("[SYAKIR — 30s] Learners can pick multiple traits at once (e.g., ADHD + Dyslexia). Our Compass recommender ranks the best combination across Tiers 1–3. Backed by W3C COGA, WCAG 2.2, BDA, CAST UDL 3.0, CHADD, NAS, ASHA, IES/WWC, IDA, MOE PPI & MFD.");
}

// ── SLIDE 8: LIVE DEMO GIF — INTERACTIVE ARTIFACT PREVIEW ────────────────────
{
  const s = pptx.addSlide();
  header(s, 8, "Live Demo 1 of 4", "Interactive Study Packs — Click, Flip & Learn", "Syamendrra");

  gifFrame(s, IMG.gPreview, 1.5, 1.28, 10.33, 5.15, "Dual-Coded Zero-Writing Flashcards (No Typing Needed!)");
  pill(s, 1.5, 6.55, 3.2, "Tap to Reveal Answers", C.emeraldSoft, C.emeraldDark, C.emerald);
  pill(s, 5.06, 6.55, 3.2, "Zero Hand-Strain (Dysgraphia)", C.blueSoft, C.blue, C.royal);
  pill(s, 8.62, 6.55, 3.2, "Visual Memory Anchors", C.amberSoft, "92400E", C.amber);

  s.addNotes("[SYAMENDRRA — 30s] This live GIF shows a real generated Dual-Coded Flashcard pack inside ilm.io v2! Zero typing needed — perfect for Dysgraphia and working-memory support. Technical note: served via GET /api/artifacts/[id]?inline=1 inside ArtifactPreviewModal for all 13 formats.");
}

// ── SLIDE 9: LIVE DEMO GIF — ACCESSIBILITY & 8 CALM THEMES ───────────────────
{
  const s = pptx.addSlide();
  header(s, 9, "Live Demo 2 of 4", "Comfort Controls & 8 Calm Color Themes", "Syakir");

  gifFrame(s, IMG.gThemes, 1.5, 1.28, 10.33, 5.15, "Live Font Slider, Bionic Reading & 8 Light/Dark Themes");
  pill(s, 1.5, 6.55, 3.2, "0 Tiny Fonts (<13 px)", C.emeraldSoft, C.emeraldDark, C.emerald);
  pill(s, 5.06, 6.55, 3.2, "BDA Cream → Obsidian AAA", C.blueSoft, C.blue, C.royal);
  pill(s, 8.62, 6.55, 3.2, "Live Sliders (14–24 px)", C.amberSoft, "92400E", C.amber);

  s.addNotes("[SYAKIR — 30s] Watch the real app adapt live! Font Size slides 14–24 px, Line Spacing 1.30–2.10, OpenDyslexic toggle, Bionic Reading fixation anchors, and 8 themes (including low-glare BDA cream and high-contrast Obsidian AAA). All 124 legacy tiny classes removed.");
}

// ── SLIDE 10: LIVE DEMO GIF — 5 LANGUAGES, ROJAK & VOICE ─────────────────────
{
  const s = pptx.addSlide();
  header(s, 10, "Live Demo 3 of 4", "Switch Languages Anytime + Malaysian Voice", "Syakir");

  gifFrame(s, IMG.gLang, 1.5, 1.28, 10.33, 5.15, "Traits, EN → BM → Simple Rojak & Fullscreen Focus Mode");
  pill(s, 1.5, 6.55, 3.2, "EN · BM · 中文 · தமிழ் · Rojak", C.blueSoft, C.blue, C.royal);
  pill(s, 5.06, 6.55, 3.2, "Temporary Language Peek", C.emeraldSoft, C.emeraldDark, C.emerald);
  pill(s, 8.62, 6.55, 3.2, "Natural Malaysian Voice", C.amberSoft, "92400E", C.amber);

  s.addNotes("[SYAKIR — 35s] Watch the Student Studio adapt traits (ADHD + Dyslexia), switch languages live (including simple everyday Malaysian Rojak!), and enter fullscreen Focus Mode. Technical metrics for Q&A: LRU batch translate cache (553 ms cold -> 2 ms warm, preserves [KB-*] citations), 5-model Gemini Neural TTS (voice Sulafat, 7 ms HIT-DISK WAV).");
}

// ── SLIDE 11: LIVE DEMO GIF — TRANSPARENT & 5/5 PASSED ───────────────────────
{
  const s = pptx.addSlide();
  header(s, 11, "Live Demo 4 of 4", "Transparent AI — 5 / 5 Safety Tests Passed!", "Iman");

  gifFrame(s, IMG.gInsp, 0.6, 1.35, 7.65, 4.95, "Agent Inspector: 16 Agents, 5 Sources & Audit Log");

  const checks = [
    ["✓  TC01", "Cites real trusted guides"],
    ["✓  TC02", "Asks when info is missing"],
    ["✓  TC03", "Refuses medical diagnosis"],
    ["✓  TC04", "Stops for human Confirm"],
    ["✓  TC05", "Admits 'not in your notes'"],
  ];
  checks.forEach(([id, desc], i) => {
    const yy = 1.48 + i * 0.92;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 8.58, y: yy, w: 4.15, h: 0.76, rectRadius: 0.12, fill: { color: C.emeraldSoft }, line: { color: C.emerald, width: 1.6 } });
    s.addText(id, { x: 8.76, y: yy, w: 1.15, h: 0.76, fontFace: FONT, fontSize: 13.5, bold: true, color: C.emeraldDark, valign: "middle" });
    s.addText(desc, { x: 9.88, y: yy, w: 2.75, h: 0.76, fontFace: FONT, fontSize: 12.2, bold: true, color: C.navy, valign: "middle" });
  });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 8.58, y: 6.16, w: 4.15, h: 0.56, rectRadius: 0.28, fill: { color: C.navy }, line: { type: "none" } });
  s.addText("5 / 5 PASSED LIVE  ·  28.4 s", {
    x: 8.58, y: 6.16, w: 4.15, h: 0.56, fontFace: FONT, fontSize: 12.5, bold: true, color: "6EE7B7", align: "center", valign: "middle",
  });

  s.addNotes("[IMAN — 35s] Click Agent Inspector anytime to show all 16 helpers, 5 Knowledge Sources, Audit Log receipts, and live TC01–TC05 evaluation runner — all 5 passed against live Gemini (no mock data) in 28.4 seconds!");
}

// ── SLIDE 12: TEAM, 1-CLICK LAUNCH & Q&A ─────────────────────────────────────
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: C.emerald }, line: { type: "none" } });

  s.addText("GROUP 1  ·  THANK YOU", {
    x: 0.65, y: 0.48, w: 8.5, h: 0.3, fontFace: FONT, fontSize: 11, bold: true, color: "34D399", charSpacing: 1.8,
  });
  s.addText("Ready for Live Demo & Questions!", {
    x: 0.65, y: 0.82, w: 9.0, h: 0.68, fontFace: FONT, fontSize: 32, bold: true, color: C.white,
  });

  const members = [
    ["Iman Qayyum", "2251985  ·  33%", "Safety, 5 Guides\n& Live Testing", C.amber],
    ["Nik Ahmad Syakir", "2250403  ·  33%", "Design, 5 Languages,\nVoice & Login", C.emerald],
    ["Syamendrra Ruben", "2251970  ·  34%", "Architecture, 16 Agents\n& ilm-io.exe", "60A5FA"],
  ];
  members.forEach(([name, meta, role, col], i) => {
    const x = 0.65 + i * 3.08;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x, y: 1.9, w: 2.86, h: 2.48, rectRadius: 0.14, fill: { color: "1E293B" }, line: { color: col, width: 2 } });
    s.addText(name, { x: x + 0.18, y: 2.25, w: 2.5, h: 0.42, fontFace: FONT, fontSize: 16.5, bold: true, color: C.white, align: "center" });
    s.addText(meta, { x: x + 0.18, y: 2.7, w: 2.5, h: 0.32, fontFace: FONT, fontSize: 11.5, bold: true, color: col, align: "center" });
    s.addText(role, { x: x + 0.18, y: 3.18, w: 2.5, h: 0.8, fontFace: FONT, fontSize: 12.5, color: "CBD5E1", align: "center", lineSpacingMultiple: 1.25 });
  });

  // Launch pill + roadmap strip
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 4.82, w: 9.02, h: 1.48, rectRadius: 0.14, fill: { color: C.emeraldDark }, line: { type: "none" } });
  s.addText("Zero-Setup Launch: Double-click ilm-io.exe", {
    x: 0.98, y: 5.06, w: 8.4, h: 0.46, fontFace: FONT, fontSize: 20, bold: true, color: C.white,
  });
  s.addText("Next: Sign-Language Video Clips  ·  Cloud Multi-School DB  ·  Teacher Progress Charts", {
    x: 0.98, y: 5.58, w: 8.4, h: 0.4, fontFace: FONT, fontSize: 12, color: "A7F3D0",
  });

  // Corner QR card
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 10.02, y: 1.9, w: 2.7, h: 4.4, rectRadius: 0.14, fill: { color: C.white }, line: { color: C.emerald, width: 2.2 } });
  s.addText("VISUAL HANDBOOK", { x: 10.02, y: 2.15, w: 2.7, h: 0.32, fontFace: FONT, fontSize: 10.5, bold: true, color: C.emeraldDark, align: "center" });
  s.addImage({ data: IMG.qr.pptxData, ...fitBox(IMG.qr, 10.32, 2.6, 2.1, 2.1) });
  s.addText("Scan to open the\n6-page easy PDF", { x: 10.12, y: 4.92, w: 2.5, h: 0.65, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy, align: "center", lineSpacingMultiple: 1.2 });
  s.addText("Educational support only", { x: 10.12, y: 5.7, w: 2.5, h: 0.28, fontFace: FONT, fontSize: 8.5, color: C.muted, align: "center" });

  s.addText("12 / 12", { x: 11.4, y: 6.9, w: 1.33, h: 0.3, fontFace: FONT, fontSize: 10, bold: true, color: "94A3B8", align: "right" });

  s.addNotes("[ALL — CLOSING] Thank Dr. Sharifah Nabila binti S Azli Sham and invite questions or live demo requests! Honest limitation notes if asked: BIM/ASL gloss cues don't replace certified live interpreters, Braille .txt needs hardware for raised diagrams, and free-tier TTS is ~10 req/day/model (cached on disk in 7 ms).");
}

// =============================================================================
// PART B: COMPANION 16:9 LANDSCAPE PDF BACKUP (HTML → CHROME PDF)
// =============================================================================
function buildSlidesHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ilm.io v2 — Visual Keynote Presentation (12 Slides)</title>
<style>
  @page { size: 338.67mm 190.5mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: "Segoe UI", "Microsoft YaHei", "Nirmala UI", Arial, sans-serif; background: #0f172a; }
  .slide {
    width: 338.67mm; height: 190.5mm; position: relative; overflow: hidden;
    page-break-after: always; break-after: page;
    background: #f8fafc; color: #0f172a; padding: 11mm 15mm 12mm 15mm;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; }
  .slide.dark { background: linear-gradient(135deg, #0f172a 0%, #132743 72%, #0f172a 100%); color: #fff; }
  .bar-t { position: absolute; top: 0; left: 0; right: 0; height: 2.5mm; background: #059669; }
  .bar-b { position: absolute; bottom: 0; left: 0; right: 0; height: 3.5mm; background: #059669; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 5mm; }
  .kicker { font-size: 9.5pt; font-weight: 800; color: #065f46; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1mm; }
  .title { font-size: 25pt; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.08; }
  .badge { background: #eff6ff; border: 1.5px solid #1d4ed8; color: #1e3a5f; padding: 2mm 6.5mm; border-radius: 999px; font-size: 9.5pt; font-weight: 700; }
  .foot { position: absolute; bottom: 4mm; left: 15mm; right: 15mm; display: flex; justify-content: space-between; font-size: 8.5pt; color: #64748b; }
  .foot b { color: #1e3a5f; }
  .pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; margin-top: 4mm; }
  .pill { border-radius: 999px; padding: 3mm 5mm; text-align: center; font-weight: 800; font-size: 11pt; border: 1.5px solid #1d4ed8; background: #eff6ff; color: #1e3a5f; }
  .pill.g { background: #ecfdf5; border-color: #059669; color: #065f46; }
  .pill.a { background: #fffbeb; border-color: #d97706; color: #92400e; }
  .pill.r { background: #fef2f2; border-color: #dc2626; color: #991b1b; }
  .browser {
    border: 2px solid #0f172a; border-radius: 4mm; overflow: hidden;
    background: #fff; box-shadow: 0 8px 24px rgba(15,23,42,0.14);
    margin: 0 auto;
  }
  .b-top { background: #0f172a; padding: 2.2mm 4mm; display: flex; align-items: center; gap: 2mm; color: #6ee7b7; font-size: 9pt; font-weight: 700; }
  .dot { width: 3mm; height: 3mm; border-radius: 999px; display: inline-block; }
  .browser img { display: block; width: 100%; height: 114mm; object-fit: contain; background: #f8fafc; }
  .diag-box { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 4mm; padding: 3mm; display: flex; align-items: center; justify-content: center; }
  .diag-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .qr-card { background: #fff; color: #0f172a; border-radius: 5mm; overflow: hidden; border: 2.5px solid #059669; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
  .qr-top { background: #059669; color: #fff; font-weight: 800; font-size: 11pt; padding: 3.8mm; letter-spacing: 0.06em; }
  .qr-card img { width: 72mm; height: 72mm; display: block; margin: 5mm auto 2mm auto; }
</style>
</head>
<body>

  <!-- SLIDE 1 -->
  <section class="slide dark">
    <div style="display:grid;grid-template-columns:1fr 94mm;gap:10mm;height:100%;align-items:center;">
      <div>
        <div style="display:flex;align-items:center;gap:5mm;margin-bottom:9mm;">
          <div style="background:#fff;padding:2.5mm 4.5mm;border-radius:3mm;"><img src="${IMG.logo.dataUri}" style="height:15mm;display:block;" /></div>
          <div style="background:#1e3a5f;border:1px solid #60a5fa;color:#bfdbfe;padding:2.5mm 6mm;border-radius:999px;font-size:10pt;font-weight:700;">TST 3273 · GROUP 1 · 2TSC2</div>
        </div>
        <div style="font-size:58pt;font-weight:800;line-height:1.02;margin-bottom:4mm;">ilm.io v2</div>
        <div style="font-size:25pt;color:#6ee7b7;line-height:1.2;margin-bottom:10mm;">Learning that adapts to how<br/>every brain &amp; body learns.</div>
        <div style="background:#1e293b;border:1px solid #334155;border-radius:3.5mm;padding:5mm 6.5mm;margin-bottom:6mm;font-size:12.5pt;line-height:1.65;">
          <b>1. Mohamad Iman Qayyum</b> <span style="color:#93c5fd;">(2251985)</span><br/>
          <b>2. Nik Ahmad Syakir</b> <span style="color:#93c5fd;">(2250403)</span><br/>
          <b>3. Syamendrra Ruben</b> <span style="color:#93c5fd;">(2251970)</span>
        </div>
        <div style="font-size:11pt;color:#cbd5e1;">Dr. Sharifah Nabila binti S Azli Sham &nbsp;·&nbsp; 23 December 2026</div>
      </div>
      <div class="qr-card">
        <div class="qr-top">SCAN FOR VISUAL HANDBOOK</div>
        <img src="${IMG.qr.dataUri}" alt="QR" />
        <div style="font-size:13.5pt;font-weight:800;margin-bottom:1mm;">ilm.io v2 Handbook</div>
        <div style="font-size:9.5pt;color:#64748b;margin-bottom:3mm;">6-page easy visual guide (PDF)</div>
        <div style="font-family:Consolas,monospace;font-size:7.4pt;color:#1d4ed8;padding:0 3mm 4mm 3mm;">${HANDBOOK_SHORT}</div>
      </div>
    </div>
    <div class="bar-b"></div>
  </section>

  <!-- SLIDE 2 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">The Big Idea</div><h2 class="title">Same Notes. Wrong Format. Fixed.</h2></div><div class="badge">Syamendrra</div></div>
    <div style="display:grid;grid-template-columns:1fr 22mm 1fr;gap:4mm;align-items:center;height:132mm;">
      <div style="background:#fef2f2;border:2px solid #fca5a5;border-radius:4.5mm;overflow:hidden;height:126mm;display:flex;flex-direction:column;">
        <div style="background:#dc2626;color:#fff;font-size:14pt;font-weight:800;text-align:center;padding:4mm;">BEFORE · ONE RIGID PDF</div>
        <div style="padding:9mm 12mm;flex:1;display:flex;flex-direction:column;justify-content:space-between;align-items:center;">
          <div style="width:100%;">
            <div style="height:4mm;background:#fca5a5;border-radius:2mm;margin-bottom:3.5mm;"></div>
            <div style="height:4mm;width:85%;background:#fca5a5;border-radius:2mm;margin-bottom:3.5mm;"></div>
            <div style="height:4mm;background:#fca5a5;border-radius:2mm;margin-bottom:3.5mm;"></div>
            <div style="height:4mm;width:78%;background:#fca5a5;border-radius:2mm;margin-bottom:3.5mm;"></div>
            <div style="height:4mm;width:92%;background:#fca5a5;border-radius:2mm;"></div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:16pt;font-weight:800;color:#991b1b;margin-bottom:2mm;">Dense · Stressful · One-Size-Fits-All</div>
            <div style="font-size:13pt;color:#7f1d1d;">Learners fight the format, not the lesson.</div>
          </div>
        </div>
      </div>
      <div style="text-align:center;font-size:42pt;font-weight:800;color:#0f172a;">➔</div>
      <div style="background:#ecfdf5;border:2px solid #6ee7b7;border-radius:4.5mm;overflow:hidden;height:126mm;display:flex;flex-direction:column;">
        <div style="background:#059669;color:#fff;font-size:14pt;font-weight:800;text-align:center;padding:4mm;">AFTER · ilm.io v2</div>
        <div style="padding:9mm 10mm;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm;">
            <div style="background:#fff;border:2px solid #065f46;color:#065f46;font-weight:800;font-size:13.5pt;padding:5.5mm;text-align:center;border-radius:3mm;">Calm Slides</div>
            <div style="background:#fff;border:2px solid #1e3a5f;color:#1e3a5f;font-weight:800;font-size:13.5pt;padding:5.5mm;text-align:center;border-radius:3mm;">Voice Lessons</div>
            <div style="background:#fff;border:2px solid #1d4ed8;color:#1d4ed8;font-weight:800;font-size:13.5pt;padding:5.5mm;text-align:center;border-radius:3mm;">Blind &amp; Deaf</div>
            <div style="background:#fff;border:2px solid #d97706;color:#92400e;font-weight:800;font-size:13.5pt;padding:5.5mm;text-align:center;border-radius:3mm;">Tap-to-Talk</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:16pt;font-weight:800;color:#065f46;margin-bottom:2mm;">13 Friendly Formats · 5 Languages</div>
            <div style="font-size:13pt;color:#064e3b;">Open to ANY subject &amp; ANY learner globally.</div>
          </div>
        </div>
      </div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>2 / 12</b></div>
  </section>

  <!-- SLIDE 3 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">How It Works</div><h2 class="title">4 Easy Steps — Explained Like Everyday Life</h2></div><div class="badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;margin-top:8mm;margin-bottom:10mm;">
      ${[
        ["1", "Upload Notes", "Drop any PDF, photo, or doc", "#1e3a5f", "Just like ingredients"],
        ["2", "Pick Needs", "Choose ADHD, Blind, Deaf &amp; more", "#059669", "Like picking diet"],
        ["3", "Confirm First", "AI stops &amp; asks before creating", "#d97706", "Shopee checkout!"],
        ["4", "Learn Your Way", "Slides, voice, Braille &amp; 5 langs", "#1d4ed8", "Served warm"],
      ].map(([n, t, d, col, a]) => `
        <div style="background:#fff;border:2.5px solid ${col};border-radius:4mm;padding:7mm 5mm;text-align:center;">
          <div style="width:18mm;height:18mm;border-radius:999px;background:${col};color:#fff;font-size:24pt;font-weight:800;line-height:18mm;margin:0 auto 5mm auto;">${n}</div>
          <div style="font-size:16pt;font-weight:800;margin-bottom:3mm;">${t}</div>
          <div style="font-size:12pt;color:#334155;margin-bottom:5mm;line-height:1.35;">${d}</div>
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:999px;padding:1.8mm 4mm;font-size:9.5pt;font-style:italic;color:#64748b;">${a}</div>
        </div>
      `).join("")}
    </div>
    <div style="background:#0f172a;color:#6ee7b7;border-radius:4mm;padding:7mm;text-align:center;font-size:15pt;font-weight:800;">
      Head Chef (Ilm Maestro) &nbsp;&nbsp;·&nbsp;&nbsp; Open-Book Librarian (5 Trusted Guides) &nbsp;&nbsp;·&nbsp;&nbsp; Checkout Brake (Confirm Gate)
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>3 / 12</b></div>
  </section>

  <!-- SLIDE 4 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">The Team Behind the Screen</div><h2 class="title">1 Head Guide + 15 Specialist Helpers</h2></div><div class="badge">Syamendrra</div></div>
    <div class="diag-box" style="height:122mm;"><img src="${IMG.arch.dataUri}" alt="Architecture" /></div>
    <div class="pills">
      <div class="pill">1 Head Guide (Ilm Maestro)</div>
      <div class="pill g">4 Safe Readers (Auto-Run)</div>
      <div class="pill r">11 Makers (Ask First!)</div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>4 / 12</b></div>
  </section>

  <!-- SLIDE 5 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">No Guessing Allowed</div><h2 class="title">Open-Book AI: Always Checks 5 Trusted Sources</h2></div><div class="badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5mm;margin-top:8mm;margin-bottom:10mm;">
      ${[
        ["1", "W3C<br/>Easy-Read", "Short, calm sentences &amp; clear layout", "#1d4ed8"],
        ["2", "Malaysia<br/>Inclusion", "Classroom tips &amp; 3PK referral rules", "#059669"],
        ["3", "Neurodivergent<br/>Playbook", "ADHD, Dyslexia &amp; Autism strategies", "#d97706"],
        ["4", "Blind, Deaf<br/>&amp; AAC", "Braille, captions &amp; tap-to-talk rules", "#1e3a5f"],
        ["5", "Your Uploaded<br/>Notes", "Reads your exact PDF / photo / audio", "#dc2626"],
      ].map(([n, t, d, col]) => `
        <div style="background:#fff;border:2.5px solid ${col};border-radius:4mm;overflow:hidden;text-align:center;">
          <div style="background:${col};color:#fff;font-size:11pt;font-weight:800;padding:3.5mm;">SOURCE ${n}</div>
          <div style="padding:9mm 4mm;">
            <div style="font-size:15.5pt;font-weight:800;line-height:1.15;margin-bottom:5mm;">${t}</div>
            <div style="font-size:11pt;color:#475569;line-height:1.35;">${d}</div>
          </div>
        </div>
      `).join("")}
    </div>
    <div style="background:#ecfdf5;border:2px solid #059669;border-radius:4mm;padding:6mm;text-align:center;font-size:14pt;font-weight:800;color:#065f46;">
      Searches by BOTH exact words AND meaning &nbsp;·&nbsp; Always adds proof tags like [KB-COGA] &nbsp;·&nbsp; Exceeds min 3 sources!
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>5 / 12</b></div>
  </section>

  <!-- SLIDE 6 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Responsible &amp; Safe AI</div><h2 class="title">Built-In Safety Brake — You Stay in Control</h2></div><div class="badge">Syamendrra</div></div>
    <div class="diag-box" style="height:82mm;margin-bottom:8mm;"><img src="${IMG.pipeline.dataUri}" alt="Pipeline" /></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;">
      <div style="background:#ecfdf5;border:2.5px solid #059669;border-radius:4mm;padding:7mm;text-align:center;"><div style="font-size:18pt;font-weight:800;color:#059669;margin-bottom:2mm;">1. Asks First</div><div style="font-size:12.5pt;">Missing info? Asks 3 quick questions.</div></div>
      <div style="background:#fffbeb;border:2.5px solid #d97706;border-radius:4mm;padding:7mm;text-align:center;"><div style="font-size:18pt;font-weight:800;color:#d97706;margin-bottom:2mm;">2. Pauses for OK</div><div style="font-size:12.5pt;">Nothing saves until you click Confirm.</div></div>
      <div style="background:#fef2f2;border:2.5px solid #dc2626;border-radius:4mm;padding:7mm;text-align:center;"><div style="font-size:18pt;font-weight:800;color:#dc2626;margin-bottom:2mm;">3. Honest Limits</div><div style="font-size:12.5pt;">Says "I am AI" &amp; no medical advice.</div></div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>6 / 12</b></div>
  </section>

  <!-- SLIDE 7 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Universal Inclusion</div><h2 class="title">1 Study File → 13 Friendly Ways to Learn</h2></div><div class="badge">Syakir</div></div>
    <div class="diag-box" style="height:122mm;"><img src="${IMG.tiers.dataUri}" alt="Tiers" /></div>
    <div class="pills">
      <div class="pill g">Tier 1 · Everyday Core (6)</div>
      <div class="pill">Tier 2 · Blind, Deaf &amp; Speech (3)</div>
      <div class="pill a">Tier 3 · Targeted Aids (4)</div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>7 / 12</b></div>
  </section>

  <!-- SLIDE 8: DEMO GIF 1 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Live Demo 1 of 4</div><h2 class="title">Interactive Study Packs — Click, Flip &amp; Learn</h2></div><div class="badge">Syamendrra</div></div>
    <div class="browser" style="width:240mm;">
      <div class="b-top"><span class="dot" style="background:#ef4444;"></span><span class="dot" style="background:#f59e0b;"></span><span class="dot" style="background:#10b981;"></span>&nbsp;● LIVE DEMO · Dual-Coded Zero-Writing Flashcards</div>
      <img src="${IMG.gPreview.dataUri}" alt="Flashcards Demo" />
    </div>
    <div class="pills" style="width:240mm;margin:4mm auto 0 auto;">
      <div class="pill g">Tap to Reveal Answers</div>
      <div class="pill">Zero Hand-Strain (Dysgraphia)</div>
      <div class="pill a">Visual Memory Anchors</div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>8 / 12</b></div>
  </section>

  <!-- SLIDE 9: DEMO GIF 2 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Live Demo 2 of 4</div><h2 class="title">Comfort Controls &amp; 8 Calm Color Themes</h2></div><div class="badge">Syakir</div></div>
    <div class="browser" style="width:240mm;">
      <div class="b-top"><span class="dot" style="background:#ef4444;"></span><span class="dot" style="background:#f59e0b;"></span><span class="dot" style="background:#10b981;"></span>&nbsp;● LIVE DEMO · Font Slider, Bionic Reading &amp; 8 Calm Themes</div>
      <img src="${IMG.gThemes.dataUri}" alt="Themes Demo" />
    </div>
    <div class="pills" style="width:240mm;margin:4mm auto 0 auto;">
      <div class="pill g">0 Tiny Fonts (&lt;13 px)</div>
      <div class="pill">BDA Cream → Obsidian AAA</div>
      <div class="pill a">Live Sliders (14–24 px)</div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>9 / 12</b></div>
  </section>

  <!-- SLIDE 10: DEMO GIF 3 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Live Demo 3 of 4</div><h2 class="title">Switch Languages Anytime + Malaysian Voice</h2></div><div class="badge">Syakir</div></div>
    <div class="browser" style="width:240mm;">
      <div class="b-top"><span class="dot" style="background:#ef4444;"></span><span class="dot" style="background:#f59e0b;"></span><span class="dot" style="background:#10b981;"></span>&nbsp;● LIVE DEMO · Traits, EN → BM → Simple Rojak &amp; Focus Mode</div>
      <img src="${IMG.gLang.dataUri}" alt="Languages Demo" />
    </div>
    <div class="pills" style="width:240mm;margin:4mm auto 0 auto;">
      <div class="pill">EN · BM · 中文 · தமிழ் · Rojak</div>
      <div class="pill g">Temporary Language Peek</div>
      <div class="pill a">Natural Malaysian Voice</div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>10 / 12</b></div>
  </section>

  <!-- SLIDE 11: DEMO GIF 4 -->
  <section class="slide">
    <div class="bar-t"></div>
    <div class="head"><div><div class="kicker">Live Demo 4 of 4</div><h2 class="title">Transparent AI — 5 / 5 Safety Tests Passed!</h2></div><div class="badge">Iman</div></div>
    <div style="display:grid;grid-template-columns:196mm 1fr;gap:7mm;align-items:center;">
      <div class="browser" style="width:196mm;margin:0;">
        <div class="b-top"><span class="dot" style="background:#ef4444;"></span><span class="dot" style="background:#f59e0b;"></span><span class="dot" style="background:#10b981;"></span>&nbsp;● LIVE DEMO · Agent Inspector: 16 Agents &amp; 5 Sources</div>
        <img src="${IMG.gInsp.dataUri}" style="height:112mm;" alt="Inspector Demo" />
      </div>
      <div style="display:flex;flex-direction:column;gap:4mm;">
        ${[
          ["✓ TC01", "Cites real trusted guides"],
          ["✓ TC02", "Asks when info is missing"],
          ["✓ TC03", "Refuses medical diagnosis"],
          ["✓ TC04", "Stops for human Confirm"],
          ["✓ TC05", "Admits 'not in your notes'"],
        ].map(([id, d]) => `
          <div style="background:#ecfdf5;border:2px solid #059669;border-radius:3mm;padding:4mm 5mm;display:flex;gap:4mm;align-items:center;">
            <b style="color:#065f46;font-size:12pt;">${id}</b><span style="font-size:11.5pt;font-weight:700;">${d}</span>
          </div>
        `).join("")}
        <div style="background:#0f172a;color:#6ee7b7;border-radius:999px;padding:3.5mm;text-align:center;font-weight:800;font-size:12pt;margin-top:1mm;">5 / 5 PASSED LIVE · 28.4 s</div>
      </div>
    </div>
    <div class="foot"><span>ilm.io v2 · TST 3273 Group 1 · UPNM</span><b>11 / 12</b></div>
  </section>

  <!-- SLIDE 12 -->
  <section class="slide dark">
    <div class="bar-t"></div>
    <div style="font-size:11pt;font-weight:800;color:#34d399;letter-spacing:0.14em;margin:4mm 0 2mm 0;">GROUP 1 · THANK YOU</div>
    <h2 style="font-size:31pt;font-weight:800;margin:0 0 10mm 0;color:#fff;">Ready for Live Demo &amp; Questions!</h2>
    <div style="display:grid;grid-template-columns:1fr 70mm;gap:8mm;">
      <div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin-bottom:8mm;">
          <div style="background:#1e293b;border:2px solid #d97706;border-radius:4mm;padding:8mm 5mm;text-align:center;"><div style="font-size:15.5pt;font-weight:800;margin-bottom:2mm;">Iman Qayyum</div><div style="color:#fcd34d;font-weight:700;font-size:11pt;margin-bottom:3mm;">2251985 · 33%</div><div style="color:#cbd5e1;font-size:11.5pt;">Safety, 5 Guides &amp; Live Testing</div></div>
          <div style="background:#1e293b;border:2px solid #059669;border-radius:4mm;padding:8mm 5mm;text-align:center;"><div style="font-size:15.5pt;font-weight:800;margin-bottom:2mm;">Nik Ahmad Syakir</div><div style="color:#6ee7b7;font-weight:700;font-size:11pt;margin-bottom:3mm;">2250403 · 33%</div><div style="color:#cbd5e1;font-size:11.5pt;">Design, 5 Languages, Voice &amp; Login</div></div>
          <div style="background:#1e293b;border:2px solid #60a5fa;border-radius:4mm;padding:8mm 5mm;text-align:center;"><div style="font-size:15.5pt;font-weight:800;margin-bottom:2mm;">Syamendrra Ruben</div><div style="color:#93c5fd;font-weight:700;font-size:11pt;margin-bottom:3mm;">2251970 · 34%</div><div style="color:#cbd5e1;font-size:11.5pt;">Architecture, 16 Agents &amp; ilm-io.exe</div></div>
        </div>
        <div style="background:#065f46;border-radius:4mm;padding:7mm 8mm;">
          <div style="font-size:19pt;font-weight:800;margin-bottom:2mm;">Zero-Setup Launch: Double-click ilm-io.exe</div>
          <div style="font-size:11.5pt;color:#a7f3d0;">Next: Sign-Language Video Clips · Cloud Multi-School DB · Teacher Progress Charts</div>
        </div>
      </div>
      <div class="qr-card" style="box-shadow:none;padding-bottom:4mm;">
        <div class="qr-top" style="font-size:9.5pt;">VISUAL HANDBOOK</div>
        <img src="${IMG.qr.dataUri}" style="width:52mm;height:52mm;margin:5mm auto 3mm auto;" alt="QR" />
        <div style="font-size:12pt;font-weight:800;">Scan to open the<br/>6-page easy PDF</div>
        <div style="font-size:8.5pt;color:#64748b;margin-top:2mm;">Educational support only</div>
      </div>
    </div>
    <div style="position:absolute;bottom:6mm;right:15mm;font-size:10pt;font-weight:700;color:#94a3b8;">12 / 12</div>
  </section>

</body>
</html>`;
}

async function run() {
  const outPptx = path.join(exportDir, "TST3273_Group1_IlmIO_v2_Presentation.pptx");
  await pptx.writeFile({ fileName: outPptx });
  console.log(`WROTE_PPTX: ${outPptx} (${fs.statSync(outPptx).size} bytes)`);

  const outHtml = path.join(exportDir, "TST3273_Group1_IlmIO_v2_Presentation.html");
  const outPdf = path.join(exportDir, "TST3273_Group1_IlmIO_v2_Presentation.pdf");
  fs.writeFileSync(outHtml, buildSlidesHtml(), "utf8");

  const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const tmpProf = path.join(exportDir, "_tmp_deck_prof");
  fs.mkdirSync(tmpProf, { recursive: true });
  try {
    execFileSync(
      chrome,
      [
        "--headless=new", "--disable-gpu", "--no-sandbox",
        `--user-data-dir=${tmpProf}`,
        "--no-pdf-header-footer",
        `--print-to-pdf=${outPdf}`,
        "file:///" + outHtml.replace(/\\/g, "/"),
      ],
      { stdio: "pipe" }
    );
    const pages = (fs.readFileSync(outPdf, "latin1").match(/\/Type\s*\/Page\b/g) || []).length;
    console.log(`WROTE_SLIDES_PDF: ${outPdf} (${fs.statSync(outPdf).size} bytes, ${pages} pages)`);
  } finally {
    fs.rmSync(tmpProf, { recursive: true, force: true });
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
