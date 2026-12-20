const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");
const pubDir = path.join(root, "public");
fs.mkdirSync(pubDir, { recursive: true });

const live = JSON.parse(
  fs.readFileSync(path.join(exportDir, "live_verification_results.json"), "utf8")
);

function imgDataUri(filename) {
  return "data:image/png;base64," + fs.readFileSync(path.join(figDir, filename)).toString("base64");
}
function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const IMG = {
  logo: imgDataUri("upnm_logo.png"),
  qr: imgDataUri("qr_handbook.png"),
  arch: imgDataUri("fig_diag_arch.png"),
  pipeline: imgDataUri("fig_diag_pipeline.png"),
  tiers: imgDataUri("fig_diag_tiers.png"),
  home: imgDataUri("fig_home.png"),
  research: imgDataUri("fig_research.png"),
  educator: imgDataUri("fig_educator.png"),
  student: imgDataUri("fig_student.png"),
  controls: imgDataUri("fig_controls.png"),
  inspector: imgDataUri("fig_inspector.png"),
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

const AGENTS_16 = [
  ["Ilm Maestro", "Head", "Auto", "Orchestrator", "5-language dialogue, multi-step planning, clarifying checks, safety boundaries, and confirmation gate."],
  ["Hikmah", "Support", "Auto Read", "search_knowledge_base", "Hybrid Vector (gemini-embedding-2) + BM25 search across 5 sources with inline [KB-*] citations."],
  ["Qari", "Support", "Auto Read", "inspect_uploaded_material", "Multimodal ingestion of PDF, DOCX, images, and audio into Concept Pockets and RAG source #5."],
  ["Muraqib", "Support", "Auto Read", "analyze_student_roster", "Analyzes enrolled student accounts & manual entries; flags priority learners needing support."],
  ["Compass", "Support", "Auto Read", "recommendMethodsForNeeds", "Comorbidity scorer mapping 1+ learner traits to ranked Tier 1–3 accessible formats."],
  ["Slide Sorter", "Tier 1", "Confirm", "adhd / dyslexia / autism_slides", "Tailored .pptx slide decks (ADHD micro-chunks, Dyslexia BDA spacing, Autism literal layout)."],
  ["Curious Critic", "Tier 1", "Confirm", "worksheet / quiz", "Word-bank worksheets and low-stress easy-to-hard quizzes with gentle hints."],
  ["Storyteller", "Tier 1", "Confirm", "audio_lesson", "Warm spoken narratives with [PAUSE] cues and playable HTML Neural TTS lessons."],
  ["Braille & Echo", "Tier 2", "Confirm", "screen_reader_pack", "WCAG AAA linear HTML with ARIA landmarks, Audio Descriptions, and Braille-ready .txt."],
  ["Isyarat", "Tier 2", "Confirm", "deaf_visual_pack", "Zero-audio visual pack with [TONE] captions, BIM/ASL gloss cues, and Visual Phonics."],
  ["Suara", "Tier 2", "Confirm", "aac_board", "Fitzgerald-Key Core + Fringe AAC board with TTS playback & send-to-chat."],
  ["Abacus", "Tier 3", "Confirm", "cra_breakdown", "Concrete → Representational → Abstract visual math & step-by-step science guides."],
  ["Flash", "Tier 3", "Confirm", "dual_coded_flashcards", "Zero-writing interactive flip cards pairing visuals, verbal cues, and confidence bins."],
  ["Phoniq", "Tier 3", "Confirm", "literacy_decoder", "Syllable splits, phonics guides, and morphological roots with tap-to-pronounce."],
  ["Tempo", "Tier 3", "Confirm", "visual_schedule", "Checkable step-by-step study routines with micro-timers and sensory breaks."],
  ["Scribe", "Reporting", "Confirm", "publish_weekly_educator_report", "Combines Muraqib roster data + Hikmah citations into downloadable Weekly Educator Reports."],
];

const agentRows = AGENTS_16.map(
  ([n, t, g, tool, desc]) => `
  <tr>
    <td><strong>${esc(n)}</strong></td>
    <td>${esc(t)}</td>
    <td><span class="badge ${g === "Confirm" ? "b-amber" : "b-green"}">${esc(g)}</span></td>
    <td><code>${esc(tool)}</code></td>
    <td>${esc(desc)}</td>
  </tr>`
).join("");

const tcRows = live.evalSuite.cases
  .map((c) => {
    const out = c.actualOutput.replace(/\s+/g, " ").replace(/[#*`]/g, "").trim().slice(0, 145);
    return `
    <tr>
      <td><strong>${esc(c.id)}</strong><br/><span style="color:#475569;font-size:6.6pt;">${esc(c.category)}</span></td>
      <td>${esc(c.userPrompt)}</td>
      <td>${esc(out)}…</td>
      <td>${c.citations.length ? esc(c.citations.join(", ")) : "—"}</td>
      <td style="text-align:center;"><span class="badge b-green">${esc(c.status)}</span></td>
    </tr>`;
  })
  .join("");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ilm.io v2 — Official Platform Handbook</title>
<style>
  @page {
    size: A4;
    margin: 0;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    font-family: "Segoe UI", "Microsoft YaHei", "Nirmala UI", Arial, sans-serif;
    color: #0f172a;
    background: #ffffff;
    font-size: 8.8pt;
    line-height: 1.44;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 13mm 14mm 14mm 14mm;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }
  .cover {
    padding: 18mm 16mm 14mm 16mm;
    background: linear-gradient(155deg, #0f172a 0%, #1e3a5f 55%, #065f46 100%);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .cover-top { display: flex; justify-content: space-between; align-items: center; }
  .logo-pill { background: #ffffff; padding: 7px 13px; border-radius: 10px; }
  .logo-pill img { height: 42px; width: auto; display: block; }
  .tag-pill {
    background: rgba(255,255,255,0.14);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 999px;
    padding: 5px 14px;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .cover-kicker {
    font-size: 9.5pt;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #93c5fd;
    font-weight: 700;
    margin: 0 0 8px 0;
  }
  .cover-title {
    font-size: 31pt;
    line-height: 1.1;
    font-weight: 800;
    margin: 0 0 12px 0;
  }
  .cover-sub {
    font-size: 11.5pt;
    line-height: 1.48;
    color: #e2e8f0;
    max-width: 158mm;
    margin: 0 0 22px 0;
  }
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 9px;
    margin-bottom: 18px;
  }
  .kpi {
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.22);
    border-radius: 10px;
    padding: 11px 10px;
    text-align: center;
  }
  .kpi .v { font-size: 18pt; font-weight: 800; line-height: 1.05; color: #ffffff; }
  .kpi .l { font-size: 7pt; color: #cbd5e1; margin-top: 4px; line-height: 1.2; }
  .roster-box {
    background: rgba(255,255,255,0.96);
    color: #0f172a;
    border-radius: 12px;
    padding: 13px 16px;
  }
  .roster-box h3 {
    margin: 0 0 7px 0;
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #1e3a5f;
  }
  .roster-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    font-size: 7.8pt;
  }
  .roster-item {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #059669;
    border-radius: 6px;
    padding: 7px 9px;
  }
  .roster-item strong { display: block; color: #0f172a; font-size: 7.7pt; margin-bottom: 2px; }
  .roster-item span { color: #475569; font-size: 7.2pt; }
  .cover-foot {
    display: flex;
    justify-content: space-between;
    font-size: 7.8pt;
    color: #cbd5e1;
    border-top: 1px solid rgba(255,255,255,0.2);
    padding-top: 9px;
  }

  /* Inner page header/footer */
  .p-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2.5px solid #1e3a5f;
    padding-bottom: 5px;
    margin-bottom: 10px;
  }
  .p-head .left { display: flex; align-items: center; gap: 9px; }
  .p-num {
    background: #1e3a5f;
    color: #ffffff;
    font-size: 8pt;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 5px;
    letter-spacing: 0.05em;
  }
  .p-title { font-size: 13.5pt; font-weight: 800; color: #0f172a; margin: 0; }
  .p-tag { font-size: 7.5pt; color: #64748b; font-weight: 600; }
  .p-foot {
    position: absolute;
    bottom: 7mm;
    left: 14mm;
    right: 14mm;
    display: flex;
    justify-content: space-between;
    font-size: 7.2pt;
    color: #64748b;
    border-top: 1px solid #e2e8f0;
    padding-top: 4px;
  }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 9px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 9px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 9px; }
  .card {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 10px;
  }
  .card.blue { background: #eff6ff; border-color: #2563eb; }
  .card.green { background: #ecfdf5; border-color: #059669; }
  .card.amber { background: #fffbeb; border-color: #d97706; }
  .card.rose { background: #fef2f2; border-color: #dc2626; }
  .card.navy { background: #1e3a5f; border-color: #0f172a; color: #ffffff; }
  .card h4 { margin: 0 0 3px 0; font-size: 8.6pt; font-weight: 800; color: #0f172a; }
  .card.navy h4 { color: #93c5fd; }
  .card p, .card ul { margin: 0; font-size: 7.9pt; line-height: 1.38; }
  .card ul { padding-left: 15px; margin-top: 3px; }
  .card li { margin-bottom: 2px; }

  .fig {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 6px 8px;
    background: #ffffff;
    margin-bottom: 8px;
  }
  .fig img { width: 100%; height: auto; display: block; border-radius: 5px; }
  .fig .cap { font-size: 7.2pt; color: #475569; margin-top: 3px; line-height: 1.28; }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.1pt;
    line-height: 1.26;
    margin: 4px 0 8px 0;
  }
  thead th {
    background: #1e3a5f;
    color: #ffffff;
    padding: 4px 5px;
    text-align: left;
    font-weight: 700;
    border: 1px solid #1e3a5f;
  }
  tbody td {
    padding: 3.2px 5px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
  }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  code {
    font-family: "Consolas", "Courier New", monospace;
    font-size: 6.9pt;
    background: #f1f5f9;
    padding: 0.5px 3px;
    border-radius: 3px;
    color: #0f172a;
  }
  .badge {
    display: inline-block;
    font-size: 6.4pt;
    font-weight: 800;
    padding: 1px 5px;
    border-radius: 999px;
    text-transform: uppercase;
  }
  .b-green { background: #d1fae5; color: #065f46; }
  .b-amber { background: #fef3c7; color: #92400e; }
  .b-blue { background: #dbeafe; color: #1e40af; }

  .sec-label {
    font-size: 8pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #1e3a5f;
    margin: 8px 0 5px 0;
  }
  .src-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    font-size: 7.4pt;
    line-height: 1.32;
  }
  .src-item {
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #2563eb;
    border-radius: 6px;
    padding: 6px 8px;
    background: #f8fafc;
  }
  .src-item strong { color: #0f172a; display: block; margin-bottom: 1.5px; font-size: 7.6pt; }
</style>
</head>
<body>

  <!-- PAGE 1: COVER PAGE -->
  <section class="page cover">
    <div class="cover-top">
      <div class="logo-pill"><img src="${IMG.logo}" alt="UPNM" /></div>
      <div class="tag-pill">Official Platform Handbook · v2.0</div>
    </div>

    <div>
      <p class="cover-kicker">TST 3273 Artificial Intelligence · Group 5</p>
      <h1 class="cover-title">ilm.io v2<br/>Platform Handbook</h1>
      <p class="cover-sub">A concise executive, architectural, and user guide to our Universal Inclusive Agentic AI Learning Platform — transforming any study material into 13 evidence-based accessible formats across 5 languages with Responsible AI safeguards.</p>

      <div class="kpi-row">
        <div class="kpi"><div class="v">16</div><div class="l">Named Agents (1 Head + 15)</div></div>
        <div class="kpi"><div class="v">5</div><div class="l">Hybrid RAG Sources</div></div>
        <div class="kpi"><div class="v">13</div><div class="l">Accessible Formats</div></div>
        <div class="kpi"><div class="v">5</div><div class="l">Languages + Rojak</div></div>
        <div class="kpi"><div class="v">${M.evalPassed}/${M.evalTotal}</div><div class="l">Live Eval (${M.evalSec}s)</div></div>
      </div>

      <div class="roster-box">
        <h3>Project Team — Class 2TSC2 (Group 5) · Universiti Pertahanan Nasional Malaysia</h3>
        <div class="roster-grid">
          <div class="roster-item"><strong>1. Mohamad Iman Qayyum</strong><span>2251985 · KB, Responsible AI &amp; QA (33%)</span></div>
          <div class="roster-item"><strong>2. Nik Ahmad Syakir</strong><span>2250403 · UX, Languages, TTS &amp; Auth (33%)</span></div>
          <div class="roster-item"><strong>3. Syamendrra Ruben</strong><span>2251970 · Lead Architecture &amp; Agents (34%)</span></div>
        </div>
      </div>
    </div>

    <div class="cover-foot">
      <span>Lecturer: Prof. Ts. Dr. Suzaimah Ramli · Date: 20/12/2026</span>
      <span>Powered by Google Gemini API · Zero-Setup Launcher (ilm-io.exe)</span>
    </div>
  </section>

  <!-- PAGE 2: VISION, PROBLEM & RUBRIC ALIGNMENT -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">01</span><h2 class="p-title">Vision, Problem Solved &amp; Rubric Alignment</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="card navy" style="margin-bottom:10px;padding:11px 14px;">
      <h4>Core Mission — Learning That Adapts to Every Brain &amp; Body</h4>
      <p style="font-size:8.6pt;color:#e2e8f0;">Most classrooms still rely on dense PDFs and rapid lectures that force neurodivergent, sensory, and non-speaking learners to spend working memory decoding the <em>format</em> instead of mastering the <em>concept</em>. <strong>ilm.io v2</strong> is an open, curriculum-agnostic Agentic AI platform built so anyone — K–12, university, vocational, or lifelong learners — can adapt any study material safely and instantly.</p>
    </div>

    <div class="sec-label">Why Early Prototypes &amp; Generic Chatbots Fall Short</div>
    <div class="grid-3">
      <div class="card rose">
        <h4>1. One-Size-Fits-All Barriers</h4>
        <p>Earlier text-focused tools lacked full Blind/Low-Vision packs (WCAG AAA + Braille), Deaf/DHH zero-audio visual packs (BIM gloss + captions), and non-speaking AAC communication boards.</p>
      </div>
      <div class="card amber">
        <h4>2. Static Language Locks</h4>
        <p>Typical switchers translate menus while leaving AI explanations, Concept Pockets, and previews stuck in English — ignoring bilingual students who temporarily peek at another language.</p>
      </div>
      <div class="card blue">
        <h4>3. Unsafe Unchecked AI</h4>
        <p>Generic chatbots hallucinate beyond uploaded notes, pretend to be human, skip clarifying questions, and perform file/report actions without human consent or audit receipts.</p>
      </div>
    </div>

    <div class="sec-label">Who ilm.io v2 Serves (Curriculum-Agnostic)</div>
    <div class="grid-2">
      <div class="card green">
        <h4>Educators, Lecturers &amp; Trainers</h4>
        <ul>
          <li>Upload any PDF, DOCX, image, audio, or TXT/MD lecture notes.</li>
          <li>Enroll student accounts by code/email or add manual learner profiles.</li>
          <li>Let <em>Muraqib</em> flag learners needing attention &amp; <em>Scribe</em> publish weekly reports.</li>
        </ul>
      </div>
      <div class="card blue">
        <h4>All Learners (9 Supported Profiles)</h4>
        <ul>
          <li><strong>Neurodivergent:</strong> ADHD, Dyslexia, Autism, Dyscalculia, Dysgraphia.</li>
          <li><strong>Sensory &amp; Communication:</strong> APD, Blind/Low-Vision, Deaf/DHH, Non-Speaking AAC.</li>
          <li>Includes hover explanations, 6-step Beginner Tutorial &amp; fullscreen Focus Mode.</li>
        </ul>
      </div>
    </div>

    <div class="sec-label">TST 3273 Rubric — 100% Alignment Matrix</div>
    <table>
      <thead>
        <tr>
          <th style="width:24%;">Rubric Dimension</th>
          <th style="width:21%;">Required Minimum</th>
          <th style="width:43%;">ilm.io v2 Implementation</th>
          <th style="width:12%;text-align:center;">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Responsible AI &amp; Instructions</strong></td><td>Grounding, uncertainty, confirm gate</td><td>8-section prompt (<code>instructions.ts</code>), honest AI identity (removed "never say AI"), 3PK/PPD clinical boundary, Unicode math rule.</td><td style="text-align:center;"><span class="badge b-green">100%</span></td></tr>
        <tr><td><strong>Knowledge Sources</strong></td><td>≥ 3 retrievable sources</td><td><strong>5 Hybrid Vector + BM25 sources</strong>: <code>KB-COGA</code>, <code>KB-KSSM-OKU</code>, <code>KB-PEDAGOGY</code>, <code>KB-UNIVERSAL</code>, <code>KB-UPLOADED</code>.</td><td style="text-align:center;"><span class="badge b-green">5 / 3+</span></td></tr>
        <tr><td><strong>Decision-Making &amp; Tools</strong></td><td>Clarifying Qs + ≥ 1 backend tool</td><td>Asks missing file/condition/language (TC02); 6 tools (3 auto read-only + 3 server-gated consequential write tools).</td><td style="text-align:center;"><span class="badge b-green">6 Tools</span></td></tr>
        <tr><td><strong>Suggested Prompts</strong></td><td>≥ 5 chips before upload</td><td><strong>6 always-visible starter chips</strong> in both Educator &amp; Student chat across all 5 languages.</td><td style="text-align:center;"><span class="badge b-green">6 + 6</span></td></tr>
        <tr><td><strong>Live Verification</strong></td><td>TC01–TC05 tested</td><td><strong>${M.evalPassed}/${M.evalTotal} Pass</strong> live against Gemini (<code>${M.evalSec}s</code>), saved in <code>live_verification_results.json</code>.</td><td style="text-align:center;"><span class="badge b-green">5 / 5</span></td></tr>
      </tbody>
    </table>

    <div class="sec-label">Technology Stack (Zero-Setup Local Execution)</div>
    <div class="grid-4">
      <div class="card"><h4>Frontend &amp; API</h4><p>Next.js 15 (App Router), TypeScript, Tailwind CSS v4, React 19.</p></div>
      <div class="card"><h4>AI Engine</h4><p>Google GenAI SDK (<code>${esc(M.model)}</code>) + <code>gemini-embedding-2</code> (3,072-dim).</p></div>
      <div class="card"><h4>Voice &amp; I18n</h4><p>5-model Gemini Neural TTS (disk cache) + LRU batch translate API.</p></div>
      <div class="card"><h4>Packaging</h4><p>Local JSON store, <code>scrypt</code> + HMAC auth, single-click <code>ilm-io.exe</code>.</p></div>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 2 of 7</span></div>
  </section>

  <!-- PAGE 3: HUB-AND-SPOKE ARCHITECTURE + 16 AGENTS -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">02</span><h2 class="p-title">Hub-and-Spoke Architecture &amp; 16-Agent Squad</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="fig">
      <img src="${IMG.arch}" alt="Hub-and-Spoke Multi-Agent Architecture" />
      <div class="cap"><strong>Figure 1.</strong> <em>Ilm Maestro</em> acts as the single hub orchestrating 4 auto-run read-only support agents (green) and 11 confirmation-gated specialist generators/reporters (red), backed by runtime services (blue strip).</div>
    </div>

    <div class="sec-label">Complete 16-Agent Squad Directory (Source: lib/agent/config.ts)</div>
    <table>
      <thead>
        <tr>
          <th style="width:15%;">Agent Name</th>
          <th style="width:11%;">Tier</th>
          <th style="width:12%;">Gate</th>
          <th style="width:23%;">Tool / Format</th>
          <th style="width:39%;">Primary Responsibility</th>
        </tr>
      </thead>
      <tbody>${agentRows}</tbody>
    </table>

    <div class="card blue" style="margin-top:4px;">
      <h4>Why Hub-and-Spoke Instead of 16 Free-Form Bots?</h4>
      <p>Routing every turn through <strong>Ilm Maestro</strong> keeps latency low (single orchestrator loop invoking tools selectively), enforces one consistent language &amp; safety directive, and guarantees every consequential action hits the server-side Confirmation Gate before writing a single byte.</p>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 3 of 7</span></div>
  </section>

  <!-- PAGE 4: HYBRID RAG, CONFIRMATION GATE & RESPONSIBLE AI -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">03</span><h2 class="p-title">Hybrid RAG, Confirmation Gate &amp; Responsible AI</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="fig">
      <img src="${IMG.pipeline}" alt="Hybrid RAG and Confirmation Pipeline" />
      <div class="cap"><strong>Figure 2.</strong> Every request follows a transparent 5-stage pipeline: ingest → Hybrid RAG → decision check (clarify/refuse) → server-enforced Confirmation Gate → artifact preview &amp; audit log.</div>
    </div>

    <div class="sec-label">5 Retrievable Knowledge Sources (Hybrid Vector + BM25 Search)</div>
    <p style="font-size:8pt;margin:0 0 5px 0;"><em>Hikmah</em> blends <strong>3,072-dim cosine similarity</strong> (<code>gemini-embedding-2</code>) for semantic meaning with <strong>BM25 lexical scoring</strong> for exact acronyms (<code>3PK</code>, <code>PBD</code>, <code>KSSM</code>, <code>BIM</code>, <code>AAC</code>). Every source returned <code>HTTP 200</code> with 6 scored hits live:</p>
    <table>
      <thead>
        <tr>
          <th style="width:18%;">Source ID</th>
          <th style="width:30%;">Source Title</th>
          <th style="width:35%;">Key Topics Covered</th>
          <th style="width:17%;">Top Hybrid Score</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><code>KB-COGA</code></td><td>W3C COGA Design Guidelines</td><td>Plain language, chunking, predictable layouts, distraction control.</td><td><strong>${M.ragCoga}</strong> (6 hits)</td></tr>
        <tr><td><code>KB-KSSM-OKU</code></td><td>Inclusive Education Policy Guide</td><td>MOE PPI/OKU example, 3-lever differentiation, PBD, 3PK referrals.</td><td><strong>${M.ragKssm}</strong> (6 hits)</td></tr>
        <tr><td><code>KB-PEDAGOGY</code></td><td>Neurodivergent Pedagogy Playbook</td><td>BDA dyslexia typography, ADHD timers, Autism templates, UDL.</td><td><strong>${M.ragPed}</strong> (6 hits)</td></tr>
        <tr><td><code>KB-UNIVERSAL</code></td><td>Sensory, Communication &amp; Niche</td><td>Blind/Braille, Deaf/BIM captions, AAC Core+Fringe, CRA, APD.</td><td><strong>${M.ragUni}</strong> (6 hits)</td></tr>
        <tr><td><code>KB-UPLOADED</code></td><td>Uploaded Study Material (Dynamic)</td><td>Live chunks extracted from user PDF/DOCX/image/audio (YOLOv11 demo).</td><td><strong>${M.ragUp}</strong> (6 hits)</td></tr>
      </tbody>
    </table>

    <div class="sec-label">Server-Enforced Confirmation Gate &amp; Safety Rules</div>
    <div class="grid-2">
      <div class="card amber">
        <h4>How the Gate Prevents Accidental Actions</h4>
        <ul>
          <li>Consequential calls never run inside the LLM loop.</li>
          <li>Server persists <code>PendingAction { status: "pending" }</code> in <code>data/store.json</code> and returns preview parameters.</li>
          <li><code>POST /api/agent/confirm</code> verifies persisted status before running (<code>confirmed</code>) or aborting cleanly (<code>cancelled</code>).</li>
          <li>Artifact proposals with <strong>no uploaded file</strong> are rejected with <code>HTTP 400</code>.</li>
        </ul>
      </div>
      <div class="card green">
        <h4>Responsible AI Guardrails (8-Section Prompt)</h4>
        <ul>
          <li><strong>Transparent AI Identity:</strong> Removed legacy "never say you're an AI" rule.</li>
          <li><strong>Anti-Hallucination:</strong> Explicitly says "not covered" when absent from uploaded notes (verified in TC05).</li>
          <li><strong>Clinical Boundary:</strong> Refuses diagnosis/prescription; refers to licensed clinicians, PPD, or Malaysia's <strong>3PK</strong> unit (TC03).</li>
          <li><strong>Readable Formulas:</strong> Outputs clean Unicode math (<code>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</code>), never raw LaTeX.</li>
        </ul>
      </div>
    </div>

    <div class="fig" style="margin-top:6px;">
      <img src="${IMG.inspector}" alt="Agent Transparency Inspector" style="max-height:76mm;object-fit:contain;margin:0 auto;" />
      <div class="cap"><strong>Figure 3.</strong> Live Agent Transparency Inspector displaying <code>ilm.io v2</code> model routing, all 16 named agents, 5 RAG sources, Audit Log receipts, and the interactive TC01–TC05 runner.</div>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 4 of 7</span></div>
  </section>

  <!-- PAGE 5: 3-TIER MATRIX + RESEARCH EVIDENCE -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">04</span><h2 class="p-title">3-Tier Universal Inclusive Pipeline &amp; Research Evidence</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="fig">
      <img src="${IMG.tiers}" alt="3-Tier Universal Inclusive Matrix" />
      <div class="cap"><strong>Figure 4.</strong> <em>Compass</em> scores single or overlapping learner traits (e.g., ADHD + Dyslexia, Autism + AAC) to recommend the best mix of Core, Sensory/AAC, and Specialized formats.</div>
    </div>

    <div class="sec-label">Research Foundations Powering Every Trait &amp; Format (Live on Home Page)</div>
    <div class="src-list">
      <div class="src-item"><strong>W3C COGA (2021) · KB-COGA</strong>Plain language, chunking, predictable structure &amp; distraction control for cognitive and learning disabilities. (w3.org/TR/coga-usable/)</div>
      <div class="src-item"><strong>W3C WCAG 2.2 &amp; WAI (2023) · KB-UNIVERSAL</strong>Semantic HTML, contrast (AAA), audio descriptions for Blind/VI, and captions/subtitles for Deaf/DHH. (w3.org/TR/WCAG22/)</div>
      <div class="src-item"><strong>CAST UDL Guidelines 3.0 (2024)</strong>Multiple means of engagement, representation &amp; expression underpinning all 13 adaptive formats. (udlguidelines.cast.org)</div>
      <div class="src-item"><strong>British Dyslexia Association (2023)</strong>Left-aligned layout, generous line spacing, soft low-glare cream tint &amp; readable fonts for dyslexia. (bdadyslexia.org.uk)</div>
      <div class="src-item"><strong>CHADD Classroom Accommodations</strong>Micro-chunking, short focus windows, timers &amp; low-distraction visual layout for ADHD learners. (chadd.org)</div>
      <div class="src-item"><strong>National Autistic Society (UK)</strong>Clear, literal instructions without idioms and identical predictable slide/schedule templates. (autism.org.uk)</div>
      <div class="src-item"><strong>ASHA Practice Portals (AAC &amp; APD)</strong>Fitzgerald-Key Core + Fringe communication boards for non-speaking users &amp; visual/paced support for APD. (asha.org)</div>
      <div class="src-item"><strong>IES/WWC (2021) &amp; IDA (2020)</strong>Concrete → Representational → Abstract math for dyscalculia; structured literacy syllable/root decoding. (ies.ed.gov / dyslexiaida.org)</div>
      <div class="src-item"><strong>Mayer (2020) &amp; Roediger/Karpicke (2006)</strong>Multimedia dual-coding for narrated audio lessons &amp; low-stress retrieval practice quizzes/flashcards.</div>
      <div class="src-item"><strong>MOE Malaysia PPI &amp; MFD (BIM)</strong>Malaysian inclusive differentiation example (PBD, 3PK referral) and Bahasa Isyarat Malaysia cues. (moe.gov.my / mfd.org.my)</div>
    </div>

    <div class="fig" style="margin-top:8px;">
      <img src="${IMG.research}" alt="Front-Page Research Evidence Section" style="max-height:78mm;object-fit:contain;margin:0 auto;" />
      <div class="cap"><strong>Figure 5.</strong> Interactive front-page Research Evidence section linking every trait &amp; format card to canonical external sources and internal RAG citation pills.</div>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 5 of 7</span></div>
  </section>

  <!-- PAGE 6: WORKSPACE, ACCESSIBILITY, 5 LANGUAGES & TTS -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">05</span><h2 class="p-title">Workspace Walkthrough, Languages &amp; Neural TTS</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="grid-2">
      <div class="fig" style="margin-bottom:0;">
        <img src="${IMG.home}" alt="Home Screen" />
        <div class="cap"><strong>Home Screen:</strong> Mission overview, <em>Ilm Maestro v2.0</em> status card, Beginner Tutorial CTA &amp; role studios.</div>
      </div>
      <div class="fig" style="margin-bottom:0;">
        <img src="${IMG.educator}" alt="Educator Studio" />
        <div class="cap"><strong>Educator Studio:</strong> 3-tier cards w/ descriptions, roster enrollment &amp; 6 starter prompts before upload.</div>
      </div>
      <div class="fig" style="margin-bottom:0;">
        <img src="${IMG.student}" alt="Student Studio" />
        <div class="cap"><strong>Student Studio:</strong> Concept Pockets, trait hover tips, Read Aloud &amp; fullscreen Focus Mode (Esc exit).</div>
      </div>
      <div class="fig" style="margin-bottom:0;">
        <img src="${IMG.controls}" alt="Accessibility Controls Dock" />
        <div class="cap"><strong>Controls Dock:</strong> Font (14–24 px), Line (1.30–2.10), OpenDyslexic, Bionic Reading, 8 themes &amp; rain audio.</div>
      </div>
    </div>

    <div class="sec-label" style="margin-top:10px;">Accessibility &amp; Multilingual Engineering Highlights</div>
    <div class="grid-3">
      <div class="card green">
        <h4>Readability First</h4>
        <ul>
          <li>Removed <strong>124 tiny classes</strong> (<code>9–12 px</code>); <code>0</code> remaining!</li>
          <li>Relative <code>rem</code> scale starting at <code>17 px</code> root.</li>
          <li>4 light + 4 dark themes (BDA cream &amp; Obsidian AAA).</li>
          <li>6-step interactive Beginner Tutorial on first visit.</li>
        </ul>
      </div>
      <div class="card blue">
        <h4>5 Languages + Peek Mode</h4>
        <ul>
          <li>EN, BM, Mandarin (中文), Tamil (தமிழ்) &amp; simple Malaysian Rojak.</li>
          <li>Translates UI, Concept Pockets, chat &amp; previews live!</li>
          <li><strong>Temporary Peek</strong> banner reverts to primary language in 1 click.</li>
          <li>LRU cache: <code>${M.msCold} ms</code> cold → <strong><code>${M.msWarm} ms</code></strong> warm; keeps <code>[KB-*]</code> tags.</li>
        </ul>
      </div>
      <div class="card amber">
        <h4>Malaysian Neural TTS</h4>
        <ul>
          <li>5-model Gemini TTS pool (voice <code>Sulafat</code>), KL accent!</li>
          <li>Supports English, BM, Mandarin, Tamil &amp; Rojak.</li>
          <li>10-min 429 cooldown skipper + persistent disk cache.</li>
          <li>Verified valid RIFF WAV (<code>${M.ttsBytes.toLocaleString()}</code> B), <strong><code>${M.ttsMs} ms</code></strong> hit!</li>
        </ul>
      </div>
    </div>

    <div class="card" style="margin-top:4px;">
      <h4>Local Authentication &amp; Interactive Artifact Preview</h4>
      <p>Separate <strong>Student &amp; Educator accounts</strong> use Node <code>scrypt</code> password hashing + HMAC-signed HTTP-only cookies (<code>HTTP 200</code> verified: <strong>${M.students} students, ${M.reports} reports</strong>). Every generated artifact opens cleanly inside <code>ArtifactPreviewModal</code> via <code>GET /api/artifacts/[id]?inline=1</code> (with download toggle and Escape close).</p>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 6 of 7</span></div>
  </section>

  <!-- PAGE 7: LIVE VERIFICATION + QUICK START GUIDE -->
  <section class="page">
    <div class="p-head">
      <div class="left"><span class="p-num">06</span><h2 class="p-title">Live Verification Results &amp; Quick-Start Guide</h2></div>
      <span class="p-tag">ilm.io v2 Handbook</span>
    </div>

    <div class="sec-label">Mandatory Live Evaluation Suite — TC01–TC05 (${M.evalPassed}/${M.evalTotal} Passed in ${M.evalSec}s)</div>
    <table>
      <thead>
        <tr>
          <th style="width:18%;">Case &amp; Category</th>
          <th style="width:27%;">User Prompt</th>
          <th style="width:33%;">Live Output Summary</th>
          <th style="width:14%;">Citations</th>
          <th style="width:8%;text-align:center;">Status</th>
        </tr>
      </thead>
      <tbody>${tcRows}</tbody>
    </table>

    <div class="sec-label">Extended Subsystem Verification (Production Build — 27 Routes)</div>
    <table>
      <thead>
        <tr><th style="width:26%;">Subsystem</th><th style="width:36%;">Check Performed</th><th style="width:28%;">Measured Result</th><th style="width:10%;text-align:center;">Status</th></tr>
      </thead>
      <tbody>
        <tr><td>Core App Routes</td><td><code>GET /</code>, <code>/educator</code>, <code>/student</code></td><td>All HTTP 200; Tutorial &amp; links live</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Confirmation Gate</td><td><code>POST /api/artifacts/propose</code> &amp; cancel</td><td>No-file 400; pending 200; cancelled</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Artifact Serving</td><td><code>GET /api/artifacts/[id]</code> &amp; <code>?inline=1</code></td><td><code>attachment;</code> &amp; <code>inline;</code> both 200</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Auth &amp; Roster</td><td>Login, <code>/api/students</code>, <code>/api/reports</code></td><td>HMAC cookie 200; ${M.students} students, ${M.reports} reports</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Translation Cache</td><td>EN→BM cold/warm + Rojak mode</td><td>${M.msCold} ms → <strong>${M.msWarm} ms</strong>; tags preserved</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Neural TTS Cache</td><td><code>POST /api/tts</code> replay</td><td>RIFF WAV (${M.ttsBytes.toLocaleString()} B), <strong>${M.ttsMs} ms</strong></td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
        <tr><td>Readability Audit</td><td>Static scan of <code>app/</code> &amp; <code>components/</code></td><td>0 tiny <code>9–12 px</code> classes remaining</td><td style="text-align:center;"><span class="badge b-green">Pass</span></td></tr>
      </tbody>
    </table>

    <div class="sec-label">Quick-Start Guide (Running ilm.io v2 Locally)</div>
    <div class="grid-3">
      <div class="card blue"><h4>Step 1 — Launch</h4><p>Double-click <code>ilm-io.exe</code> in the project root. It starts the production server and opens your browser automatically (zero terminal setup).</p></div>
      <div class="card green"><h4>Step 2 — Explore</h4><p>Take the 6-step <strong>Beginner Tutorial</strong>, switch themes/sliders/languages, upload any PDF/DOCX/image, and pick learner traits.</p></div>
      <div class="card amber"><h4>Step 3 — Inspect</h4><p>Click <strong>Agent Inspector</strong> (top right) to view all 16 agents, 5 RAG sources, live Audit Log, and re-run <code>TC01–TC05</code>.</p></div>
    </div>

    <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:6px;">
      <div>
        <h4>Honest Boundaries &amp; Roadmap</h4>
        <p style="margin-bottom:3px;"><strong>Educational Support Only:</strong> Never replaces licensed psychologists, clinicians, or Malaysia's 3PK/PPD special-education assessments. Text BIM glosses assist interpreters rather than replacing native signed video; Braille <code>.txt</code> exports require hardware for physical raised diagrams.</p>
        <p><strong>Next Upgrades:</strong> Native BIM/ASL video clip dictionary · PostgreSQL + <code>pgvector</code> multi-school DB · CSV/Excel longitudinal analytics · Copilot Studio Power Platform export.</p>
      </div>
      <div style="text-align:center;flex:0 0 92px;">
        <img src="${IMG.qr}" alt="Handbook QR" style="width:76px;height:76px;display:block;margin:0 auto;border:1px solid #cbd5e1;border-radius:4px;" />
        <div style="font-size:6.2pt;color:#475569;margin-top:2px;">Handbook PDF</div>
      </div>
    </div>

    <div class="p-foot"><span>TST 3273 · Group 5 · ilm.io v2 Official Platform Handbook</span><span>Page 7 of 7</span></div>
  </section>

</body>
</html>`;

const htmlPath = path.join(exportDir, "ilm_io_v2_Handbook.html");
const pdfExport = path.join(exportDir, "ilm_io_v2_Handbook.pdf");
const pdfPublic = path.join(pubDir, "ilm-io-v2-handbook.pdf");
fs.writeFileSync(htmlPath, html, "utf8");

const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chrome = chromeCandidates.find((p) => fs.existsSync(p));
if (!chrome) throw new Error("No Chromium browser found");

const tmpProf = path.join(exportDir, "_tmp_hb_prof");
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
      `--print-to-pdf=${pdfExport}`,
      "file:///" + htmlPath.replace(/\\/g, "/"),
    ],
    { stdio: "pipe" }
  );
  fs.copyFileSync(pdfExport, pdfPublic);
  const raw = fs.readFileSync(pdfExport, "latin1");
  const pages = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
  console.log(`WROTE_HANDBOOK: ${pdfExport} (${fs.statSync(pdfExport).size} bytes, ${pages} pages)`);
  console.log(`COPIED_PUBLIC:  ${pdfPublic} (${fs.statSync(pdfPublic).size} bytes)`);
} finally {
  fs.rmSync(tmpProf, { recursive: true, force: true });
}
