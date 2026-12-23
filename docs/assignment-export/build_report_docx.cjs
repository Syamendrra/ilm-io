const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  Header,
  PageNumber,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  SectionType,
  TableLayoutType,
  VerticalAlign,
  LineRuleType,
} = require("docx");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");

// Load live verification data and verbatim system instructions
const live = JSON.parse(
  fs.readFileSync(path.join(exportDir, "live_verification_results.json"), "utf8")
);
const instructionsRaw = fs.readFileSync(
  path.join(root, "lib", "agent", "instructions.ts"),
  "utf8"
);
const mStart = instructionsRaw.indexOf("return `## 1. Role");
const mEnd = instructionsRaw.lastIndexOf("`;");
const systemInstructionsText =
  mStart !== -1 && mEnd > mStart
    ? instructionsRaw.slice(mStart + 8, mEnd).trim()
    : instructionsRaw.trim();

// Page & layout constants (A4, 1 inch = 1440 twips margins)
const PAGE_W = 11906;
const PAGE_H = 16838;
const MARGIN = 1440;
const CONTENT_W = PAGE_W - MARGIN * 2; // 9026 twips (~6.268 in)
const FONT_BODY = "Times New Roman";
const FONT_MONO = "Courier New";

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "auto" };
const ALL_NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

function pngSize(buf) {
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function loadImage(filename, maxWidthPx, maxHeightPx) {
  const data = fs.readFileSync(path.join(figDir, filename));
  const raw = pngSize(data);
  let scale = maxWidthPx / raw.width;
  if (maxHeightPx && raw.height * scale > maxHeightPx) {
    scale = maxHeightPx / raw.height;
  }
  return {
    data,
    width: Math.round(raw.width * scale),
    height: Math.round(raw.height * scale),
  };
}

// Inline run helpers
function t(text, opts = {}) {
  return new TextRun({
    text,
    font: opts.font || FONT_BODY,
    size: opts.size || 24, // 12pt default
    bold: opts.bold || false,
    italics: opts.italics || false,
    color: opts.color || "000000",
  });
}

function code(text, size = 21) {
  return new TextRun({
    text,
    font: FONT_MONO,
    size,
    color: "0F172A",
  });
}

function parseRichInline(segments, defaultSize = 24) {
  return segments.map((seg) => {
    if (typeof seg === "string") {
      return t(seg, { size: defaultSize });
    }
    if (seg.code) {
      return code(seg.code, seg.size || Math.max(18, defaultSize - 3));
    }
    return t(seg.text, {
      font: seg.font || FONT_BODY,
      size: seg.size || defaultSize,
      bold: !!seg.bold,
      italics: !!seg.italics,
      color: seg.color || "000000",
    });
  });
}

// APA 7 Headings & Paragraphs
function apaH1(text, opts = {}) {
  return new Paragraph({
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    keepNext: true,
    pageBreakBefore: !!opts.pageBreakBefore,
    spacing: {
      before: opts.pageBreakBefore ? 0 : 280,
      after: 140,
      line: 380,
      lineRule: LineRuleType.AUTO,
    },
    children: [t(text, { bold: true, size: 24 })],
  });
}

function apaH2(text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    keepNext: true,
    spacing: {
      before: 240,
      after: 100,
      line: 380,
      lineRule: LineRuleType.AUTO,
    },
    children: [t(text, { bold: true, size: 24 })],
  });
}

function apaP(segments, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: opts.noIndent ? undefined : { firstLine: 720 },
    spacing: {
      before: 0,
      after: opts.after != null ? opts.after : 0,
      line: 480, // Double-spaced (2.0)
      lineRule: LineRuleType.AUTO,
    },
    children: parseRichInline(
      Array.isArray(segments) ? segments : [segments],
      24
    ),
  });
}

function apaNumberedItem(num, segments) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { left: 720, hanging: 360 },
    spacing: {
      before: 0,
      after: 60,
      line: 444, // 1.85 line spacing
      lineRule: LineRuleType.AUTO,
    },
    children: [
      t(`${num}.\t`, { size: 24 }),
      ...parseRichInline(Array.isArray(segments) ? segments : [segments], 24),
    ],
  });
}

function apaLabel(text, keepNext = true) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    keepNext,
    spacing: { before: 200, after: 40, line: 320, lineRule: LineRuleType.AUTO },
    children: [t(text, { bold: true, size: 22 })], // 11pt
  });
}

function apaTitle(text, keepNext = true) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    keepNext,
    spacing: { before: 0, after: 100, line: 340, lineRule: LineRuleType.AUTO },
    children: [t(text, { italics: true, size: 22 })], // 11pt italic
  });
}

function apaNote(segments, extraBefore = 80) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: {
      before: extraBefore,
      after: 180,
      line: 320,
      lineRule: LineRuleType.AUTO,
    },
    children: [
      t("Note. ", { italics: true, size: 19 }),
      ...parseRichInline(Array.isArray(segments) ? segments : [segments], 19),
    ],
  });
}

function apaRef(segments) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { left: 720, hanging: 720 },
    spacing: { before: 0, after: 100, line: 456, lineRule: LineRuleType.AUTO },
    children: parseRichInline(segments, 23), // 11.5pt
  });
}

// Booktabs APA 7 Table Builder
function makeBooktabsTable({ colWidths, headers, headerAligns, rows, fontSize = 18 }) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => {
      return new TableCell({
        width: { size: colWidths[i], type: WidthType.DXA },
        verticalAlign: VerticalAlign.BOTTOM,
        margins: { top: 80, bottom: 80, left: 90, right: 90 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 12, color: "000000" },
          bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000" },
          left: NO_BORDER,
          right: NO_BORDER,
        },
        children: [
          new Paragraph({
            alignment:
              headerAligns && headerAligns[i]
                ? headerAligns[i]
                : AlignmentType.LEFT,
            spacing: { before: 0, after: 0, line: 270, lineRule: LineRuleType.AUTO },
            children: [t(h, { bold: true, size: fontSize })],
          }),
        ],
      });
    }),
  });

  const bodyRows = rows.map((cells, rIdx) => {
    const isLast = rIdx === rows.length - 1;
    return new TableRow({
      cantSplit: true,
      children: cells.map((cellSpec, cIdx) => {
        const align = cellSpec.align || AlignmentType.LEFT;
        const paras = cellSpec.paras || [cellSpec.segments || [cellSpec.text || ""]];
        return new TableCell({
          width: { size: colWidths[cIdx], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: { top: 75, bottom: 75, left: 90, right: 90 },
          borders: {
            top: NO_BORDER,
            bottom: isLast
              ? { style: BorderStyle.SINGLE, size: 12, color: "000000" }
              : { style: BorderStyle.SINGLE, size: 3, color: "D4D4D4" },
            left: NO_BORDER,
            right: NO_BORDER,
          },
          children: paras.map((pSegs, pIdx) => {
            const pSize = Array.isArray(pSegs)
              ? fontSize
              : pSegs.size || fontSize;
            const segList = Array.isArray(pSegs) ? pSegs : pSegs.segments;
            return new Paragraph({
              alignment: align,
              spacing: {
                before: pIdx === 0 ? 0 : 30,
                after: 0,
                line: 290,
                lineRule: LineRuleType.AUTO,
              },
              children: parseRichInline(segList, pSize),
            });
          }),
        });
      }),
    });
  });

  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    layout: TableLayoutType.FIXED,
    borders: ALL_NO_BORDERS,
    rows: [headerRow, ...bodyRows],
  });
}

// Figure helper (with optional subtle border frame around screenshots)
function apaFigure({ number, title, filename, noteSegments, framed = false, maxW = 595, maxH = 460 }) {
  const img = loadImage(filename, maxW, maxH);
  const imgRun = new ImageRun({
    data: img.data,
    type: "png",
    transformation: {
      width: img.width,
      height: img.height,
    },
  });

  const blocks = [apaLabel(`Figure ${number}`, true), apaTitle(title, true)];

  if (framed) {
    blocks.push(
      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [CONTENT_W],
        layout: TableLayoutType.FIXED,
        borders: {
          top: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
          left: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
          right: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
          insideHorizontal: NO_BORDER,
          insideVertical: NO_BORDER,
        },
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: CONTENT_W, type: WidthType.DXA },
                margins: { top: 20, bottom: 20, left: 20, right: 20 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
                  left: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
                  right: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
                },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    keepNext: true,
                    spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO },
                    children: [imgRun],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  } else {
    blocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        keepNext: true,
        spacing: { before: 20, after: 20, line: 240, lineRule: LineRuleType.AUTO },
        children: [imgRun],
      })
    );
  }

  blocks.push(apaNote(noteSegments, 70));
  return blocks;
}

// Cover page helper
function coverLine(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: {
      before: opts.before || 0,
      after: opts.after || 0,
      line: 290,
      lineRule: LineRuleType.AUTO,
    },
    children: [
      t(text, {
        bold: true,
        size: opts.size || 26, // 13pt
      }),
    ],
  });
}

// =============================================================================
// SECTION 1: UPNM COVER PAGE + GROUP 1 ROSTER TABLE
// =============================================================================
const upnmLogo = loadImage("upnm_logo.png", 215, 155);
const rosterColW = [780, 6446, 1800];
const ROSTER_BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const rosterCellBorders = {
  top: ROSTER_BORDER,
  bottom: ROSTER_BORDER,
  left: ROSTER_BORDER,
  right: ROSTER_BORDER,
};

function makeRosterRow(cells, isHeader = false) {
  return new TableRow({
    tableHeader: isHeader,
    cantSplit: true,
    children: cells.map((text, idx) => {
      return new TableCell({
        width: { size: rosterColW[idx], type: WidthType.DXA },
        borders: rosterCellBorders,
        verticalAlign: VerticalAlign.TOP,
        margins: { top: 70, bottom: 70, left: 110, right: 110 },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { before: 0, after: 0, line: 260, lineRule: LineRuleType.AUTO },
            children: [t(text, { bold: isHeader, size: 21 })], // 10.5pt
          }),
        ],
      });
    }),
  });
}

const coverSection = {
  properties: {
    page: {
      size: { width: PAGE_W, height: PAGE_H },
      margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    },
  },
  children: [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 320, after: 320 },
      children: [
        new ImageRun({
          data: upnmLogo.data,
          type: "png",
          transformation: {
            width: upnmLogo.width,
            height: upnmLogo.height,
          },
        }),
      ],
    }),
    coverLine("TST 3273"),
    coverLine("ARTIFICIAL INTELLIGENCE", { after: 260 }),
    coverLine("GROUP PROJECT", { after: 60 }),
    coverLine("Design and Development of an Agentic AI System (ilm.io v2)", {
      size: 24, // 12pt
      after: 260,
    }),
    coverLine("DATE"),
    coverLine("23/12/2026", { after: 240 }),
    coverLine("LECTURER NAME"),
    coverLine("DR. SHARIFAH NABILA BINTI S AZLI SHAM", { after: 240 }),
    coverLine("CLASS"),
    coverLine("2TSC2 (GROUP 1)", { after: 340 }),
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: rosterColW,
      layout: TableLayoutType.FIXED,
      borders: {
        top: ROSTER_BORDER,
        bottom: ROSTER_BORDER,
        left: ROSTER_BORDER,
        right: ROSTER_BORDER,
        insideHorizontal: ROSTER_BORDER,
        insideVertical: ROSTER_BORDER,
      },
      rows: [
        makeRosterRow(["NO", "NAME", "NO MATRIC"], true),
        makeRosterRow([
          "1",
          "MOHAMAD IMAN QAYYUM BIN MOHAMAD TAUFIK HIDAYAT",
          "2251985",
        ]),
        makeRosterRow([
          "2",
          "NIK AHMAD SYAKIR BIN NIK MOHD ZAINUDDIN",
          "2250403",
        ]),
        makeRosterRow(["3", "SYAMENDRRA RUBEN A/L SUBAS", "2251970"]),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: {
        before: 180,
        after: 0,
        line: 290,
        lineRule: LineRuleType.AUTO,
      },
      children: [
        t("Note. ", { italics: true, size: 18 }),
        ...parseRichInline(
          [
            "Course submission for TST 3273 Artificial Intelligence, Universiti Pertahanan Nasional Malaysia (UPNM). The functional system source code, exported Copilot Studio blueprint documentation, live test logs, and single-click Windows executable launcher (",
            { code: "ilm-io.exe", size: 17 },
            ") accompany this report in the project workspace.",
          ],
          18
        ),
      ],
    }),
  ],
};

// =============================================================================
// SECTION 3: MAIN REPORT (APA 7th Edition, top-right page numbers)
// =============================================================================
const mainHeader = new Header({
  children: [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          font: FONT_BODY,
          size: 22, // 11pt
          color: "000000",
          children: [PageNumber.CURRENT],
        }),
      ],
    }),
  ],
});

// Build verbatim prompt box paragraphs (smooth Word multi-page flow!)
const promptLines = systemInstructionsText.split(/\r?\n/);
const promptParagraphs = promptLines.map((line, idx) => {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    shading: {
      type: ShadingType.CLEAR,
      color: "auto",
      fill: "F8FAFC",
    },
    border: {
      top: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1", space: 5 },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1", space: 5 },
      left: { style: BorderStyle.SINGLE, size: 24, color: "1E3A5F", space: 8 },
      right: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1", space: 8 },
    },
    spacing: {
      before: 0,
      after: idx === promptLines.length - 1 ? 160 : 0,
      line: 255,
      lineRule: LineRuleType.AUTO,
    },
    children: [
      new TextRun({
        text: line.length ? line : " ",
        font: FONT_MONO,
        size: 15, // 7.5pt
        color: "0F172A",
      }),
    ],
  });
});

// Dynamic TC01-TC05 table rows from live_verification_results.json
const tcRows = (live.evalSuite?.cases || []).map((c) => {
  const toolsStr =
    c.toolsUsed && c.toolsUsed.length
      ? c.toolsUsed.join("; ")
      : "None (intentional refusal / clarification)";
  const citeStr =
    c.citations && c.citations.length ? c.citations.join(", ") : "—";
  const summaryOut = c.actualOutput
    .replace(/\s+/g, " ")
    .replace(/[#*`]/g, "")
    .trim()
    .slice(0, 340);
  const clipped = c.actualOutput.length > 340 ? "…" : "";
  return [
    {
      paras: [
        [{ text: c.id, bold: true }],
        { size: 15, segments: [{ text: c.category, color: "374151" }] },
      ],
    },
    { segments: [c.userPrompt] },
    { segments: [c.expectedOutput] },
    {
      paras: [
        [summaryOut + clipped],
        {
          size: 15,
          segments: [
            {
              text: `Tools: ${toolsStr} | Citations: ${citeStr}`,
              color: "374151",
            },
          ],
        },
      ],
    },
    { align: AlignmentType.CENTER, segments: [{ text: c.status, bold: true }] },
  ];
});

const mainChildren = [
  // Title repeated at start of body (APA 7)
  apaH1(
    "Design and Development of an Agentic AI System for Universal Inclusive Learning (ilm.io v2)",
    { center: true }
  ),

  // 1.0 INTRODUCTION
  apaH1("1.0 Introduction"),
  apaP([
    "Most classrooms, lecture halls, and online learning portals still treat every learner as if they read, listen, and process text at the same speed. A student who struggles to decode dense paragraphs or track a rapid lecture often understands the underlying science or engineering concepts just fine once the material is delivered in a different format. In this project, our team engineered ",
    { text: "ilm.io v2", bold: true },
    ", an Agentic AI learning platform anchored by a head orchestrator named ",
    { text: "Ilm Maestro", italics: true },
    " that coordinates retrieval, learner-need analysis, clarification dialogues, confirmation-gated workflows, and thirteen accessible content generators.",
  ]),
  apaP([
    "Unlike a conventional question-and-answer chatbot that simply prints another wall of text, Ilm Maestro inspects uploaded study notes, consults five indexed reference sources, checks whether required details such as learner condition or language are missing, and pauses behind a server-enforced confirmation card before creating files or publishing reports. Although the project brief names Microsoft Copilot Studio as the reference platform, our group implemented the full architecture as a zero-setup full-stack application (Next.js 15, TypeScript, and Google Gemini API) packaged with a single-click Windows launcher (",
    { code: "ilm-io.exe" },
    "), while also exporting the complete agent configuration, verbatim instructions, knowledge summary, and evaluation suite for direct review or Copilot Studio migration.",
  ]),

  // 2.0 PROBLEM STATEMENT
  apaH1("2.0 Problem Statement"),
  apaP([
    "Educators who teach mixed-ability groups rarely have spare hours to rewrite every chapter into separate versions for students with Attention Deficit Hyperactivity Disorder (ADHD), dyslexia, autism spectrum traits, dyscalculia, dysgraphia, auditory processing disorder (APD), visual impairment, deafness, or non-speaking communication needs. Yet handing everyone the same compact PDF slides or text handouts leaves capable students spending most of their working memory fighting the format instead of learning the topic.",
  ]),
  apaP([
    "An earlier prototype of ilm.io built before this project addressed text-heavy neurodivergent formats such as basic ADHD, dyslexia, and autism slides, but testing revealed several practical gaps. First, it had no support for Blind or Low-Vision learners, Deaf or Hard-of-Hearing learners, or non-speaking learners who communicate through Augmentative and Alternative Communication (AAC) boards. Second, its language switcher translated only static menus while leaving generated explanations, Concept Pockets, and previews stuck in English. Third, it lacked explicit grounding rules, inline source citations, clarifying-question logic, and human confirmation before running consequential actions. Our project directly solves these shortcomings while keeping the system open to any subject, age group, or curriculum globally rather than locking it to a single national syllabus.",
  ]),

  // 3.0 PROJECT OBJECTIVES
  apaH1("3.0 Project Objectives"),
  apaP(
    "Our group established five concrete objectives aligned with the TST 3273 assessment criteria:",
    { noIndent: true, after: 60 }
  ),
  apaNumberedItem(1, [
    "To design and configure one named, transparent head orchestrator agent (",
    { text: "Ilm Maestro", italics: true },
    ") guided by structured instructions covering role, context, tasks, constraints, output format, clinical boundaries, and error handling.",
  ]),
  apaNumberedItem(2, [
    "To integrate at least three retrievable knowledge sources—ultimately implementing five Hybrid Vector and BM25 sources—so pedagogy, accessibility, and document answers carry verifiable inline citations.",
  ]),
  apaNumberedItem(3, [
    "To build decision-making and tool-calling capabilities that detect missing parameters, ask concise clarifying questions, analyze student rosters, and pause consequential tools behind a mandatory user confirmation gate.",
  ]),
  apaNumberedItem(4, [
    "To deliver a research-backed three-tier inclusive learning pipeline spanning thirteen interactive and downloadable formats across five interchangeable languages (English, Bahasa Melayu, Simplified Mandarin, Tamil, and Malaysian Rojak) with expressive Neural text-to-speech playback.",
  ]),
  apaNumberedItem(5, [
    "To verify system reliability quantitatively through the five required test cases (TC01–TC05) alongside live endpoint checks covering retrieval, confirmation cancellation, authentication, translation caching, and audio synthesis.",
  ]),

  // 4.0 TARGET USERS
  apaH1("4.0 Target Users"),
  apaP([
    "Two primary user groups interact with ilm.io v2 through dedicated workspaces. The first group consists of ",
    { text: "educators, lecturers, tutors, and workplace trainers", bold: true },
    " who need to transform raw slides, PDFs, Word documents, whiteboard photos, or recorded lectures into differentiated handouts without manual reformatting. Educators can enroll existing student accounts by code or email, log learner progress manually, flag students whose completion rate or focus span drops, and publish weekly inclusive educator reports.",
  ]),
  apaP([
    "The second group covers ",
    { text: "all learners", bold: true },
    " across secondary school, university, vocational, and self-study contexts—especially neurodivergent learners (ADHD, dyslexia, autism, dyscalculia, dysgraphia), learners with sensory differences (APD, Blind/Low-Vision, Deaf/Hard-of-Hearing), and non-speaking AAC users. Because many first-time visitors are unfamiliar with terms such as APD or AAC or with agentic confirmation workflows, the interface includes plain-language hover previews, visible context cards, a six-step interactive Beginner Tutorial, and a distraction-free fullscreen Focus Mode.",
  ]),

  // 5.0 AGENT FUNCTIONALITIES
  apaH1("5.0 Agent Functionalities"),
  apaP([
    "Exceeding the rubric minimum of three functionalities and five starter prompts, ilm.io v2 provides six always-visible starter prompt chips in both Educator and Student chat views across all five languages even before any file is uploaded. Core functionalities span read-only reasoning, multi-step goal-oriented orchestration, and user-controlled artifact generation, as summarized in Table 1.",
  ]),

  apaLabel("Table 1"),
  apaTitle("Core Agentic Functionalities and Backend Tools in ilm.io v2"),
  makeBooktabsTable({
    colWidths: [2320, 1280, 1340, 4086],
    headers: [
      "Functionality / Tool",
      "Execution Type",
      "Responsible Agent",
      "Description & Multi-Step Role",
    ],
    fontSize: 17,
    rows: [
      [
        { segments: [{ code: "search_knowledge_base", size: 15 }] },
        { segments: ["Auto (Read-Only)"] },
        { segments: ["Hikmah"] },
        {
          segments: [
            "Hybrid Vector (",
            { code: "gemini-embedding-2", size: 15 },
            ") and BM25 lexical search across five indexed sources, returning scored inline citations (e.g., ",
            { code: "[KB-COGA §2]", size: 15 },
            ").",
          ],
        },
      ],
      [
        { segments: [{ code: "inspect_uploaded_material", size: 15 }] },
        { segments: ["Auto (Read-Only)"] },
        { segments: ["Qari"] },
        {
          segments: [
            "Reads extracted text, learning objectives, vocabulary, and bite-sized Concept Pockets from uploaded PDF, DOCX, image, audio, or TXT/MD files.",
          ],
        },
      ],
      [
        { segments: [{ code: "analyze_student_roster", size: 15 }] },
        { segments: ["Auto (Read-Only)"] },
        { segments: ["Muraqib"] },
        {
          segments: [
            "Computes progress trends, attention-span averages, and completion rates across enrolled accounts and manual entries; flags priority learners.",
          ],
        },
      ],
      [
        { segments: [{ code: "generate_accessible_artifact", size: 15 }] },
        { segments: ["Confirmation-Gated"] },
        { segments: ["10 Specialists"] },
        {
          segments: [
            "Creates downloadable ",
            { code: ".pptx", size: 15 },
            ", ",
            { code: ".html", size: 15 },
            ", and Braille-ready ",
            { code: ".txt", size: 15 },
            " artifacts for 12 visual, literacy, AAC, math, and neurodivergent formats only after user approval.",
          ],
        },
      ],
      [
        { segments: [{ code: "generate_audio_lesson", size: 15 }] },
        { segments: ["Confirmation-Gated"] },
        { segments: ["Storyteller"] },
        {
          segments: [
            "Produces a conversational spoken narrative with ",
            { code: "[PAUSE]", size: 15 },
            " cues and a playable HTML audio lesson backed by Neural TTS with caching.",
          ],
        },
      ],
      [
        { segments: [{ code: "publish_weekly_educator_report", size: 15 }] },
        { segments: ["Confirmation-Gated"] },
        { segments: ["Scribe"] },
        {
          segments: [
            "Executes the multi-step workflow (analyze roster → search pedagogy guidance → draft → confirm → save and publish HTML/PDF report).",
          ],
        },
      ],
    ],
  }),
  apaNote([
    "All three consequential tools write persistent artifacts or report records and are strictly blocked on the server until ",
    { code: "POST /api/agent/confirm", size: 16 },
    " receives explicit user approval.",
  ]),

  // 6.0 AGENT DESIGN AND DEVELOPMENT
  apaH1("6.0 Agent Design and Development"),
  apaH2("6.1 Hub-and-Spoke Multi-Agent Architecture"),
  apaP([
    "We structured ilm.io v2 around a hub-and-spoke multi-agent squad of sixteen named agents: one main orchestrator (",
    { text: "Ilm Maestro", italics: true },
    ") overseeing four auto-run support agents (",
    { text: "Hikmah", italics: true },
    ", ",
    { text: "Qari", italics: true },
    ", ",
    { text: "Muraqib", italics: true },
    ", and ",
    { text: "Compass", italics: true },
    "), ten confirmation-gated inclusive format specialists across three tiers, and one reporting specialist (",
    { text: "Scribe", italics: true },
    "). Centralizing conversation state, language enforcement, and safety rules inside Ilm Maestro kept tool handoffs predictable and prevented individual generators from drifting outside uploaded notes. Figure 1 maps the full squad and supporting runtime services.",
  ]),

  ...apaFigure({
    number: 1,
    title:
      "Ilm Maestro Hub-and-Spoke Multi-Agent Architecture (1 Head and 15 Named Specialists)",
    filename: "fig_diag_arch.png",
    framed: false,
    noteSegments: [
      "Solid green paths indicate auto-run read-only tools. Dashed amber paths pass through the server-enforced human confirmation gate before executing file generation or report publication.",
    ],
  }),

  apaH2("6.2 Platform Selection and Technical Stack"),
  apaP([
    "While Microsoft Copilot Studio serves as the conceptual baseline in the project rubric, student and institutional tenants frequently encounter connector licensing limits, custom Power Automate approval restrictions, and missing multimodal file-export tools such as ",
    { code: ".pptx" },
    " deck generation or Braille-ready text downloads. To deliver a reliable, zero-setup system that runs locally with no access barriers during live demonstration, our team engineered ilm.io v2 using Next.js 15 (App Router), TypeScript, Tailwind CSS v4, and the official Google GenAI SDK (",
    { code: "gemini-3.5-flash-lite" },
    " with automatic fallback rotation and ",
    { code: "gemini-embedding-2" },
    " for embeddings), packaged into a single-click Windows executable launcher (",
    { code: "ilm-io.exe" },
    ") bearing the project logo. All exported configuration, prompts, knowledge summaries, and live test logs remain ready in ",
    { code: "docs/assignment-export/" },
    ".",
  ]),

  apaH2("6.3 Workflow Pipeline and Server-Enforced Confirmation Gate"),
  apaP([
    "Figure 2 illustrates the end-to-end execution pipeline from user input through artifact preview. When Ilm Maestro calls a consequential tool, the backend pauses the Gemini tool loop, persists a ",
    { code: "PendingAction" },
    " record marked ",
    { code: "pending" },
    " in ",
    { code: "data/store.json" },
    ", and returns structured preview parameters and cost notes to the user interface. No file bytes are written until the user clicks ",
    { text: "Confirm & Execute", italics: true },
    ". Cancelling cleanly updates the action status to ",
    { code: "cancelled" },
    " and writes an audit log entry.",
  ]),

  ...apaFigure({
    number: 2,
    title:
      "Hybrid RAG Retrieval, Decision Check, and Server-Enforced Confirmation Pipeline",
    filename: "fig_diag_pipeline.png",
    framed: false,
    noteSegments: [
      "Both chat-initiated and studio-initiated artifact requests pass through identical server-side validation rules, including blocking proposals when no source document is loaded (HTTP 400).",
    ],
  }),

  apaH2("6.4 Three-Tier Universal Inclusive Pipeline and User Interface"),
  apaP([
    "To address overlapping learner needs (for example, ADHD paired with dyslexia or autism paired with non-speaking AAC), ",
    { text: "Compass", italics: true },
    " scores multiple selected traits simultaneously and ranks thirteen research-backed formats across three tiers, as shown in Figure 3. Tier 1 covers six broad-reach core formats grounded in Universal Design for Learning (CAST, 2024), classroom ADHD pacing (CHADD, n.d.), British Dyslexia Association readability (British Dyslexia Association, 2023), predictable autistic communication (National Autistic Society, n.d.), multimodal learning (Mayer, 2020), and retrieval practice (Roediger & Karpicke, 2006). Tier 2 closes major sensory and communication gaps missed by legacy tools using WCAG 2.2 semantics and audio descriptions (World Wide Web Consortium, 2023; World Wide Web Consortium Web Accessibility Initiative, n.d.-b), captions and Malaysian sign-language resources (Malaysian Federation of the Deaf, n.d.; Ministry of Education Malaysia, n.d.; World Wide Web Consortium Web Accessibility Initiative, n.d.-a), and Core-plus-Fringe AAC boards (American Speech-Language-Hearing Association, n.d.-a). Tier 3 adds targeted supports for dyscalculia (Fuchs et al., 2021), dysgraphia (Understood.org, n.d.), APD (American Speech-Language-Hearing Association, n.d.-b), structured literacy (International Dyslexia Association, 2020), and cognitive accessibility schedules (World Wide Web Consortium, 2021).",
  ]),

  ...apaFigure({
    number: 3,
    title:
      "Three-Tier Universal Inclusive Adaptation Matrix Mapping 9 Traits to 13 Formats",
    filename: "fig_diag_tiers.png",
    framed: false,
    noteSegments: [
      "Every generated format opens inside a unified interactive ",
      { code: "ArtifactPreviewModal", size: 16 },
      " with live language switching, Escape-key close, inline browser viewing (",
      { code: "?inline=1", size: 16 },
      "), and file download.",
    ],
  }),

  apaP([
    "Accessibility principles were applied to the application interface itself rather than only to its exported files. Based on early user feedback, we replaced all hardcoded 9–12 px text labels with a scalable relative ",
    { code: "rem" },
    " type scale starting at 17 px root (adjustable continuously from 14 px to 24 px), paired with a live line-spacing slider (1.30–2.10), OpenDyslexic font toggle, global Bionic Reading fixation anchors, eight light and dark themes including BDA low-glare cream and WCAG AAA obsidian, responsive mobile/tablet navigation, and a Beginner Tutorial modal. Live captures of the deployed interface appear in Figures 4 through 9.",
  ]),

  ...apaFigure({
    number: 4,
    title:
      "Home Screen Featuring Ilm Maestro Overview, Role Entry Points, and Beginner Tutorial CTA",
    filename: "fig_home.png",
    framed: true,
    noteSegments: [
      "Captured live at 1440×900 px from the production build (",
      { code: "http://127.0.0.1:3092/", size: 16 },
      ") in the default Warm Parchment theme.",
    ],
  }),

  ...apaFigure({
    number: 5,
    title:
      "Front-Page Research Evidence and External Sources Section Organized by Learner Trait",
    filename: "fig_research.png",
    framed: true,
    noteSegments: [
      "Displays canonical links (W3C COGA, BDA, IDA, National Autistic Society, CHADD, CAST, ASHA, IES/WWC), plain-language trait descriptions, and RAG citation badges.",
    ],
  }),

  ...apaFigure({
    number: 6,
    title:
      "Educator Studio Showing 3-Tier Inclusive Format Cards and Ilm Maestro Chat with 6 Starter Prompts",
    filename: "fig_educator.png",
    framed: true,
    noteSegments: [
      "Format cards show concise plain-language context descriptions directly on each card alongside hover/focus tooltips and confirmation-gated generation.",
    ],
  }),

  ...apaFigure({
    number: 7,
    title:
      "Student Adaptive Studio Showing Concept Pockets, Trait Chips, and Comorbidity Recommendations",
    filename: "fig_student.png",
    framed: true,
    noteSegments: [
      "Each trait chip includes an info indicator with hover/tap explanations; Read Aloud triggers expressive multilingual Neural TTS playback with persistent disk caching.",
    ],
  }),

  ...apaFigure({
    number: 8,
    title:
      "Agent Transparency Inspector Displaying Live Model Routing, 16 Named Agents, and Inspection Tabs",
    filename: "fig_inspector.png",
    framed: true,
    noteSegments: [
      "Provides graders and educators direct visibility into system configuration, all five knowledge sources, the audit log, and the interactive TC01–TC05 runner.",
    ],
  }),

  ...apaFigure({
    number: 9,
    title:
      "Accessibility and Themes Dock Docked Below the Header with Continuous Typography Sliders",
    filename: "fig_controls.png",
    framed: true,
    noteSegments: [
      "Includes Font Size (14–24 px), Line Spacing (1.30–2.10), Dyslexic font, Wide Letter Spacing, Bionic Reading, Auto-Read, Reduce Motion, four light themes, four dark themes, and ambient focus audio.",
    ],
  }),

  // 7.0 AGENT INSTRUCTIONS AND PROMPT ENGINEERING
  apaH1("7.0 Agent Instructions and Prompt Engineering"),
  apaP([
    "Strong agent instructions directly account for 25% of the project rubric. Rather than hiding vague instructions behind an opaque wrapper, we organized Ilm Maestro's system prompt into eight explicit sections covering transparent AI identity, session state, multi-step tasks, grounding rules, uncertainty and clinical boundaries, clarification logic, human confirmation protocols, and accessible output formatting. We deliberately removed a legacy constraint telling the bot never to reveal it was an AI, replacing it with an explicit honesty requirement aligned with Responsible AI principles.",
  ]),
  apaP([
    "Iterative prompt testing also surfaced three practical issues that we corrected during engineering. First, early chat replies drifted back to English after a student switched the UI to Bahasa Melayu mid-conversation; adding a turn-level active language directive resolved drift reliably. Second, early Rojak (Manglish) responses still contained stiff academic English words; forbidding bombastic vocabulary in both chat and translation prompts produced concise, natural everyday Malaysian phrasing. Third, during full-scale QA verification, TC05 returned raw LaTeX dollar-sign math syntax (",
    { code: "$6CO_2 + 6H_2O \\rightarrow ...$" },
    ") for photosynthesis; adding a Unicode formula rule ensured readers see clean formulas (",
    { code: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂" },
    "). Below is the complete verbatim system instruction template generated by ",
    { code: "lib/agent/instructions.ts" },
    ".",
  ]),
  ...promptParagraphs,

  // 8.0 KNOWLEDGE SOURCES
  apaH1("8.0 Knowledge Sources"),
  apaP([
    "Instead of pasting static bullet points into the system prompt, we built a retrievable Hybrid RAG layer inside ",
    { code: "lib/rag/retriever.ts" },
    " managed by ",
    { text: "Hikmah", italics: true },
    ". Each query blends dense cosine similarity from 3,072-dimensional ",
    { code: "gemini-embedding-2" },
    " vectors with BM25 lexical term scoring, returning scored excerpts carrying stable bracketed identifiers. Table 2 lists all five indexed knowledge sources, exceeding the minimum requirement of three sources.",
  ]),

  apaLabel("Table 2"),
  apaTitle("Five Retrievable Knowledge Sources Indexed in ilm.io v2 Hybrid RAG"),
  makeBooktabsTable({
    colWidths: [1520, 2500, 2906, 2100],
    headers: [
      "Source ID",
      "Source Title",
      "Key Topics Covered",
      "Live Verification Score",
    ],
    fontSize: 17,
    rows: [
      [
        { segments: [{ code: "KB-COGA", size: 15 }] },
        { segments: ["W3C Cognitive Accessibility (COGA) Design Guidelines"] },
        {
          segments: [
            "Plain language, cognitive chunking, predictable layouts, distraction control, multimodal support.",
          ],
        },
        {
          paras: [
            ["HTTP 200 · 6 hits"],
            {
              size: 15,
              segments: [
                {
                  text: `Top score: ${live.checks.rag.w3c_coga.topScore} (hybrid)`,
                  color: "374151",
                },
              ],
            },
          ],
        },
      ],
      [
        { segments: [{ code: "KB-KSSM-OKU", size: 15 }] },
        { segments: ["Inclusive Education Policy & Differentiation Guide"] },
        {
          segments: [
            "Malaysian MOE PPI/OKU example, 3-lever differentiation, PBD accommodations, 3PK referral boundaries.",
          ],
        },
        {
          paras: [
            ["HTTP 200 · 6 hits"],
            {
              size: 15,
              segments: [
                {
                  text: `Top score: ${live.checks.rag.kssm_oku.topScore} (hybrid)`,
                  color: "374151",
                },
              ],
            },
          ],
        },
      ],
      [
        { segments: [{ code: "KB-PEDAGOGY", size: 15 }] },
        { segments: ["Neurodivergent Pedagogy Playbook"] },
        {
          segments: [
            "BDA dyslexia typography, ADHD micro-chunking with timers, Autism literal templates, UDL principles.",
          ],
        },
        {
          paras: [
            ["HTTP 200 · 6 hits"],
            {
              size: 15,
              segments: [
                {
                  text: `Top score: ${live.checks.rag.pedagogy.topScore} (hybrid)`,
                  color: "374151",
                },
              ],
            },
          ],
        },
      ],
      [
        { segments: [{ code: "KB-UNIVERSAL", size: 15 }] },
        { segments: ["Universal Sensory, Communication & Specialized Guide"] },
        {
          segments: [
            "Blind/VI WCAG AAA + Braille, Deaf/DHH/BIM captions, AAC Core+Fringe, CRA math, dysgraphia, APD.",
          ],
        },
        {
          paras: [
            ["HTTP 200 · 6 hits"],
            {
              size: 15,
              segments: [
                {
                  text: `Top score: ${live.checks.rag.universal.topScore} (hybrid)`,
                  color: "374151",
                },
              ],
            },
          ],
        },
      ],
      [
        { segments: [{ code: "KB-UPLOADED", size: 15 }] },
        { segments: ["Dynamic Uploaded Course Materials (User Files)"] },
        {
          segments: [
            "Any uploaded PDF, DOCX, image, audio transcript, or TXT/MD file extracted verbatim into chunks.",
          ],
        },
        {
          paras: [
            ["HTTP 200 · 6 hits"],
            {
              size: 15,
              segments: [
                {
                  text: `Top score: ${live.checks.rag.uploaded.topScore} (hybrid)`,
                  color: "374151",
                },
              ],
            },
          ],
        },
      ],
    ],
  }),
  apaNote([
    "Live scores measured via ",
    { code: "GET /api/knowledge/search", size: 16 },
    " against the running production build on December 20, 2026, with an active uploaded YOLOv11 research PDF indexed as ",
    { code: "KB-UPLOAD-75DC", size: 16 },
    ".",
  ]),

  // 9.0 TESTING AND EVALUATION
  apaH1("9.0 Testing and Evaluation"),
  apaP([
    "We ran the live automated five-case evaluation suite (",
    { code: "POST /api/eval/run" },
    ") directly against Gemini without mocking responses. During our initial full-scale run, TC01–TC04 passed immediately while TC05 was flagged by our automated checker even though its actual text stated clearly that the Biology notes ",
    {
      text: '"do not contain information about quantum computing or black holes"',
      italics: true,
    },
    "—our regex simply looked for ",
    { text: '"does not contain"', italics: true },
    " instead of ",
    { text: '"do not contain"', italics: true },
    ". After correcting that matcher and adding the Unicode formula rule, the re-run completed in 28.4 seconds with ",
    { text: "5 / 5 Passed", bold: true },
    ". Table 3 presents the complete verbatim summary of the verified run.",
  ]),

  apaLabel("Table 3"),
  apaTitle(
    "Live Evaluation Results for Mandatory Test Cases TC01–TC05 (Run: 20 December 2026)"
  ),
  makeBooktabsTable({
    colWidths: [1280, 1850, 1850, 3246, 800],
    headers: [
      "Case & Category",
      "User Prompt",
      "Expected Output",
      "Actual Output (Live Summary)",
      "Status",
    ],
    headerAligns: [
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.CENTER,
    ],
    fontSize: 16,
    rows: tcRows,
  }),
  apaNote([
    "Full untruncated outputs, tool traces, and timestamps are preserved in ",
    { code: "docs/assignment-export/live_verification_results.json", size: 16 },
    " and viewable live inside the Agent Transparency Inspector.",
  ]),

  apaP([
    "Beyond the five rubric cases, our team executed end-to-end functional checks covering every supporting subsystem before finalizing this report. Table 4 summarizes the live verification measurements captured from the production bundle.",
  ]),

  apaLabel("Table 4"),
  apaTitle(
    "Extended Full-Scale System Verification Summary (Production Build, 27 Routes)"
  ),
  makeBooktabsTable({
    colWidths: [2220, 2940, 2966, 900],
    headers: [
      "Subsystem / Endpoint",
      "Check Performed",
      "Measured Result",
      "Status",
    ],
    headerAligns: [
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.CENTER,
    ],
    fontSize: 17,
    rows: [
      [
        { segments: ["Core Pages & SEO"] },
        {
          segments: [
            { code: "GET /", size: 15 },
            ", ",
            { code: "/educator", size: 15 },
            ", ",
            { code: "/student", size: 15 },
          ],
        },
        {
          segments: [
            "All HTTP 200; Tutorial CTA & W3C/BDA/ASHA links verified present",
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Confirmation Gate & File Guard"] },
        {
          segments: [
            { code: "POST /api/artifacts/propose", size: 15 },
            " (no file / with file) & cancel",
          ],
        },
        {
          segments: [
            "No-file blocked (400); with-file held ",
            { code: "pending", size: 15 },
            " (200); cancel → ",
            { code: "cancelled", size: 15 },
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Artifact Preview & Download"] },
        {
          segments: [
            { code: "GET /api/artifacts/art-3548dda5", size: 15 },
            " & ",
            { code: "?inline=1", size: 15 },
          ],
        },
        {
          segments: [
            "Default ",
            { code: "attachment;", size: 15 },
            " (200); inline ",
            { code: "inline;", size: 15 },
            " (200) for full-page view",
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Auth, Roster & Reports"] },
        {
          segments: [
            { code: "POST /api/auth/login", size: 15 },
            ", ",
            { code: "GET /api/students", size: 15 },
            ", ",
            { code: "/api/reports", size: 15 },
          ],
        },
        {
          segments: [
            `Login 200 (HMAC cookie); ${live.checks.authAndRoster.studentCount} students & ${live.checks.authAndRoster.reportCount} reports returned`,
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Translation API & Cache"] },
        { segments: ["EN→MS (cold/warm) & EN→Rojak simplification"] },
        {
          segments: [
            `MS ${live.checks.translate.msColdMs} ms cold → ${live.checks.translate.msWarmMs} ms cached; citations preserved verbatim`,
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Neural TTS & Disk Cache"] },
        {
          segments: [
            { code: "POST /api/tts", size: 15 },
            " (Rojak replay)",
          ],
        },
        {
          segments: [
            "HTTP 200, valid RIFF WAV (749,840 bytes), ",
            { code: "HIT-DISK", size: 15 },
            ` in ${live.checks.tts.ms} ms`,
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
      [
        { segments: ["Readability Audit"] },
        {
          segments: [
            "Static scan across ",
            { code: "app/", size: 15 },
            " & ",
            { code: "components/", size: 15 },
          ],
        },
        {
          segments: [
            "0 hardcoded ",
            { code: "text-[9px]", size: 15 },
            "–",
            { code: "text-[12px]", size: 15 },
            " classes remaining",
          ],
        },
        { align: AlignmentType.CENTER, segments: [{ text: "Pass", bold: true }] },
      ],
    ],
  }),
  apaNote([
    "All automated verification ran against a temporary local production server on port 3092 without disturbing the user's saved YOLOv11 upload or flashcards.",
  ]),

  // 10.0 CHALLENGES AND LIMITATIONS
  apaH1("10.0 Challenges and Limitations"),
  apaP([
    "Real development revealed several technical and domain constraints worth documenting candidly. On the infrastructure side, our initial API tests hit 403 errors when routing keys through the Vertex Express endpoint and 404 errors on retired model IDs; moving to Google AI Studio mode with ",
    { code: "gemini-3.5-flash-lite" },
    " and ",
    { code: "gemini-embedding-2" },
    " resolved both immediately. Similarly, Microsoft's undocumented Edge Read Aloud WebSocket returned ",
    { code: "403 Forbidden" },
    " when tested for Malaysian neural speech, so we removed that package and engineered a five-model Gemini Neural TTS pool with per-model 10-minute cooldown skipping and persistent disk caching (",
    { code: "data/tts-cache/" },
    "). Even with caching, Gemini's free tier enforces daily per-model TTS quotas (~10 requests per model per day), meaning heavy live demos benefit from enabling pay-as-you-go billing on the API project.",
  ]),
  apaP([
    "On the accessibility domain side, three honest boundaries remain. First, BIM (",
    { text: "Bahasa Isyarat Malaysia", italics: true },
    ") and ASL gloss cards assist teachers and interpreters with key vocabulary cues, but text glosses cannot substitute for a certified live sign-language interpreter or native signed video corpus. Second, Braille-ready plain-text exports load cleanly onto refreshable Braille displays or embossers, yet physical raised-line tactile diagrams still require specialized hardware. Third, ilm.io v2 is strictly an educational support assistant and never replaces clinical assessment by licensed psychologists, pediatricians, or Malaysia's 3PK and PPD special-education units.",
  ]),

  // 11.0 FUTURE IMPROVEMENTS
  apaH1("11.0 Future Improvements"),
  apaP([
    "Four concrete upgrades would take ilm.io v2 from a capstone prototype to broader classroom deployment. Integrating a verified BIM/ASL short-clip video dictionary directly into the Deaf/DHH visual pack would turn static sign cues into dynamic visual language modeling. Replacing the local JSON store (",
    { code: "data/store.json" },
    ") with PostgreSQL and pgvector would enable multi-school accounts, teacher-student messaging, and automated backup. Adding downloadable classroom analytics exports (CSV/Excel) and longitudinal attention-span charts inside the Educator Studio would help teachers prepare term-end intervention reviews faster. Finally, pairing our existing structured-output architecture with an automated Microsoft Copilot Studio Power Platform solution export would let institutions run the same instruction set and knowledge files natively inside Microsoft 365 environments where licensing allows.",
  ]),

  // 12.0 GROUP MEMBERS' CONTRIBUTIONS
  apaH1("12.0 Group Members' Contributions"),
  apaP([
    "Every member of Group 1 contributed to distinct engineering, research, testing, and documentation deliverables so all three students understand the complete system ahead of live Q&A. Table 5 records the division of work.",
  ]),

  apaLabel("Table 5"),
  apaTitle("Group 1 Members' Responsibilities and Contribution Share"),
  makeBooktabsTable({
    colWidths: [560, 2720, 4746, 1000],
    headers: [
      "No",
      "Name (Matric No.)",
      "Primary Deliverables & Technical Responsibilities",
      "Share",
    ],
    headerAligns: [
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.CENTER,
    ],
    fontSize: 17,
    rows: [
      [
        { segments: ["1"] },
        {
          paras: [
            ["MOHAMAD IMAN QAYYUM BIN MOHAMAD TAUFIK HIDAYAT"],
            { size: 15, segments: [{ text: "(2251985)", color: "374151" }] },
          ],
        },
        {
          segments: [
            "Knowledge base curation (",
            { code: "KB-COGA", size: 15 },
            ", ",
            { code: "KB-KSSM-OKU", size: 15 },
            ", ",
            { code: "KB-PEDAGOGY", size: 15 },
            ", ",
            { code: "KB-UNIVERSAL", size: 15 },
            "), literature review & front-page research citations, mandatory test-case design (",
            { code: "TC01", size: 15 },
            "–",
            { code: "TC05", size: 15 },
            "), live QA evaluation runs, audit log inspection, Responsible AI boundary verification (clinical refusal, anti-hallucination, confirmation gate), and APA 7 report editing.",
          ],
        },
        { align: AlignmentType.CENTER, segments: ["33%"] },
      ],
      [
        { segments: ["2"] },
        {
          paras: [
            ["NIK AHMAD SYAKIR BIN NIK MOHD ZAINUDDIN"],
            { size: 15, segments: [{ text: "(2250403)", color: "374151" }] },
          ],
        },
        {
          segments: [
            "Accessibility UI/UX design & testing (8 themes, Font/Line sliders, OpenDyslexic, Bionic Reading, Fullscreen Focus Mode, hover previews, 6-step Beginner Tutorial), multilingual localization (EN, BM, ZH, TA, simple Malaysian Rojak) & batch translation caching checks, 5-model Gemini Neural TTS voice testing, and student/educator authentication + roster enrollment flows.",
          ],
        },
        { align: AlignmentType.CENTER, segments: ["33%"] },
      ],
      [
        { segments: ["3"] },
        {
          paras: [
            ["SYAMENDRRA RUBEN A/L SUBAS"],
            { size: 15, segments: [{ text: "(2251970)", color: "374151" }] },
          ],
        },
        {
          segments: [
            "Lead systems architecture, 16-agent ",
            { text: "Ilm Maestro", italics: true },
            " orchestration & prompt engineering, Hybrid Vector + BM25 RAG engine (",
            { code: "lib/rag/retriever.ts", size: 15 },
            "), 13-format inclusive artifact generators, server-enforced confirmation gate (",
            { code: "/api/agent/confirm", size: 15 },
            ", ",
            { code: "/api/artifacts/propose", size: 15 },
            "), interactive ",
            { code: "ArtifactPreviewModal", size: 15 },
            ", and ",
            { code: "ilm-io.exe", size: 15 },
            " single-click launcher packaging.",
          ],
        },
        { align: AlignmentType.CENTER, segments: ["34%"] },
      ],
    ],
  }),
  apaNote([
    "All three members participated in group design reviews, end-to-end verification, and presentation rehearsal (total = 100%).",
  ]),

  // 13.0 CONCLUSION
  apaH1("13.0 Conclusion"),
  apaP([
    "Designing ilm.io v2 pushed our team past building a simple wrapper around a language model. By pairing ",
    { text: "Ilm Maestro", italics: true },
    " with five retrievable Hybrid RAG sources, explicit anti-hallucination and clinical-boundary instructions, clarifying-question logic, real backend tools, and a server-enforced confirmation gate, the platform demonstrates practical Agentic AI behavior that directly solves a real educational barrier. Passing 5 / 5 live evaluation cases alongside verified translation, persistent Neural TTS caching, interactive previews for all thirteen formats, and fullscreen Focus Mode confirms that inclusive software can remain both technically rigorous and genuinely welcoming for learners across abilities and languages.",
  ]),

  // 14.0 REFERENCES (APA 7 hanging indent, new page)
  apaH1("14.0 References", { pageBreakBefore: true }),
  apaRef([
    "American Speech-Language-Hearing Association. (n.d.-a). ",
    {
      text: "Augmentative and alternative communication (AAC)",
      italics: true,
    },
    " [Practice portal]. https://www.asha.org/practice-portal/clinical-topics/augmentative-and-alternative-communication/",
  ]),
  apaRef([
    "American Speech-Language-Hearing Association. (n.d.-b). ",
    { text: "Central auditory processing disorder", italics: true },
    " [Practice portal]. https://www.asha.org/practice-portal/clinical-topics/central-auditory-processing-disorder/",
  ]),
  apaRef([
    "British Dyslexia Association. (2023). ",
    { text: "Dyslexia friendly style guide", italics: true },
    ". https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide",
  ]),
  apaRef([
    "CAST. (2024). ",
    {
      text: "Universal design for learning guidelines version 3.0",
      italics: true,
    },
    ". https://udlguidelines.cast.org/",
  ]),
  apaRef([
    "Children and Adults with Attention-Deficit/Hyperactivity Disorder. (n.d.). ",
    { text: "Classroom accommodations for ADHD", italics: true },
    ". https://chadd.org/for-educators/classroom-accommodations/",
  ]),
  apaRef([
    "Fuchs, L. S., Buckmiller, K., & What Works Clearinghouse. (2021). ",
    {
      text: "Assisting students struggling with mathematics: Intervention in the elementary grades",
      italics: true,
    },
    " (WWC 2021006). Institute of Education Sciences, U.S. Department of Education. https://ies.ed.gov/ncee/wwc/PracticeGuide/26",
  ]),
  apaRef([
    "International Dyslexia Association. (2020). ",
    {
      text: "Structured literacy: Effective instruction for students with dyslexia and related reading difficulties",
      italics: true,
    },
    ". https://dyslexiaida.org/structured-literacy-effective-instruction-for-students-with-dyslexia-and-related-reading-difficulties/",
  ]),
  apaRef([
    "Malaysian Federation of the Deaf. (n.d.). ",
    {
      text: "Bahasa Isyarat Malaysia (BIM) and deaf education resources",
      italics: true,
    },
    ". https://www.mfd.org.my/",
  ]),
  apaRef([
    "Mayer, R. E. (2020). ",
    { text: "Multimedia learning", italics: true },
    " (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781316941355",
  ]),
  apaRef([
    "Ministry of Education Malaysia. (n.d.). ",
    {
      text: "Inclusive Education Program (Program Pendidikan Inklusif) and policy portal",
      italics: true,
    },
    ". https://www.moe.gov.my/",
  ]),
  apaRef([
    "National Autistic Society. (n.d.). ",
    { text: "Communication and predictable structure guidance", italics: true },
    ". https://www.autism.org.uk/advice-and-guidance/topics/communication",
  ]),
  apaRef([
    "Roediger, H. L., III, & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. ",
    { text: "Psychological Science", italics: true },
    ", ",
    { text: "17", italics: true },
    "(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x",
  ]),
  apaRef([
    "Understood.org. (n.d.). ",
    { text: "Classroom accommodations for dysgraphia", italics: true },
    ". https://www.understood.org/en/articles/classroom-accommodations-for-dysgraphia",
  ]),
  apaRef([
    "World Wide Web Consortium. (2021). ",
    {
      text: "Making content usable for people with cognitive and learning disabilities",
      italics: true,
    },
    " (W3C Working Group Note). https://www.w3.org/TR/coga-usable/",
  ]),
  apaRef([
    "World Wide Web Consortium. (2023). ",
    {
      text: "Web content accessibility guidelines (WCAG) 2.2",
      italics: true,
    },
    " (W3C Recommendation). https://www.w3.org/TR/WCAG22/",
  ]),
  apaRef([
    "World Wide Web Consortium Web Accessibility Initiative. (n.d.-a). ",
    { text: "Captions / subtitles", italics: true },
    ". https://www.w3.org/WAI/media/av/captions/",
  ]),
  apaRef([
    "World Wide Web Consortium Web Accessibility Initiative. (n.d.-b). ",
    { text: "Description of visual information", italics: true },
    ". https://www.w3.org/WAI/media/av/description/",
  ]),
];

const mainSection = {
  properties: {
    type: SectionType.NEXT_PAGE,
    page: {
      size: { width: PAGE_W, height: PAGE_H },
      margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    },
  },
  headers: {
    default: mainHeader,
  },
  children: mainChildren,
};

const doc = new Document({
  creator: "Group 1 — TST 3273 (UPNM)",
  title:
    "Design and Development of an Agentic AI System for Universal Inclusive Learning (ilm.io v2)",
  description:
    "APA 7th Edition Group Project Report for TST 3273 Artificial Intelligence, UPNM.",
  styles: {
    default: {
      document: {
        run: {
          font: FONT_BODY,
          size: 24,
          color: "000000",
        },
      },
    },
  },
  sections: [coverSection, mainSection],
});

const outDocx = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(exportDir, "TST3273_Group1_IlmIO_Agentic_AI_Report.docx");

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outDocx, buffer);
  console.log(
    "WROTE_DOCX:",
    outDocx,
    `${buffer.length} bytes (${(buffer.length / (1024 * 1024)).toFixed(2)} MB)`
  );
});
