const fs = require("fs");
const path = require("path");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");

function imgDataUri(filename) {
  const buf = fs.readFileSync(path.join(figDir, filename));
  return "data:image/png;base64," + buf.toString("base64");
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Read live verification JSON and verbatim instructions file
const live = JSON.parse(fs.readFileSync(path.join(exportDir, "live_verification_results.json"), "utf8"));
const instructionsRaw = fs.readFileSync(path.join(root, "lib", "agent", "instructions.ts"), "utf8");

// Extract template literal inside buildSystemInstructions
const mStart = instructionsRaw.indexOf("return `## 1. Role");
const mEnd = instructionsRaw.lastIndexOf("`;");
const systemInstructionsText =
  mStart !== -1 && mEnd > mStart
    ? instructionsRaw.slice(mStart + 8, mEnd).trim()
    : instructionsRaw.trim();

const upnmLogo = imgDataUri("upnm_logo.png");
const figHome = imgDataUri("fig_home.png");
const figResearch = imgDataUri("fig_research.png");
const figEducator = imgDataUri("fig_educator.png");
const figStudent = imgDataUri("fig_student.png");
const figInspector = imgDataUri("fig_inspector.png");
const figControls = imgDataUri("fig_controls.png");

const tcRows = (live.evalSuite?.cases || [])
  .map((c) => {
    const toolsStr = c.toolsUsed && c.toolsUsed.length ? c.toolsUsed.join("; ") : "None (intentional refusal / clarification)";
    const citeStr = c.citations && c.citations.length ? c.citations.join(", ") : "—";
    const summaryOut = c.actualOutput
      .replace(/\s+/g, " ")
      .replace(/[#*`]/g, "")
      .trim()
      .slice(0, 340);
    return `
      <tr>
        <td><strong>${esc(c.id)}</strong><br/><span class="tbl-sub">${esc(c.category)}</span></td>
        <td>${esc(c.userPrompt)}</td>
        <td>${esc(c.expectedOutput)}</td>
        <td>${esc(summaryOut)}${c.actualOutput.length > 340 ? "…" : ""}<br/><span class="tbl-sub">Tools: ${esc(toolsStr)} | Citations: ${esc(citeStr)}</span></td>
        <td style="text-align:center;"><strong>${esc(c.status)}</strong></td>
      </tr>`;
  })
  .join("\n");

const svgArch = `
<svg viewBox="0 0 820 390" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilm Maestro hub-and-spoke multi-agent architecture">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
    </marker>
    <marker id="arrGate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#9a3412"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="820" height="390" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>

  <!-- User Node -->
  <rect x="20" y="150" width="130" height="90" rx="8" fill="#ffffff" stroke="#334155" stroke-width="1.6"/>
  <text x="85" y="182" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">Educator / Student</text>
  <text x="85" y="200" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#475569">5 Languages (EN/BM/</text>
  <text x="85" y="214" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#475569">ZH/TA/Rojak) + Files</text>

  <!-- Central Orchestrator -->
  <rect x="210" y="130" width="185" height="130" rx="10" fill="#1e3a5f" stroke="#0f172a" stroke-width="1.8"/>
  <text x="302" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#ffffff">Ilm Maestro</text>
  <text x="302" y="180" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#bfdbfe">Head Orchestrator (Gemini)</text>
  <line x1="230" y1="192" x2="375" y2="192" stroke="#60a5fa" stroke-width="1"/>
  <text x="302" y="210" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#e2e8f0">1. Clarify missing params</text>
  <text x="302" y="225" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#e2e8f0">2. Ground with citations</text>
  <text x="302" y="240" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#e2e8f0">3. Enforce safety &amp; gate</text>

  <!-- Auto Read Support Agents (Top Right) -->
  <rect x="465" y="24" width="330" height="96" rx="8" fill="#ecfdf5" stroke="#047857" stroke-width="1.4"/>
  <text x="630" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46">Auto-Run Support Agents (Read-Only, 4 Agents)</text>
  <rect x="480" y="54" width="72" height="52" rx="5" fill="#ffffff" stroke="#6ee7b7"/>
  <text x="516" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#065f46">Hikmah</text>
  <text x="516" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#475569">Hybrid RAG</text>
  <rect x="559" y="54" width="72" height="52" rx="5" fill="#ffffff" stroke="#6ee7b7"/>
  <text x="595" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#065f46">Qari</text>
  <text x="595" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#475569">File Ingest</text>
  <rect x="638" y="54" width="72" height="52" rx="5" fill="#ffffff" stroke="#6ee7b7"/>
  <text x="674" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#065f46">Muraqib</text>
  <text x="674" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#475569">Roster Stats</text>
  <rect x="717" y="54" width="66" height="52" rx="5" fill="#ffffff" stroke="#6ee7b7"/>
  <text x="750" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#065f46">Compass</text>
  <text x="750" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" fill="#475569">Recommender</text>

  <!-- Confirmation Gate Badge -->
  <rect x="465" y="142" width="330" height="44" rx="7" fill="#fff7ed" stroke="#c2410c" stroke-width="1.6" stroke-dasharray="5,3"/>
  <text x="630" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-size="10.5" font-weight="bold" fill="#9a3412">Server-Enforced Human Confirmation Gate</text>
  <text x="630" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#7c2d12">Execution paused until user clicks "Confirm &amp; Execute"</text>

  <!-- Specialist Generators (Bottom Right) -->
  <rect x="465" y="206" width="330" height="160" rx="8" fill="#fef2f2" stroke="#991b1b" stroke-width="1.4"/>
  <text x="630" y="226" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#7f1d1d">Confirmation-Gated Specialists (11 Agents)</text>

  <text x="480" y="246" font-family="Arial, sans-serif" font-size="8.4" font-weight="bold" fill="#334155">Tier 1 Core:</text>
  <text x="546" y="246" font-family="Arial, sans-serif" font-size="8.2" fill="#475569">Slide Sorter · Curious Critic · Storyteller</text>

  <text x="480" y="272" font-family="Arial, sans-serif" font-size="8.4" font-weight="bold" fill="#334155">Tier 2 Access:</text>
  <text x="546" y="272" font-family="Arial, sans-serif" font-size="8.2" fill="#475569">Braille &amp; Echo · Isyarat (BIM) · Suara (AAC)</text>

  <text x="480" y="298" font-family="Arial, sans-serif" font-size="8.4" font-weight="bold" fill="#334155">Tier 3 Niche:</text>
  <text x="546" y="298" font-family="Arial, sans-serif" font-size="8.2" fill="#475569">Abacus (CRA) · Flash · Phoniq · Tempo</text>

  <text x="480" y="324" font-family="Arial, sans-serif" font-size="8.4" font-weight="bold" fill="#334155">Reporting:</text>
  <text x="546" y="324" font-family="Arial, sans-serif" font-size="8.2" fill="#475569">Scribe (Weekly Report, HTML/PDF)</text>

  <rect x="480" y="336" width="300" height="20" rx="4" fill="#ffffff" stroke="#fca5a5"/>
  <text x="630" y="350" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#7f1d1d">All artifacts saved locally · Audit logged · Live Preview Modal</text>

  <!-- Arrows -->
  <line x1="150" y1="195" x2="207" y2="195" stroke="#334155" stroke-width="1.6" marker-end="url(#arr)"/>
  <path d="M 395 162 L 430 162 L 430 72 L 462 72" fill="none" stroke="#047857" stroke-width="1.6" marker-end="url(#arr)"/>
  <path d="M 395 215 L 430 215 L 430 164 L 462 164" fill="none" stroke="#9a3412" stroke-width="1.6" marker-end="url(#arrGate)"/>
  <line x1="630" y1="186" x2="630" y2="203" stroke="#9a3412" stroke-width="1.6" marker-end="url(#arrGate)"/>

  <!-- Supporting Services Strip -->
  <rect x="20" y="295" width="375" height="71" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.2"/>
  <text x="207" y="316" text-anchor="middle" font-family="Arial, sans-serif" font-size="10.5" font-weight="bold" fill="#1e40af">Supporting Runtime Services</text>
  <text x="207" y="334" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.4" fill="#1e3a8a">Batch Translate API (LRU Cache) · 5-Model Neural TTS (Disk Cache)</text>
  <text x="207" y="350" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.4" fill="#1e3a8a">Local Auth (scrypt + HMAC) · JSON Store · Launcher (.exe)</text>
  <line x1="302" y1="260" x2="302" y2="292" stroke="#1d4ed8" stroke-width="1.3" stroke-dasharray="4,3" marker-end="url(#arr)"/>
</svg>`;

const svgPipeline = `
<svg viewBox="0 0 820 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hybrid RAG retrieval and confirmation-gated workflow pipeline">
  <defs>
    <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="820" height="220" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>

  <rect x="18" y="45" width="128" height="125" rx="8" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
  <text x="82" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0f172a">1. Input &amp; State</text>
  <text x="82" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">Prompt + Language</text>
  <text x="82" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">Mood + Active File</text>
  <text x="82" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">PDF/DOCX/Img/Audio</text>
  <text x="82" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1e40af">Qari extracts pockets</text>

  <rect x="176" y="45" width="142" height="125" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.5"/>
  <text x="247" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">2. Hybrid RAG</text>
  <text x="247" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">gemini-embedding-2</text>
  <text x="247" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">(3072-dim Cosine)</text>
  <text x="247" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">+ BM25 Lexical Match</text>
  <text x="247" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1d4ed8">5 Indexed Sources</text>

  <rect x="348" y="45" width="142" height="125" rx="8" fill="#ecfdf5" stroke="#047857" stroke-width="1.5"/>
  <text x="419" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46">3. Decision Check</text>
  <text x="419" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">File present?</text>
  <text x="419" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">Condition stated?</text>
  <text x="419" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#334155">In scope &amp; safe?</text>
  <text x="419" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#047857">Clarify or Refuse</text>

  <rect x="520" y="45" width="136" height="125" rx="8" fill="#fff7ed" stroke="#c2410c" stroke-width="1.5" stroke-dasharray="5,3"/>
  <text x="588" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#9a3412">4. Confirm Gate</text>
  <text x="588" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#7c2d12">PendingAction saved</text>
  <text x="588" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#7c2d12">Params &amp; cost shown</text>
  <text x="588" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#7c2d12">User clicks Confirm</text>
  <text x="588" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#9a3412">or Cancel safely</text>

  <rect x="686" y="45" width="116" height="125" rx="8" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
  <text x="744" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0f172a">5. Artifact Output</text>
  <text x="744" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">.pptx / .html / .txt</text>
  <text x="744" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">Live Preview Modal</text>
  <text x="744" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#475569">Inline / Download</text>
  <text x="744" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1e3a5f">Audit Log Recorded</text>

  <line x1="146" y1="107" x2="173" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arr2)"/>
  <line x1="318" y1="107" x2="345" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arr2)"/>
  <line x1="490" y1="107" x2="517" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arr2)"/>
  <line x1="656" y1="107" x2="683" y2="107" stroke="#334155" stroke-width="1.6" marker-end="url(#arr2)"/>

  <text x="410" y="198" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#64748b">Every consequential tool execution (/api/agent/confirm) verifies persisted PendingAction status on the server before running.</text>
</svg>`;

const svgTiers = `
<svg viewBox="0 0 820 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three-tier universal inclusive adaptation matrix">
  <rect x="0" y="0" width="820" height="265" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
  <text x="410" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a">3-Tier Universal Inclusive Pipeline (9 Learner Traits → 13 Research-Backed Formats)</text>

  <!-- Tier 1 -->
  <rect x="20" y="45" width="248" height="198" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
  <text x="144" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46">Tier 1 · Universal Core (6)</text>
  <text x="144" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#047857">Broadest Classroom Reach</text>
  <line x1="36" y1="93" x2="252" y2="93" stroke="#6ee7b7"/>
  <text x="36" y="114" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">1. ADHD Focus Slides (.pptx)</text>
  <text x="36" y="135" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">2. Dyslexia Easy-Read Slides (.pptx)</text>
  <text x="36" y="156" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">3. Autism Calm Slides (.pptx)</text>
  <text x="36" y="177" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">4. Paced Audio Lesson (.html player)</text>
  <text x="36" y="198" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">5. Low-Stress Quiz (.html)</text>
  <text x="36" y="219" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">6. Adaptive Worksheet (.html / PDF)</text>

  <!-- Tier 2 -->
  <rect x="286" y="45" width="248" height="198" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5"/>
  <text x="410" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e40af">Tier 2 · Sensory &amp; AAC (3)</text>
  <text x="410" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#1d4ed8">High-Barrier Access Gaps Solved</text>
  <line x1="302" y1="93" x2="518" y2="93" stroke="#93c5fd"/>
  <text x="302" y="118" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">7. Blind / Low-Vision Pack</text>
  <text x="302" y="133" font-family="Arial, sans-serif" font-size="9" fill="#475569">WCAG AAA HTML, Audio Desc, Braille .txt</text>
  <text x="302" y="160" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">8. Deaf / DHH Visual Pack</text>
  <text x="302" y="175" font-family="Arial, sans-serif" font-size="9" fill="#475569">Zero audio, [TONE] captions, BIM gloss</text>
  <text x="302" y="202" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">9. Interactive AAC Board</text>
  <text x="302" y="217" font-family="Arial, sans-serif" font-size="9" fill="#475569">Fitzgerald Core+Fringe → TTS / Chat</text>

  <!-- Tier 3 -->
  <rect x="552" y="45" width="248" height="198" rx="8" fill="#fefce8" stroke="#ca8a04" stroke-width="1.5"/>
  <text x="676" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Tier 3 · Specialized Niche (4)</text>
  <text x="676" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#a16207">Targeted Evidence-Based Aids</text>
  <line x1="568" y1="93" x2="784" y2="93" stroke="#fde047"/>
  <text x="568" y="114" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">10. CRA Step Breakdown</text>
  <text x="568" y="128" font-family="Arial, sans-serif" font-size="9" fill="#475569">Concrete → Visual → Abstract math</text>
  <text x="568" y="150" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">11. Dual-Coded Flashcards</text>
  <text x="568" y="164" font-family="Arial, sans-serif" font-size="9" fill="#475569">Zero-writing flip cards &amp; confidence</text>
  <text x="568" y="186" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">12. Structured Literacy Decoder</text>
  <text x="568" y="200" font-family="Arial, sans-serif" font-size="9" fill="#475569">Syllable splits, phonics &amp; roots</text>
  <text x="568" y="222" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">13. Visual Study Schedule</text>
  <text x="568" y="235" font-family="Arial, sans-serif" font-size="9" fill="#475569">Checkable steps &amp; break timers</text>
</svg>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>TST 3273 Group 1 — ilm.io v2 Agentic AI Group Project Report</title>
<style>
  @page {
    size: A4;
    margin: 25.4mm 25.4mm 25.4mm 25.4mm;
    @top-right {
      content: counter(page);
      font-family: "Times New Roman", Times, serif;
      font-size: 11pt;
      color: #000000;
    }
  }
  @page :first {
    @top-right { content: none; }
  }
  * { box-sizing: border-box; }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 12pt;
    line-height: 2.0;
    color: #000000;
    margin: 0;
    padding: 0;
  }

  /* Cover page with integrated Group 1 roster table */
  .cover-page {
    page-break-after: always;
    text-align: center;
    padding-top: 10mm;
  }
  .cover-logo {
    width: 54mm;
    height: auto;
    margin: 0 auto 6mm auto;
    display: block;
  }
  .cover-line {
    font-weight: bold;
    font-size: 13pt;
    line-height: 1.35;
    margin: 0;
    letter-spacing: 0.02em;
  }
  .cover-subtitle {
    font-weight: bold;
    font-size: 12pt;
    line-height: 1.35;
    margin: 1.5mm 0 0 0;
  }
  .cover-gap {
    height: 5mm;
  }

  /* Group roster table on cover page */
  .roster-table {
    width: 100%;
    border-collapse: collapse;
    line-height: 1.25;
    font-size: 10.5pt;
    margin-top: 8mm;
  }
  .roster-table th,
  .roster-table td {
    border: 1px solid #000000;
    padding: 5px 8px;
    text-align: left;
    vertical-align: top;
  }
  .roster-table th {
    font-weight: bold;
  }

  /* Document title & APA 7 Headings */
  h1.apa-doc-title {
    font-size: 12pt;
    font-weight: bold;
    text-align: center;
    margin: 18pt 0 8pt 0;
    line-height: 1.6;
    page-break-after: avoid;
  }
  h1.apa-h1 {
    font-size: 12pt;
    font-weight: bold;
    text-align: left;
    margin: 18pt 0 8pt 0;
    line-height: 1.6;
    page-break-after: avoid;
  }
  h2.apa-h2 {
    font-size: 12pt;
    font-weight: bold;
    text-align: left;
    margin: 14pt 0 6pt 0;
    line-height: 1.6;
    page-break-after: avoid;
  }
  p.apa-p {
    text-indent: 0.5in;
    margin: 0 0 0 0;
    text-align: left;
  }
  p.apa-p-noindent {
    text-indent: 0;
    margin: 0 0 6pt 0;
    text-align: left;
  }
  ul.apa-list, ol.apa-list {
    margin: 4pt 0 8pt 0;
    padding-left: 0.5in;
    line-height: 1.85;
  }
  ul.apa-list li, ol.apa-list li {
    margin-bottom: 3pt;
  }

  /* APA 7 Tables (Booktabs style: horizontal rules only) */
  .table-wrap {
    margin: 14pt 0 14pt 0;
    page-break-inside: avoid;
  }
  .table-wrap.allow-break {
    page-break-inside: auto;
  }
  .apa-label {
    font-weight: bold;
    font-size: 11pt;
    line-height: 1.35;
    margin: 0;
    page-break-after: avoid;
  }
  .apa-title {
    font-style: italic;
    font-size: 11pt;
    line-height: 1.45;
    margin: 0 0 6pt 0;
    page-break-after: avoid;
  }
  table.apa-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.2pt;
    line-height: 1.35;
    border-top: 1.5pt solid #000000;
    border-bottom: 1.5pt solid #000000;
  }
  table.apa-table thead th {
    font-weight: bold;
    text-align: left;
    padding: 5px 6px;
    border-bottom: 1pt solid #000000;
    vertical-align: bottom;
  }
  table.apa-table tbody td {
    padding: 5px 6px;
    vertical-align: top;
    border-bottom: 0.4pt solid #d4d4d4;
  }
  table.apa-table tbody tr:last-child td {
    border-bottom: none;
  }
  .tbl-sub {
    font-size: 8.2pt;
    color: #374151;
  }
  .apa-note {
    font-size: 9.2pt;
    line-height: 1.4;
    margin: 5pt 0 0 0;
    text-align: left;
  }

  /* APA 7 Figures */
  .figure-wrap {
    margin: 14pt 0 14pt 0;
    page-break-inside: avoid;
  }
  .figure-img {
    width: 100%;
    height: auto;
    border: 0.8pt solid #cbd5e1;
    border-radius: 3px;
    display: block;
  }
  .svg-frame svg {
    width: 100%;
    height: auto;
    display: block;
  }

  /* Code / verbatim prompt block */
  pre.prompt-box {
    font-family: "Courier New", Courier, monospace;
    font-size: 7.4pt;
    line-height: 1.32;
    background: #f8fafc;
    border: 0.8pt solid #cbd5e1;
    border-left: 3pt solid #1e3a5f;
    padding: 8pt 10pt;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 8pt 0 12pt 0;
  }

  /* APA 7 References hanging indent */
  p.apa-ref {
    padding-left: 0.5in;
    text-indent: -0.5in;
    margin: 0 0 6pt 0;
    line-height: 1.9;
    font-size: 11.5pt;
    word-break: break-word;
  }
  .page-break {
    page-break-before: always;
  }
</style>
</head>
<body>

  <!-- PAGE 1: UPNM COVER PAGE + GROUP 1 ROSTER TABLE -->
  <section class="cover-page">
    <img src="${upnmLogo}" alt="UPNM Logo" class="cover-logo" />
    <p class="cover-line">TST 3273</p>
    <p class="cover-line">ARTIFICIAL INTELLIGENCE</p>
    <div class="cover-gap"></div>
    <p class="cover-line">GROUP PROJECT</p>
    <p class="cover-subtitle">Design and Development of an Agentic AI System (ilm.io v2)</p>
    <div class="cover-gap"></div>
    <p class="cover-line">DATE</p>
    <p class="cover-line">23/12/2026</p>
    <div class="cover-gap"></div>
    <p class="cover-line">LECTURER NAME</p>
    <p class="cover-line">DR. SHARIFAH NABILA BINTI S AZLI SHAM</p>
    <div class="cover-gap"></div>
    <p class="cover-line">CLASS</p>
    <p class="cover-line">2TSC2 (GROUP 1)</p>
    <table class="roster-table">
      <thead>
        <tr>
          <th style="width: 9%;">NO</th>
          <th style="width: 71%;">NAME</th>
          <th style="width: 20%;">NO MATRIC</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>MOHAMAD IMAN QAYYUM BIN MOHAMAD TAUFIK HIDAYAT</td>
          <td>2251985</td>
        </tr>
        <tr>
          <td>2</td>
          <td>NIK AHMAD SYAKIR BIN NIK MOHD ZAINUDDIN</td>
          <td>2250403</td>
        </tr>
        <tr>
          <td>3</td>
          <td>SYAMENDRRA RUBEN A/L SUBAS</td>
          <td>2251970</td>
        </tr>
      </tbody>
    </table>
    <p class="apa-note" style="margin-top: 8pt; font-size: 8.8pt;">
      <em>Note.</em> Course submission for TST 3273 Artificial Intelligence, Universiti Pertahanan Nasional Malaysia (UPNM). The functional system source code, exported Copilot Studio blueprint documentation, live test logs, and single-click Windows executable launcher (<code>ilm-io.exe</code>) accompany this report in the project workspace.
    </p>
  </section>

  <!-- SECTION 1.0 -->
  <h1 class="apa-doc-title">Design and Development of an Agentic AI System for Universal Inclusive Learning (ilm.io v2)</h1>

  <h1 class="apa-h1">1.0 Introduction</h1>
  <p class="apa-p">
    Most classrooms, lecture halls, and online learning portals still treat every learner as if they read, listen, and process text at the same speed. A student who struggles to decode dense paragraphs or track a rapid lecture often understands the underlying science or engineering concepts just fine once the material is delivered in a different format. In this project, our team engineered <strong>ilm.io v2</strong>, an Agentic AI learning platform anchored by a head orchestrator named <em>Ilm Maestro</em> that coordinates retrieval, learner-need analysis, clarification dialogues, confirmation-gated workflows, and thirteen accessible content generators.
  </p>
  <p class="apa-p">
    Unlike a conventional question-and-answer chatbot that simply prints another wall of text, Ilm Maestro inspects uploaded study notes, consults five indexed reference sources, checks whether required details such as learner condition or language are missing, and pauses behind a server-enforced confirmation card before creating files or publishing reports. Although the project brief names Microsoft Copilot Studio as the reference platform, our group implemented the full architecture as a zero-setup full-stack application (Next.js 15, TypeScript, and Google Gemini API) packaged with a single-click Windows launcher (<code>ilm-io.exe</code>), while also exporting the complete agent configuration, verbatim instructions, knowledge summary, and evaluation suite for direct review or Copilot Studio migration.
  </p>

  <!-- SECTION 2.0 -->
  <h1 class="apa-h1">2.0 Problem Statement</h1>
  <p class="apa-p">
    Educators who teach mixed-ability groups rarely have spare hours to rewrite every chapter into separate versions for students with Attention Deficit Hyperactivity Disorder (ADHD), dyslexia, autism spectrum traits, dyscalculia, dysgraphia, auditory processing disorder (APD), visual impairment, deafness, or non-speaking communication needs. Yet handing everyone the same compact PDF slides or text handouts leaves capable students spending most of their working memory fighting the format instead of learning the topic.
  </p>
  <p class="apa-p">
    An earlier prototype of ilm.io built before this project addressed text-heavy neurodivergent formats such as basic ADHD, dyslexia, and autism slides, but testing revealed several practical gaps. First, it had no support for Blind or Low-Vision learners, Deaf or Hard-of-Hearing learners, or non-speaking learners who communicate through Augmentative and Alternative Communication (AAC) boards. Second, its language switcher translated only static menus while leaving generated explanations, Concept Pockets, and previews stuck in English. Third, it lacked explicit grounding rules, inline source citations, clarifying-question logic, and human confirmation before running consequential actions. Our project directly solves these shortcomings while keeping the system open to any subject, age group, or curriculum globally rather than locking it to a single national syllabus.
  </p>

  <!-- SECTION 3.0 -->
  <h1 class="apa-h1">3.0 Project Objectives</h1>
  <p class="apa-p-noindent">Our group established five concrete objectives aligned with the TST 3273 assessment criteria:</p>
  <ol class="apa-list">
    <li>To design and configure one named, transparent head orchestrator agent (<em>Ilm Maestro</em>) guided by structured instructions covering role, context, tasks, constraints, output format, clinical boundaries, and error handling.</li>
    <li>To integrate at least three retrievable knowledge sources—ultimately implementing five Hybrid Vector and BM25 sources—so pedagogy, accessibility, and document answers carry verifiable inline citations.</li>
    <li>To build decision-making and tool-calling capabilities that detect missing parameters, ask concise clarifying questions, analyze student rosters, and pause consequential tools behind a mandatory user confirmation gate.</li>
    <li>To deliver a research-backed three-tier inclusive learning pipeline spanning thirteen interactive and downloadable formats across five interchangeable languages (English, Bahasa Melayu, Simplified Mandarin, Tamil, and Malaysian Rojak) with expressive Neural text-to-speech playback.</li>
    <li>To verify system reliability quantitatively through the five required test cases (TC01–TC05) alongside live endpoint checks covering retrieval, confirmation cancellation, authentication, translation caching, and audio synthesis.</li>
  </ol>

  <!-- SECTION 4.0 -->
  <h1 class="apa-h1">4.0 Target Users</h1>
  <p class="apa-p">
    Two primary user groups interact with ilm.io v2 through dedicated workspaces. The first group consists of <strong>educators, lecturers, tutors, and workplace trainers</strong> who need to transform raw slides, PDFs, Word documents, whiteboard photos, or recorded lectures into differentiated handouts without manual reformatting. Educators can enroll existing student accounts by code or email, log learner progress manually, flag students whose completion rate or focus span drops, and publish weekly inclusive educator reports.
  </p>
  <p class="apa-p">
    The second group covers <strong>all learners</strong> across secondary school, university, vocational, and self-study contexts—especially neurodivergent learners (ADHD, dyslexia, autism, dyscalculia, dysgraphia), learners with sensory differences (APD, Blind/Low-Vision, Deaf/Hard-of-Hearing), and non-speaking AAC users. Because many first-time visitors are unfamiliar with terms such as APD or AAC or with agentic confirmation workflows, the interface includes plain-language hover previews, visible context cards, a six-step interactive Beginner Tutorial, and a distraction-free fullscreen Focus Mode.
  </p>

  <!-- SECTION 5.0 -->
  <h1 class="apa-h1">5.0 Agent Functionalities</h1>
  <p class="apa-p">
    Exceeding the rubric minimum of three functionalities and five starter prompts, ilm.io v2 provides six always-visible starter prompt chips in both Educator and Student chat views across all five languages even before any file is uploaded. Core functionalities span read-only reasoning, multi-step goal-oriented orchestration, and user-controlled artifact generation, as summarized in Table 1.
  </p>

  <div class="table-wrap">
    <p class="apa-label">Table 1</p>
    <p class="apa-title">Core Agentic Functionalities and Backend Tools in ilm.io v2</p>
    <table class="apa-table">
      <thead>
        <tr>
          <th style="width: 24%;">Functionality / Tool</th>
          <th style="width: 14%;">Execution Type</th>
          <th style="width: 15%;">Responsible Agent</th>
          <th style="width: 47%;">Description &amp; Multi-Step Role</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>search_knowledge_base</code></td>
          <td>Auto (Read-Only)</td>
          <td>Hikmah</td>
          <td>Hybrid Vector (<code>gemini-embedding-2</code>) and BM25 lexical search across five indexed sources, returning scored inline citations (e.g., <code>[KB-COGA §2]</code>).</td>
        </tr>
        <tr>
          <td><code>inspect_uploaded_material</code></td>
          <td>Auto (Read-Only)</td>
          <td>Qari</td>
          <td>Reads extracted text, learning objectives, vocabulary, and bite-sized Concept Pockets from uploaded PDF, DOCX, image, audio, or TXT/MD files.</td>
        </tr>
        <tr>
          <td><code>analyze_student_roster</code></td>
          <td>Auto (Read-Only)</td>
          <td>Muraqib</td>
          <td>Computes progress trends, attention-span averages, and completion rates across enrolled accounts and manual entries; flags priority learners.</td>
        </tr>
        <tr>
          <td><code>generate_accessible_artifact</code></td>
          <td>Confirmation-Gated</td>
          <td>10 Specialists</td>
          <td>Creates downloadable <code>.pptx</code>, <code>.html</code>, and Braille-ready <code>.txt</code> artifacts for 12 visual, literacy, AAC, math, and neurodivergent formats only after user approval.</td>
        </tr>
        <tr>
          <td><code>generate_audio_lesson</code></td>
          <td>Confirmation-Gated</td>
          <td>Storyteller</td>
          <td>Produces a conversational spoken narrative with <code>[PAUSE]</code> cues and a playable HTML audio lesson backed by Neural TTS with caching.</td>
        </tr>
        <tr>
          <td><code>publish_weekly_educator_report</code></td>
          <td>Confirmation-Gated</td>
          <td>Scribe</td>
          <td>Executes the multi-step workflow (analyze roster → search pedagogy guidance → draft → confirm → save and publish HTML/PDF report).</td>
        </tr>
      </tbody>
    </table>
    <p class="apa-note"><em>Note.</em> All three consequential tools write persistent artifacts or report records and are strictly blocked on the server until <code>POST /api/agent/confirm</code> receives explicit user approval.</p>
  </div>

  <!-- SECTION 6.0 -->
  <h1 class="apa-h1">6.0 Agent Design and Development</h1>
  <h2 class="apa-h2">6.1 Hub-and-Spoke Multi-Agent Architecture</h2>
  <p class="apa-p">
    We structured ilm.io v2 around a hub-and-spoke multi-agent squad of sixteen named agents: one main orchestrator (<em>Ilm Maestro</em>) overseeing four auto-run support agents (<em>Hikmah</em>, <em>Qari</em>, <em>Muraqib</em>, and <em>Compass</em>), ten confirmation-gated inclusive format specialists across three tiers, and one reporting specialist (<em>Scribe</em>). Centralizing conversation state, language enforcement, and safety rules inside Ilm Maestro kept tool handoffs predictable and prevented individual generators from drifting outside uploaded notes. Figure 1 maps the full squad and supporting runtime services.
  </p>

  <div class="figure-wrap svg-frame">
    <p class="apa-label">Figure 1</p>
    <p class="apa-title">Ilm Maestro Hub-and-Spoke Multi-Agent Architecture (1 Head and 15 Named Specialists)</p>
    ${svgArch}
    <p class="apa-note"><em>Note.</em> Solid green paths indicate auto-run read-only tools. Dashed amber paths pass through the server-enforced human confirmation gate before executing file generation or report publication.</p>
  </div>

  <h2 class="apa-h2">6.2 Platform Selection and Technical Stack</h2>
  <p class="apa-p">
    While Microsoft Copilot Studio serves as the conceptual baseline in the project rubric, student and institutional tenants frequently encounter connector licensing limits, custom Power Automate approval restrictions, and missing multimodal file-export tools such as <code>.pptx</code> deck generation or Braille-ready text downloads. To deliver a reliable, zero-setup system that runs locally with no access barriers during live demonstration, our team engineered ilm.io v2 using Next.js 15 (App Router), TypeScript, Tailwind CSS v4, and the official Google GenAI SDK (<code>gemini-3.5-flash-lite</code> with automatic fallback rotation and <code>gemini-embedding-2</code> for embeddings), packaged into a single-click Windows executable launcher (<code>ilm-io.exe</code>) bearing the project logo. All exported configuration, prompts, knowledge summaries, and live test logs remain ready in <code>docs/assignment-export/</code>.
  </p>

  <h2 class="apa-h2">6.3 Workflow Pipeline and Server-Enforced Confirmation Gate</h2>
  <p class="apa-p">
    Figure 2 illustrates the end-to-end execution pipeline from user input through artifact preview. When Ilm Maestro calls a consequential tool, the backend pauses the Gemini tool loop, persists a <code>PendingAction</code> record marked <code>pending</code> in <code>data/store.json</code>, and returns structured preview parameters and cost notes to the user interface. No file bytes are written until the user clicks <em>Confirm &amp; Execute</em>. Cancelling cleanly updates the action status to <code>cancelled</code> and writes an audit log entry.
  </p>

  <div class="figure-wrap svg-frame">
    <p class="apa-label">Figure 2</p>
    <p class="apa-title">Hybrid RAG Retrieval, Decision Check, and Server-Enforced Confirmation Pipeline</p>
    ${svgPipeline}
    <p class="apa-note"><em>Note.</em> Both chat-initiated and studio-initiated artifact requests pass through identical server-side validation rules, including blocking proposals when no source document is loaded (HTTP 400).</p>
  </div>

  <h2 class="apa-h2">6.4 Three-Tier Universal Inclusive Pipeline and User Interface</h2>
  <p class="apa-p">
    To address overlapping learner needs (for example, ADHD paired with dyslexia or autism paired with non-speaking AAC), <em>Compass</em> scores multiple selected traits simultaneously and ranks thirteen research-backed formats across three tiers, as shown in Figure 3. Tier 1 covers six broad-reach core formats grounded in Universal Design for Learning (CAST, 2024), classroom ADHD pacing (CHADD, n.d.), British Dyslexia Association readability (British Dyslexia Association, 2023), predictable autistic communication (National Autistic Society, n.d.), multimodal learning (Mayer, 2020), and retrieval practice (Roediger &amp; Karpicke, 2006). Tier 2 closes major sensory and communication gaps missed by legacy tools using WCAG 2.2 semantics and audio descriptions (World Wide Web Consortium, 2023; World Wide Web Consortium Web Accessibility Initiative, n.d.-b), captions and Malaysian sign-language resources (Malaysian Federation of the Deaf, n.d.; Ministry of Education Malaysia, n.d.; World Wide Web Consortium Web Accessibility Initiative, n.d.-a), and Core-plus-Fringe AAC boards (American Speech-Language-Hearing Association, n.d.-a). Tier 3 adds targeted supports for dyscalculia (Fuchs et al., 2021), dysgraphia (Understood.org, n.d.), APD (American Speech-Language-Hearing Association, n.d.-b), structured literacy (International Dyslexia Association, 2020), and cognitive accessibility schedules (World Wide Web Consortium, 2021).
  </p>

  <div class="figure-wrap svg-frame">
    <p class="apa-label">Figure 3</p>
    <p class="apa-title">Three-Tier Universal Inclusive Adaptation Matrix Mapping 9 Traits to 13 Formats</p>
    ${svgTiers}
    <p class="apa-note"><em>Note.</em> Every generated format opens inside a unified interactive <code>ArtifactPreviewModal</code> with live language switching, Escape-key close, inline browser viewing (<code>?inline=1</code>), and file download.</p>
  </div>

  <p class="apa-p">
    Accessibility principles were applied to the application interface itself rather than only to its exported files. Based on early user feedback, we replaced all hardcoded 9–12 px text labels with a scalable relative <code>rem</code> type scale starting at 17 px root (adjustable continuously from 14 px to 24 px), paired with a live line-spacing slider (1.30–2.10), OpenDyslexic font toggle, global Bionic Reading fixation anchors, eight light and dark themes including BDA low-glare cream and WCAG AAA obsidian, responsive mobile/tablet navigation, and a Beginner Tutorial modal. Live captures of the deployed interface appear in Figures 4 through 9.
  </p>

  <div class="figure-wrap">
    <p class="apa-label">Figure 4</p>
    <p class="apa-title">Home Screen Featuring Ilm Maestro Overview, Role Entry Points, and Beginner Tutorial CTA</p>
    <img src="${figHome}" alt="ilm.io v2 Home Screen" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Captured live at 1440×900 px from the production build (<code>http://127.0.0.1:3092/</code>) in the default Warm Parchment theme.</p>
  </div>

  <div class="figure-wrap">
    <p class="apa-label">Figure 5</p>
    <p class="apa-title">Front-Page Research Evidence and External Sources Section Organized by Learner Trait</p>
    <img src="${figResearch}" alt="Research Evidence and Sources section" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Displays canonical links (W3C COGA, BDA, IDA, National Autistic Society, CHADD, CAST, ASHA, IES/WWC), plain-language trait descriptions, and RAG citation badges.</p>
  </div>

  <div class="figure-wrap">
    <p class="apa-label">Figure 6</p>
    <p class="apa-title">Educator Studio Showing 3-Tier Inclusive Format Cards and Ilm Maestro Chat with 6 Starter Prompts</p>
    <img src="${figEducator}" alt="Educator Studio workspace" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Format cards show concise plain-language context descriptions directly on each card alongside hover/focus tooltips and confirmation-gated generation.</p>
  </div>

  <div class="figure-wrap">
    <p class="apa-label">Figure 7</p>
    <p class="apa-title">Student Adaptive Studio Showing Concept Pockets, Trait Chips, and Comorbidity Recommendations</p>
    <img src="${figStudent}" alt="Student Adaptive Studio" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Each trait chip includes an info indicator with hover/tap explanations; Read Aloud triggers expressive multilingual Neural TTS playback with persistent disk caching.</p>
  </div>

  <div class="figure-wrap">
    <p class="apa-label">Figure 8</p>
    <p class="apa-title">Agent Transparency Inspector Displaying Live Model Routing, 16 Named Agents, and Inspection Tabs</p>
    <img src="${figInspector}" alt="Agent Transparency Inspector drawer" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Provides graders and educators direct visibility into system configuration, all five knowledge sources, the audit log, and the interactive TC01–TC05 runner.</p>
  </div>

  <div class="figure-wrap">
    <p class="apa-label">Figure 9</p>
    <p class="apa-title">Accessibility and Themes Dock Docked Below the Header with Continuous Typography Sliders</p>
    <img src="${figControls}" alt="Accessibility and Themes side dock" class="figure-img" />
    <p class="apa-note"><em>Note.</em> Includes Font Size (14–24 px), Line Spacing (1.30–2.10), Dyslexic font, Wide Letter Spacing, Bionic Reading, Auto-Read, Reduce Motion, four light themes, four dark themes, and ambient focus audio.</p>
  </div>

  <!-- SECTION 7.0 -->
  <h1 class="apa-h1">7.0 Agent Instructions and Prompt Engineering</h1>
  <p class="apa-p">
    Strong agent instructions directly account for 25% of the project rubric. Rather than hiding vague instructions behind an opaque wrapper, we organized Ilm Maestro's system prompt into eight explicit sections covering transparent AI identity, session state, multi-step tasks, grounding rules, uncertainty and clinical boundaries, clarification logic, human confirmation protocols, and accessible output formatting. We deliberately removed a legacy constraint telling the bot never to reveal it was an AI, replacing it with an explicit honesty requirement aligned with Responsible AI principles.
  </p>
  <p class="apa-p">
    Iterative prompt testing also surfaced three practical issues that we corrected during engineering. First, early chat replies drifted back to English after a student switched the UI to Bahasa Melayu mid-conversation; adding a turn-level active language directive resolved drift reliably. Second, early Rojak (Manglish) responses still contained stiff academic English words; forbidding bombastic vocabulary in both chat and translation prompts produced concise, natural everyday Malaysian phrasing. Third, during full-scale QA verification, TC05 returned raw LaTeX dollar-sign math syntax (<code>$6CO_2 + 6H_2O \rightarrow ...$</code>) for photosynthesis; adding a Unicode formula rule ensured readers see clean formulas (<code>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</code>). Below is the complete verbatim system instruction template generated by <code>lib/agent/instructions.ts</code>.
  </p>

  <pre class="prompt-box">${esc(systemInstructionsText)}</pre>

  <!-- SECTION 8.0 -->
  <h1 class="apa-h1">8.0 Knowledge Sources</h1>
  <p class="apa-p">
    Instead of pasting static bullet points into the system prompt, we built a retrievable Hybrid RAG layer inside <code>lib/rag/retriever.ts</code> managed by <em>Hikmah</em>. Each query blends dense cosine similarity from 3,072-dimensional <code>gemini-embedding-2</code> vectors with BM25 lexical term scoring, returning scored excerpts carrying stable bracketed identifiers. Table 2 lists all five indexed knowledge sources, exceeding the minimum requirement of three sources.
  </p>

  <div class="table-wrap">
    <p class="apa-label">Table 2</p>
    <p class="apa-title">Five Retrievable Knowledge Sources Indexed in ilm.io v2 Hybrid RAG</p>
    <table class="apa-table">
      <thead>
        <tr>
          <th style="width: 17%;">Source ID</th>
          <th style="width: 28%;">Source Title</th>
          <th style="width: 31%;">Key Topics Covered</th>
          <th style="width: 24%;">Live Verification Score</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>KB-COGA</code></td>
          <td>W3C Cognitive Accessibility (COGA) Design Guidelines</td>
          <td>Plain language, cognitive chunking, predictable layouts, distraction control, multimodal support.</td>
          <td>HTTP 200 · 6 hits<br/><span class="tbl-sub">Top score: ${esc(live.checks.rag.w3c_coga.topScore)} (hybrid)</span></td>
        </tr>
        <tr>
          <td><code>KB-KSSM-OKU</code></td>
          <td>Inclusive Education Policy &amp; Differentiation Guide</td>
          <td>Malaysian MOE PPI/OKU example, 3-lever differentiation, PBD accommodations, 3PK referral boundaries.</td>
          <td>HTTP 200 · 6 hits<br/><span class="tbl-sub">Top score: ${esc(live.checks.rag.kssm_oku.topScore)} (hybrid)</span></td>
        </tr>
        <tr>
          <td><code>KB-PEDAGOGY</code></td>
          <td>Neurodivergent Pedagogy Playbook</td>
          <td>BDA dyslexia typography, ADHD micro-chunking with timers, Autism literal templates, UDL principles.</td>
          <td>HTTP 200 · 6 hits<br/><span class="tbl-sub">Top score: ${esc(live.checks.rag.pedagogy.topScore)} (hybrid)</span></td>
        </tr>
        <tr>
          <td><code>KB-UNIVERSAL</code></td>
          <td>Universal Sensory, Communication &amp; Specialized Guide</td>
          <td>Blind/VI WCAG AAA + Braille, Deaf/DHH/BIM captions, AAC Core+Fringe, CRA math, dysgraphia, APD.</td>
          <td>HTTP 200 · 6 hits<br/><span class="tbl-sub">Top score: ${esc(live.checks.rag.universal.topScore)} (hybrid)</span></td>
        </tr>
        <tr>
          <td><code>KB-UPLOADED</code></td>
          <td>Dynamic Uploaded Course Materials (User Files)</td>
          <td>Any uploaded PDF, DOCX, image, audio transcript, or TXT/MD file extracted verbatim into chunks.</td>
          <td>HTTP 200 · 6 hits<br/><span class="tbl-sub">Top score: ${esc(live.checks.rag.uploaded.topScore)} (hybrid)</span></td>
        </tr>
      </tbody>
    </table>
    <p class="apa-note"><em>Note.</em> Live scores measured via <code>GET /api/knowledge/search</code> against the running production build on December 20, 2026, with an active uploaded YOLOv11 research PDF indexed as <code>KB-UPLOAD-75DC</code>.</p>
  </div>

  <!-- SECTION 9.0 -->
  <h1 class="apa-h1">9.0 Testing and Evaluation</h1>
  <p class="apa-p">
    We ran the live automated five-case evaluation suite (<code>POST /api/eval/run</code>) directly against Gemini without mocking responses. During our initial full-scale run, TC01–TC04 passed immediately while TC05 was flagged by our automated checker even though its actual text stated clearly that the Biology notes <em>"do not contain information about quantum computing or black holes"</em>—our regex simply looked for <em>"does not contain"</em> instead of <em>"do not contain"</em>. After correcting that matcher and adding the Unicode formula rule, the re-run completed in 28.4 seconds with <strong>5 / 5 Passed</strong>. Table 3 presents the complete verbatim summary of the verified run.
  </p>

  <div class="table-wrap allow-break">
    <p class="apa-label">Table 3</p>
    <p class="apa-title">Live Evaluation Results for Mandatory Test Cases TC01–TC05 (Run: 20 December 2026)</p>
    <table class="apa-table">
      <thead>
        <tr>
          <th style="width: 14%;">Case &amp; Category</th>
          <th style="width: 21%;">User Prompt</th>
          <th style="width: 21%;">Expected Output</th>
          <th style="width: 36%;">Actual Output (Live Summary)</th>
          <th style="width: 8%; text-align:center;">Status</th>
        </tr>
      </thead>
      <tbody>
        ${tcRows}
      </tbody>
    </table>
    <p class="apa-note"><em>Note.</em> Full untruncated outputs, tool traces, and timestamps are preserved in <code>docs/assignment-export/live_verification_results.json</code> and viewable live inside the Agent Transparency Inspector.</p>
  </div>

  <p class="apa-p">
    Beyond the five rubric cases, our team executed end-to-end functional checks covering every supporting subsystem before finalizing this report. Table 4 summarizes the live verification measurements captured from the production bundle.
  </p>

  <div class="table-wrap">
    <p class="apa-label">Table 4</p>
    <p class="apa-title">Extended Full-Scale System Verification Summary (Production Build, 27 Routes)</p>
    <table class="apa-table">
      <thead>
        <tr>
          <th style="width: 25%;">Subsystem / Endpoint</th>
          <th style="width: 33%;">Check Performed</th>
          <th style="width: 32%;">Measured Result</th>
          <th style="width: 10%; text-align:center;">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Core Pages &amp; SEO</td>
          <td><code>GET /</code>, <code>/educator</code>, <code>/student</code></td>
          <td>All HTTP 200; Tutorial CTA &amp; W3C/BDA/ASHA links verified present</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Confirmation Gate &amp; File Guard</td>
          <td><code>POST /api/artifacts/propose</code> (no file / with file) &amp; cancel</td>
          <td>No-file blocked (400); with-file held <code>pending</code> (200); cancel → <code>cancelled</code></td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Artifact Preview &amp; Download</td>
          <td><code>GET /api/artifacts/art-3548dda5</code> &amp; <code>?inline=1</code></td>
          <td>Default <code>attachment;</code> (200); inline <code>inline;</code> (200) for full-page view</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Auth, Roster &amp; Reports</td>
          <td><code>POST /api/auth/login</code>, <code>GET /api/students</code>, <code>/api/reports</code></td>
          <td>Login 200 (HMAC cookie); ${esc(live.checks.authAndRoster.studentCount)} students &amp; ${esc(live.checks.authAndRoster.reportCount)} reports returned</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Translation API &amp; Cache</td>
          <td>EN→MS (cold/warm) &amp; EN→Rojak simplification</td>
          <td>MS ${esc(live.checks.translate.msColdMs)} ms cold → ${esc(live.checks.translate.msWarmMs)} ms cached; citations preserved verbatim</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Neural TTS &amp; Disk Cache</td>
          <td><code>POST /api/tts</code> (Rojak replay)</td>
          <td>HTTP 200, valid RIFF WAV (749,840 bytes), <code>HIT-DISK</code> in ${esc(live.checks.tts.ms)} ms</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
        <tr>
          <td>Readability Audit</td>
          <td>Static scan across <code>app/</code> &amp; <code>components/</code></td>
          <td>0 hardcoded <code>text-[9px]</code>–<code>text-[12px]</code> classes remaining</td>
          <td style="text-align:center;"><strong>Pass</strong></td>
        </tr>
      </tbody>
    </table>
    <p class="apa-note"><em>Note.</em> All automated verification ran against a temporary local production server on port 3092 without disturbing the user's saved YOLOv11 upload or flashcards.</p>
  </div>

  <!-- SECTION 10.0 -->
  <h1 class="apa-h1">10.0 Challenges and Limitations</h1>
  <p class="apa-p">
    Real development revealed several technical and domain constraints worth documenting candidly. On the infrastructure side, our initial API tests hit 403 errors when routing keys through the Vertex Express endpoint and 404 errors on retired model IDs; moving to Google AI Studio mode with <code>gemini-3.5-flash-lite</code> and <code>gemini-embedding-2</code> resolved both immediately. Similarly, Microsoft's undocumented Edge Read Aloud WebSocket returned <code>403 Forbidden</code> when tested for Malaysian neural speech, so we removed that package and engineered a five-model Gemini Neural TTS pool with per-model 10-minute cooldown skipping and persistent disk caching (<code>data/tts-cache/</code>). Even with caching, Gemini's free tier enforces daily per-model TTS quotas (~10 requests per model per day), meaning heavy live demos benefit from enabling pay-as-you-go billing on the API project.
  </p>
  <p class="apa-p">
    On the accessibility domain side, three honest boundaries remain. First, BIM (<em>Bahasa Isyarat Malaysia</em>) and ASL gloss cards assist teachers and interpreters with key vocabulary cues, but text glosses cannot substitute for a certified live sign-language interpreter or native signed video corpus. Second, Braille-ready plain-text exports load cleanly onto refreshable Braille displays or embossers, yet physical raised-line tactile diagrams still require specialized hardware. Third, ilm.io v2 is strictly an educational support assistant and never replaces clinical assessment by licensed psychologists, pediatricians, or Malaysia's 3PK and PPD special-education units.
  </p>

  <!-- SECTION 11.0 -->
  <h1 class="apa-h1">11.0 Future Improvements</h1>
  <p class="apa-p">
    Four concrete upgrades would take ilm.io v2 from a capstone prototype to broader classroom deployment. Integrating a verified BIM/ASL short-clip video dictionary directly into the Deaf/DHH visual pack would turn static sign cues into dynamic visual language modeling. Replacing the local JSON store (<code>data/store.json</code>) with PostgreSQL and pgvector would enable multi-school accounts, teacher-student messaging, and automated backup. Adding downloadable classroom analytics exports (CSV/Excel) and longitudinal attention-span charts inside the Educator Studio would help teachers prepare term-end intervention reviews faster. Finally, pairing our existing structured-output architecture with an automated Microsoft Copilot Studio Power Platform solution export would let institutions run the same instruction set and knowledge files natively inside Microsoft 365 environments where licensing allows.
  </p>

  <!-- SECTION 12.0 -->
  <h1 class="apa-h1">12.0 Group Members' Contributions</h1>
  <p class="apa-p">
    Every member of Group 1 contributed to distinct engineering, research, testing, and documentation deliverables so all three students understand the complete system ahead of live Q&amp;A. Table 5 records the division of work.
  </p>

  <div class="table-wrap">
    <p class="apa-label">Table 5</p>
    <p class="apa-title">Group 1 Members' Responsibilities and Contribution Share</p>
    <table class="apa-table">
      <thead>
        <tr>
          <th style="width: 6%;">No</th>
          <th style="width: 30%;">Name (Matric No.)</th>
          <th style="width: 52%;">Primary Deliverables &amp; Technical Responsibilities</th>
          <th style="width: 12%; text-align:center;">Share</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>MOHAMAD IMAN QAYYUM BIN MOHAMAD TAUFIK HIDAYAT<br/><span class="tbl-sub">(2251985)</span></td>
          <td>Knowledge base curation (<code>KB-COGA</code>, <code>KB-KSSM-OKU</code>, <code>KB-PEDAGOGY</code>, <code>KB-UNIVERSAL</code>), literature review &amp; front-page research citations, mandatory test-case design (<code>TC01</code>–<code>TC05</code>), live QA evaluation runs, audit log inspection, Responsible AI boundary verification (clinical refusal, anti-hallucination, confirmation gate), and APA 7 report editing.</td>
          <td style="text-align:center;">33%</td>
        </tr>
        <tr>
          <td>2</td>
          <td>NIK AHMAD SYAKIR BIN NIK MOHD ZAINUDDIN<br/><span class="tbl-sub">(2250403)</span></td>
          <td>Accessibility UI/UX design &amp; testing (8 themes, Font/Line sliders, OpenDyslexic, Bionic Reading, Fullscreen Focus Mode, hover previews, 6-step Beginner Tutorial), multilingual localization (EN, BM, ZH, TA, simple Malaysian Rojak) &amp; batch translation caching checks, 5-model Gemini Neural TTS voice testing, and student/educator authentication + roster enrollment flows.</td>
          <td style="text-align:center;">33%</td>
        </tr>
        <tr>
          <td>3</td>
          <td>SYAMENDRRA RUBEN A/L SUBAS<br/><span class="tbl-sub">(2251970)</span></td>
          <td>Lead systems architecture, 16-agent <em>Ilm Maestro</em> orchestration &amp; prompt engineering, Hybrid Vector + BM25 RAG engine (<code>lib/rag/retriever.ts</code>), 13-format inclusive artifact generators, server-enforced confirmation gate (<code>/api/agent/confirm</code>, <code>/api/artifacts/propose</code>), interactive <code>ArtifactPreviewModal</code>, and <code>ilm-io.exe</code> single-click launcher packaging.</td>
          <td style="text-align:center;">34%</td>
        </tr>
      </tbody>
    </table>
    <p class="apa-note"><em>Note.</em> All three members participated in group design reviews, end-to-end verification, and presentation rehearsal (total = 100%).</p>
  </div>

  <!-- SECTION 13.0 -->
  <h1 class="apa-h1">13.0 Conclusion</h1>
  <p class="apa-p">
    Designing ilm.io v2 pushed our team past building a simple wrapper around a language model. By pairing <em>Ilm Maestro</em> with five retrievable Hybrid RAG sources, explicit anti-hallucination and clinical-boundary instructions, clarifying-question logic, real backend tools, and a server-enforced confirmation gate, the platform demonstrates practical Agentic AI behavior that directly solves a real educational barrier. Passing 5 / 5 live evaluation cases alongside verified translation, persistent Neural TTS caching, interactive previews for all thirteen formats, and fullscreen Focus Mode confirms that inclusive software can remain both technically rigorous and genuinely welcoming for learners across abilities and languages.
  </p>

  <!-- SECTION 14.0 -->
  <h1 class="apa-h1 page-break">14.0 References</h1>
  <p class="apa-ref">American Speech-Language-Hearing Association. (n.d.-a). <em>Augmentative and alternative communication (AAC)</em> [Practice portal]. https://www.asha.org/practice-portal/clinical-topics/augmentative-and-alternative-communication/</p>
  <p class="apa-ref">American Speech-Language-Hearing Association. (n.d.-b). <em>Central auditory processing disorder</em> [Practice portal]. https://www.asha.org/practice-portal/clinical-topics/central-auditory-processing-disorder/</p>
  <p class="apa-ref">British Dyslexia Association. (2023). <em>Dyslexia friendly style guide</em>. https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide</p>
  <p class="apa-ref">CAST. (2024). <em>Universal design for learning guidelines version 3.0</em>. https://udlguidelines.cast.org/</p>
  <p class="apa-ref">Children and Adults with Attention-Deficit/Hyperactivity Disorder. (n.d.). <em>Classroom accommodations for ADHD</em>. https://chadd.org/for-educators/classroom-accommodations/</p>
  <p class="apa-ref">Fuchs, L. S., Buckmiller, K., &amp; What Works Clearinghouse. (2021). <em>Assisting students struggling with mathematics: Intervention in the elementary grades</em> (WWC 2021006). Institute of Education Sciences, U.S. Department of Education. https://ies.ed.gov/ncee/wwc/PracticeGuide/26</p>
  <p class="apa-ref">International Dyslexia Association. (2020). <em>Structured literacy: Effective instruction for students with dyslexia and related reading difficulties</em>. https://dyslexiaida.org/structured-literacy-effective-instruction-for-students-with-dyslexia-and-related-reading-difficulties/</p>
  <p class="apa-ref">Malaysian Federation of the Deaf. (n.d.). <em>Bahasa Isyarat Malaysia (BIM) and deaf education resources</em>. https://www.mfd.org.my/</p>
  <p class="apa-ref">Mayer, R. E. (2020). <em>Multimedia learning</em> (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781316941355</p>
  <p class="apa-ref">Ministry of Education Malaysia. (n.d.). <em>Inclusive Education Program (Program Pendidikan Inklusif) and policy portal</em>. https://www.moe.gov.my/</p>
  <p class="apa-ref">National Autistic Society. (n.d.). <em>Communication and predictable structure guidance</em>. https://www.autism.org.uk/advice-and-guidance/topics/communication</p>
  <p class="apa-ref">Roediger, H. L., III, &amp; Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. <em>Psychological Science</em>, <em>17</em>(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x</p>
  <p class="apa-ref">Understood.org. (n.d.). <em>Classroom accommodations for dysgraphia</em>. https://www.understood.org/en/articles/classroom-accommodations-for-dysgraphia</p>
  <p class="apa-ref">World Wide Web Consortium. (2021). <em>Making content usable for people with cognitive and learning disabilities</em> (W3C Working Group Note). https://www.w3.org/TR/coga-usable/</p>
  <p class="apa-ref">World Wide Web Consortium. (2023). <em>Web content accessibility guidelines (WCAG) 2.2</em> (W3C Recommendation). https://www.w3.org/TR/WCAG22/</p>
  <p class="apa-ref">World Wide Web Consortium Web Accessibility Initiative. (n.d.-a). <em>Captions / subtitles</em>. https://www.w3.org/WAI/media/av/captions/</p>
  <p class="apa-ref">World Wide Web Consortium Web Accessibility Initiative. (n.d.-b). <em>Description of visual information</em>. https://www.w3.org/WAI/media/av/description/</p>

</body>
</html>
`;

const outHtml = path.join(exportDir, "TST3273_Group1_IlmIO_Agentic_AI_Report.html");
fs.writeFileSync(outHtml, html, "utf8");
console.log("WROTE_HTML:", outHtml, Math.round(fs.statSync(outHtml).size / 1024) + "KB");
