const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = "e:\\ilm.io";
const exportDir = path.join(root, "docs", "assignment-export");
const figDir = path.join(exportDir, "figures");
const pubDir = path.join(root, "public");
fs.mkdirSync(pubDir, { recursive: true });

function imgDataUri(filename) {
  return "data:image/png;base64," + fs.readFileSync(path.join(figDir, filename)).toString("base64");
}

const IMG = {
  logo: imgDataUri("upnm_logo.png"),
  qr: imgDataUri("qr_handbook.png"),
  arch: imgDataUri("fig_diag_arch.png"),
  tiers: imgDataUri("fig_diag_tiers.png"),
  home: imgDataUri("fig_home.png"),
  controls: imgDataUri("fig_controls.png"),
  student: imgDataUri("fig_student.png"),
  educator: imgDataUri("fig_educator.png"),
};

// Custom Inline SVG: Before / After Infographic (Page 2)
const svgBeforeAfter = `
<svg viewBox="0 0 780 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Before and after ilm.io v2">
  <rect x="0" y="0" width="780" height="185" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- BEFORE -->
  <rect x="18" y="20" width="215" height="145" rx="12" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.8"/>
  <rect x="18" y="20" width="215" height="30" rx="12" fill="#dc2626"/>
  <rect x="18" y="38" width="215" height="12" fill="#dc2626"/>
  <text x="125" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="800" fill="#ffffff">BEFORE · ONE RIGID FILE</text>
  <!-- Wall of text lines -->
  <rect x="38" y="64" width="175" height="7" rx="3" fill="#fca5a5"/>
  <rect x="38" y="77" width="160" height="7" rx="3" fill="#fca5a5"/>
  <rect x="38" y="90" width="175" height="7" rx="3" fill="#fca5a5"/>
  <rect x="38" y="103" width="145" height="7" rx="3" fill="#fca5a5"/>
  <rect x="38" y="116" width="170" height="7" rx="3" fill="#fca5a5"/>
  <text x="125" y="148" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#991b1b">Hard to read · Overwhelming</text>

  <!-- Arrow 1 -->
  <polygon points="246,85 280,85 280,74 300,92 280,110 280,99 246,99" fill="#1e3a5f"/>

  <!-- ENGINE: ilm.io v2 -->
  <rect x="312" y="28" width="156" height="129" rx="16" fill="#1e3a5f"/>
  <circle cx="390" cy="70" r="24" fill="#34d399"/>
  <text x="390" y="77" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="#0f172a">✦</text>
  <text x="390" y="114" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="#ffffff">ilm.io v2</text>
  <text x="390" y="133" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.8" fill="#bfdbfe">Adapts safely</text>
  <text x="390" y="146" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.8" fill="#bfdbfe">in 5 languages</text>

  <!-- Arrow 2 -->
  <polygon points="480,85 514,85 514,74 534,92 514,110 514,99 480,99" fill="#059669"/>

  <!-- AFTER -->
  <rect x="546" y="20" width="216" height="145" rx="12" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1.8"/>
  <rect x="546" y="20" width="216" height="30" rx="12" fill="#059669"/>
  <rect x="546" y="38" width="216" height="12" fill="#059669"/>
  <text x="654" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="800" fill="#ffffff">AFTER · 13 FRIENDLY WAYS</text>
  <!-- 4 Mini output pills -->
  <rect x="562" y="60" width="88" height="30" rx="7" fill="#ffffff" stroke="#059669"/>
  <text x="606" y="79" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#065f46">Calm Slides</text>
  <rect x="658" y="60" width="88" height="30" rx="7" fill="#ffffff" stroke="#059669"/>
  <text x="702" y="79" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#065f46">Read Aloud</text>
  <rect x="562" y="98" width="88" height="30" rx="7" fill="#ffffff" stroke="#2563eb"/>
  <text x="606" y="117" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#1e40af">Blind &amp; Deaf</text>
  <rect x="658" y="98" width="88" height="30" rx="7" fill="#ffffff" stroke="#d97706"/>
  <text x="702" y="117" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#92400e">Tap-to-Talk</text>
  <text x="654" y="149" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#065f46">Clear · Calm · Interactive</text>
</svg>`;

// Custom Inline SVG: Everyday Kitchen Analogy (Page 3)
const svgAnalogy = `
<svg viewBox="0 0 780 135" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simple kitchen analogy for ilm.io v2">
  <rect x="0" y="0" width="780" height="135" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>

  <rect x="16" y="16" width="172" height="103" rx="10" fill="#eff6ff" stroke="#1e3a5f" stroke-width="1.5"/>
  <text x="102" y="42" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22">👨‍🍳</text>
  <text x="102" y="64" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#1e3a5f">1. Head Chef</text>
  <text x="102" y="82" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">Ilm Maestro listens &amp;</text>
  <text x="102" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">asks if anything's missing</text>

  <text x="200" y="72" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#64748b">→</text>

  <rect x="212" y="16" width="172" height="103" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
  <text x="298" y="42" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22">📚</text>
  <text x="298" y="64" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#065f46">2. Smart Library</text>
  <text x="298" y="82" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">Checks 5 real guides</text>
  <text x="298" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">&amp; your uploaded notes</text>

  <text x="396" y="72" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#64748b">→</text>

  <rect x="408" y="16" width="172" height="103" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="1.5"/>
  <text x="494" y="42" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22">🛑</text>
  <text x="494" y="64" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#92400e">3. Safety Brake</text>
  <text x="494" y="82" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">Stops &amp; asks "OK?"</text>
  <text x="494" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">before creating any file</text>

  <text x="592" y="72" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#64748b">→</text>

  <rect x="604" y="16" width="160" height="103" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="684" y="42" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22">🎁</text>
  <text x="684" y="64" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#991b1b">4. 11 Makers</text>
  <text x="684" y="82" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">Build slides, quizzes,</text>
  <text x="684" y="96" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9.2" fill="#334155">voice, Braille &amp; reports</text>
</svg>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ilm.io v2 — Simple Visual Handbook</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    font-family: "Segoe UI", "Microsoft YaHei", "Nirmala UI", "Segoe UI Emoji", Arial, sans-serif;
    color: #0f172a; background: #fff;
    font-size: 9.5pt; line-height: 1.45;
  }
  .page {
    width: 210mm; height: 297mm;
    padding: 15mm 15mm 16mm 15mm;
    position: relative; overflow: hidden;
    page-break-after: always; break-after: page;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }

  /* Cover Page */
  .cover {
    background: linear-gradient(155deg, #0f172a 0%, #1e3a5f 52%, #065f46 100%);
    color: #fff; padding: 20mm 18mm 16mm 18mm;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .c-top { display: flex; justify-content: space-between; align-items: center; }
  .logo-pill { background: #fff; padding: 8px 14px; border-radius: 12px; }
  .logo-pill img { height: 44px; display: block; }
  .c-tag {
    background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.32);
    border-radius: 999px; padding: 6px 15px; font-size: 8.5pt; font-weight: 700; letter-spacing: 0.08em;
  }
  .c-kicker { font-size: 10pt; font-weight: 800; letter-spacing: 0.16em; color: #6ee7b7; text-transform: uppercase; margin: 0 0 10px 0; }
  .c-title { font-size: 38pt; font-weight: 800; line-height: 1.08; margin: 0 0 14px 0; }
  .c-sub { font-size: 14pt; color: #e2e8f0; line-height: 1.45; max-width: 150mm; margin: 0 0 28px 0; }
  .c-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 11px; margin-bottom: 24px; }
  .c-stat {
    background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.24);
    border-radius: 14px; padding: 15px 10px; text-align: center;
  }
  .c-stat .v { font-size: 24pt; font-weight: 800; line-height: 1.05; }
  .c-stat .l { font-size: 8.5pt; color: #cbd5e1; margin-top: 5px; }
  .c-team {
    background: rgba(255,255,255,0.96); color: #0f172a;
    border-radius: 14px; padding: 14px 18px;
  }
  .c-team h3 { margin: 0 0 9px 0; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.08em; color: #1e3a5f; }
  .team-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; font-size: 8.6pt; }
  .t-card { background: #f8fafc; border-left: 4px solid #059669; border-radius: 7px; padding: 8px 10px; }
  .t-card b { display: block; font-size: 8.8pt; margin-bottom: 2px; }
  .t-card span { color: #64748b; font-size: 7.8pt; }
  .c-foot { display: flex; justify-content: space-between; font-size: 8.2pt; color: #cbd5e1; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 10px; }

  /* Inner Headers */
  .p-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #059669; padding-bottom: 6px; margin-bottom: 14px; }
  .p-head-l { display: flex; align-items: center; gap: 10px; }
  .p-pill { background: #059669; color: #fff; font-weight: 800; font-size: 9pt; padding: 4px 11px; border-radius: 999px; }
  .p-title { font-size: 17pt; font-weight: 800; margin: 0; color: #0f172a; }
  .p-sub { font-size: 8pt; color: #64748b; font-weight: 600; }
  .p-foot {
    position: absolute; bottom: 8mm; left: 15mm; right: 15mm;
    display: flex; justify-content: space-between;
    font-size: 7.8pt; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 5px;
  }

  .lead { font-size: 11.2pt; color: #334155; margin: 0 0 12px 0; line-height: 1.5; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }

  .v-card {
    background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 12px 13px;
  }
  .v-card .icon { font-size: 22pt; line-height: 1; margin-bottom: 6px; display: block; }
  .v-card h4 { margin: 0 0 4px 0; font-size: 10.5pt; font-weight: 800; color: #0f172a; }
  .v-card p { margin: 0; font-size: 9pt; color: #475569; line-height: 1.4; }
  .v-card.blue { background: #eff6ff; border-color: #93c5fd; }
  .v-card.green { background: #ecfdf5; border-color: #6ee7b7; }
  .v-card.amber { background: #fffbeb; border-color: #fcd34d; }
  .v-card.rose { background: #fef2f2; border-color: #fca5a5; }
  .v-card.navy { background: #1e3a5f; border-color: #0f172a; color: #fff; }
  .v-card.navy h4 { color: #6ee7b7; }
  .v-card.navy p { color: #e2e8f0; }

  .fig {
    border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 8px;
    background: #fff; margin: 10px 0;
  }
  .fig img { width: 100%; height: auto; display: block; border-radius: 7px; }
  .fig .cap { font-size: 8.6pt; color: #334155; text-align: center; margin-top: 6px; font-weight: 600; }

  .trait-chip {
    border: 1.2px solid #cbd5e1; border-radius: 10px; padding: 8px 10px;
    background: #f8fafc; display: flex; gap: 8px; align-items: flex-start;
  }
  .trait-chip .dot { font-size: 15pt; line-height: 1.1; }
  .trait-chip b { display: block; font-size: 8.9pt; color: #0f172a; }
  .trait-chip span { font-size: 7.9pt; color: #475569; line-height: 1.3; }

  .org-strip {
    display: flex; flex-wrap: wrap; gap: 7px; margin-top: 8px;
  }
  .org-pill {
    background: #eff6ff; border: 1px solid #93c5fd; color: #1e3a5f;
    font-size: 8pt; font-weight: 700; padding: 4px 11px; border-radius: 999px;
  }

  .step-card {
    background: #fff; border: 2px solid #1e3a5f; border-radius: 14px;
    padding: 14px 12px; text-align: center;
  }
  .step-num {
    width: 34px; height: 34px; border-radius: 999px; background: #1e3a5f; color: #fff;
    font-weight: 800; font-size: 14pt; display: inline-flex; align-items: center; justify-content: center;
    margin-bottom: 8px;
  }
  .step-card h4 { margin: 0 0 5px 0; font-size: 10.5pt; color: #0f172a; }
  .step-card p { margin: 0; font-size: 8.7pt; color: #475569; line-height: 1.38; }

  .check-row {
    display: flex; align-items: center; justify-content: space-between;
    background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 9px;
    padding: 7px 12px; margin-bottom: 6px; font-size: 9pt;
  }
  .check-row b { color: #065f46; }
  .pass-pill {
    background: #059669; color: #fff; font-weight: 800; font-size: 7.8pt;
    padding: 2px 9px; border-radius: 999px;
  }
</style>
</head>
<body>

  <!-- PAGE 1: WELCOMING VISUAL COVER -->
  <section class="page cover">
    <div class="c-top">
      <div class="logo-pill"><img src="${IMG.logo}" alt="UPNM" /></div>
      <div class="c-tag">VISUAL HANDBOOK · VERSION 2.0</div>
    </div>

    <div>
      <p class="c-kicker">Welcome to ilm.io v2</p>
      <h1 class="c-title">A Simple Visual Guide<br/>to Learning Your Way</h1>
      <p class="c-sub">Every brain learns differently. <strong>ilm.io v2</strong> is an easy, friendly AI helper that turns any teacher's notes into calm slides, quizzes, voices, Braille, sign-language cues, and more — in seconds.</p>

      <div class="c-stats">
        <div class="c-stat"><div class="v">16</div><div class="l">Smart AI Helpers</div></div>
        <div class="c-stat"><div class="v">13</div><div class="l">Study Formats</div></div>
        <div class="c-stat"><div class="v">5</div><div class="l">Languages + Rojak</div></div>
        <div class="c-stat"><div class="v">8</div><div class="l">Calm Color Themes</div></div>
      </div>

      <div class="c-team">
        <h3>Created by Group 1 · Class 2TSC2 · Universiti Pertahanan Nasional Malaysia</h3>
        <div class="team-grid">
          <div class="t-card"><b>Mohamad Iman Qayyum</b><span>2251985 · Safety &amp; Research</span></div>
          <div class="t-card"><b>Nik Ahmad Syakir</b><span>2250403 · Design, Voice &amp; Languages</span></div>
          <div class="t-card"><b>Syamendrra Ruben</b><span>2251970 · Lead System Builder</span></div>
        </div>
      </div>
    </div>

    <div class="c-foot">
      <span>TST 3273 Artificial Intelligence · Lecturer: Dr. Sharifah Nabila binti S Azli Sham</span>
      <span>23 December 2026</span>
    </div>
  </section>

  <!-- PAGE 2: THE PROBLEM & SOLUTION (BEFORE/AFTER INFOGRAPHIC) -->
  <section class="page">
    <div class="p-head">
      <div class="p-head-l"><span class="p-pill">1</span><h2 class="p-title">Why We Built ilm.io v2</h2></div>
      <span class="p-sub">Simple Visual Guide</span>
    </div>

    <p class="lead">Most schools hand out the exact same dense PDF to every student. When a student struggles to read it, the problem is <strong>rarely intelligence</strong> — it is simply the <strong>wrong format</strong>.</p>

    <div style="margin: 10px 0 18px 0;">
      ${svgBeforeAfter}
    </div>

    <h3 style="font-size:12pt;color:#1e3a5f;margin:8px 0 10px 0;">Who Is This Made For? (Everyone!)</h3>
    <div class="grid-3" style="margin-bottom:16px;">
      <div class="v-card blue">
        <span class="icon">👩‍🏫</span>
        <h4>Teachers &amp; Lecturers</h4>
        <p>Upload one lesson file. Turn it into calm handouts for a mixed classroom in minutes — instead of rewriting notes all weekend.</p>
      </div>
      <div class="v-card amber">
        <span class="icon">🧠</span>
        <h4>Neurodivergent Learners</h4>
        <p>Built for students with ADHD, Dyslexia, Autism, Dyscalculia, Dysgraphia, or listening difficulties — calmer reading, zero stress.</p>
      </div>
      <div class="v-card green">
        <span class="icon">🤝</span>
        <h4>Blind, Deaf &amp; Non-Speaking</h4>
        <p>Screen-reader &amp; Braille text, zero-audio visual packs with sign-language cues, and tap-to-talk communication boards.</p>
      </div>
    </div>

    <div class="v-card navy" style="padding:16px 18px;">
      <h4>Open to the Whole World 🌍</h4>
      <p style="font-size:10pt;">ilm.io v2 is <strong>not</strong> locked to one school syllabus. Whether you study Science, History, Business, University Engineering, or learn a new skill on your own — just upload your notes and pick what helps you learn best.</p>
    </div>

    <div style="margin-top:16px;" class="grid-2">
      <div class="v-card rose">
        <h4>What Generic Chatbots Get Wrong</h4>
        <p>They often dump giant walls of text, guess facts that aren't in your notes, rush without asking, and act without your permission.</p>
      </div>
      <div class="v-card green">
        <h4>How ilm.io v2 Does It Better</h4>
        <p>It reads your actual notes, checks trusted guides, asks simple questions first, and always pauses for your "OK" before making files.</p>
      </div>
    </div>

    <div class="p-foot"><span>ilm.io v2 — Simple Visual Handbook · Group 1 (UPNM)</span><span>Page 2 of 6</span></div>
  </section>

  <!-- PAGE 3: HOW OUR AI HELPERS WORK -->
  <section class="page">
    <div class="p-head">
      <div class="p-head-l"><span class="p-pill">2</span><h2 class="p-title">How Our 16 AI Helpers Work</h2></div>
      <span class="p-sub">Simple Visual Guide</span>
    </div>

    <p class="lead">Think of <strong>ilm.io v2</strong> like a friendly, organized kitchen. One Head Chef coordinates everything, a smart library checks trusted books, and nothing gets served until you say <strong>"Yes, go ahead!"</strong></p>

    <div style="margin: 8px 0 14px 0;">
      ${svgAnalogy}
    </div>

    <div class="fig" style="margin-bottom:14px;">
      <img src="${IMG.arch}" alt="16 AI Helpers Team Diagram" />
      <div class="cap">Every helper has one clear job — so the system stays calm, organized, and easy to double-check.</div>
    </div>

    <div class="grid-2">
      <div class="v-card green">
        <span class="icon">🔍</span>
        <h4>An "Open-Book" AI (No Guessing!)</h4>
        <p>Instead of inventing answers from memory, our library helper checks <strong>5 trusted sources</strong>: easy-read guides, school inclusion advice, neurodivergent tips, Blind/Deaf/AAC standards, and <strong>your own uploaded file</strong>.</p>
      </div>
      <div class="v-card amber">
        <span class="icon">✋</span>
        <h4>A Built-In Safety Brake</h4>
        <p>Just like an online shopping checkout asks <em>"Confirm Order?"</em>, ilm.io pauses before making slides, audio, or teacher reports. You can preview the plan or press <strong>Cancel</strong> safely anytime.</p>
      </div>
    </div>

    <div class="p-foot"><span>ilm.io v2 — Simple Visual Handbook · Group 1 (UPNM)</span><span>Page 3 of 6</span></div>
  </section>

  <!-- PAGE 4: 13 FRIENDLY WAYS TO LEARN -->
  <section class="page">
    <div class="p-head">
      <div class="p-head-l"><span class="p-pill">3</span><h2 class="p-title">13 Friendly Ways to Learn</h2></div>
      <span class="p-sub">Simple Visual Guide</span>
    </div>

    <p class="lead">People rarely have just one learning need. Pick <strong>one or more traits</strong> — our smart guide automatically suggests the best mix of formats for you!</p>

    <div class="fig" style="margin-bottom:12px;">
      <img src="${IMG.tiers}" alt="3-Tier Learning Formats" />
      <div class="cap">Grouped into 3 simple tiers: Everyday Favorites (Tier 1), Sensory &amp; Speech Access (Tier 2), and Extra Targeted Tools (Tier 3).</div>
    </div>

    <h3 style="font-size:11.5pt;color:#1e3a5f;margin:8px 0 8px 0;">9 Learning Needs We Support (In Plain Words)</h3>
    <div class="grid-3" style="gap:8px;margin-bottom:14px;">
      <div class="trait-chip"><span class="dot">⚡</span><div><b>ADHD</b><span>Short bite-sized steps &amp; timers so your focus stays fresh.</span></div></div>
      <div class="trait-chip"><span class="dot">📖</span><div><b>Dyslexia</b><span>Wider spacing, calm cream tints &amp; easy-to-read words.</span></div></div>
      <div class="trait-chip"><span class="dot">🧩</span><div><b>Autism</b><span>Clear, literal language &amp; the same calm layout every time.</span></div></div>
      <div class="trait-chip"><span class="dot">👁️</span><div><b>Blind / Low-Vision</b><span>Detailed word pictures &amp; Braille-ready text files.</span></div></div>
      <div class="trait-chip"><span class="dot">🤟</span><div><b>Deaf / Hard-of-Hearing</b><span>Visual cards with sound-mood captions &amp; sign cues.</span></div></div>
      <div class="trait-chip"><span class="dot">💬</span><div><b>Non-Speaking (AAC)</b><span>Color-coded tap-to-talk word board that speaks for you.</span></div></div>
      <div class="trait-chip"><span class="dot">🔢</span><div><b>Dyscalculia</b><span>Math explained with real objects, pictures, then numbers.</span></div></div>
      <div class="trait-chip"><span class="dot">✍️</span><div><b>Dysgraphia</b><span>Zero-writing flip cards so you recall without hand strain.</span></div></div>
      <div class="trait-chip"><span class="dot">🎧</span><div><b>Listening (APD)</b><span>Slower, paused speech paired with clean written notes.</span></div></div>
    </div>

    <div class="v-card blue">
      <h4>Backed by Real Accessibility Organizations</h4>
      <p>Every learning format is inspired by trusted public guides — not random guesses. You can click straight to the source links on our Home screen!</p>
      <div class="org-strip">
        <span class="org-pill">W3C Easy-Read (COGA)</span>
        <span class="org-pill">WCAG 2.2 Web Access</span>
        <span class="org-pill">British Dyslexia Assoc.</span>
        <span class="org-pill">CAST Universal Design</span>
        <span class="org-pill">CHADD (ADHD)</span>
        <span class="org-pill">National Autistic Society</span>
        <span class="org-pill">ASHA (AAC &amp; Listening)</span>
        <span class="org-pill">MOE Malaysia &amp; MFD</span>
      </div>
    </div>

    <div class="p-foot"><span>ilm.io v2 — Simple Visual Handbook · Group 1 (UPNM)</span><span>Page 4 of 6</span></div>
  </section>

  <!-- PAGE 5: VISUAL TOUR — COMFORT, LANGUAGES & VOICE -->
  <section class="page">
    <div class="p-head">
      <div class="p-head-l"><span class="p-pill">4</span><h2 class="p-title">A Quick Visual Tour of the App</h2></div>
      <span class="p-sub">Simple Visual Guide</span>
    </div>

    <p class="lead">Everything is designed to look <strong>clean, spacious, and readable</strong> on phones, tablets, and laptops — with zero tiny squinting text.</p>

    <div class="grid-2" style="gap:10px;margin-bottom:12px;">
      <div class="fig" style="margin:0;">
        <img src="${IMG.home}" alt="Home Screen" />
        <div class="cap">🏠 <strong>Home Screen:</strong> Start a studio or take the 1-minute Beginner Tutorial anytime.</div>
      </div>
      <div class="fig" style="margin:0;">
        <img src="${IMG.controls}" alt="Controls Dock" />
        <div class="cap">🎨 <strong>Comfort Dock:</strong> Slide text size, line spacing, Bionic Reading, 8 calm themes &amp; rain audio.</div>
      </div>
      <div class="fig" style="margin:0;">
        <img src="${IMG.student}" alt="Student Studio" />
        <div class="cap">🎓 <strong>Student Studio:</strong> Short notes, hover tips, Read Aloud voice &amp; fullscreen Focus Mode.</div>
      </div>
      <div class="fig" style="margin:0;">
        <img src="${IMG.educator}" alt="Educator Studio" />
        <div class="cap">👩‍🏫 <strong>Teacher Studio:</strong> Manage your class list, pick formats &amp; chat with 6 starter buttons.</div>
      </div>
    </div>

    <div class="grid-3">
      <div class="v-card green">
        <span class="icon">🌏</span>
        <h4>5 Languages + Rojak</h4>
        <p>Switch instantly between <strong>English, Bahasa Melayu, 中文, தமிழ்,</strong> and easy everyday <strong>Malaysian Rojak</strong>. Stuck on one line? Peek in another language &amp; jump right back!</p>
      </div>
      <div class="v-card amber">
        <span class="icon">🔊</span>
        <h4>Warm Malaysian Voice</h4>
        <p>Click <strong>Read Aloud</strong> to hear notes spoken with a natural Malaysian accent — including Tamil and Rojak — instead of a robotic computer voice.</p>
      </div>
      <div class="v-card blue">
        <span class="icon">👀</span>
        <h4>No Tiny Text Ever</h4>
        <p>Comfortable fonts (14–24 px), soft cream glare-free backgrounds, and Bionic Reading bold anchors make reading smoother for tired eyes.</p>
      </div>
    </div>

    <div class="p-foot"><span>ilm.io v2 — Simple Visual Handbook · Group 1 (UPNM)</span><span>Page 5 of 6</span></div>
  </section>

  <!-- PAGE 6: 4 SAFETY PROMISES + QUICK START -->
  <section class="page">
    <div class="p-head">
      <div class="p-head-l"><span class="p-pill">5</span><h2 class="p-title">Our 4 Safety Promises &amp; Quick Start</h2></div>
      <span class="p-sub">Simple Visual Guide</span>
    </div>

    <p class="lead">Good AI should be <strong>helpful, honest, and safe</strong>. Here are the four promises built straight into ilm.io v2:</p>

    <div class="grid-2" style="gap:10px;margin-bottom:14px;">
      <div class="v-card blue"><span class="icon">💬</span><h4>1. Always Honest It's AI</h4><p>It never pretends to be a human teacher or doctor. You always know who you're talking to.</p></div>
      <div class="v-card green"><span class="icon">📖</span><h4>2. Never Makes Up Facts</h4><p>If your uploaded notes don't cover a topic, it simply says <em>"Not in your notes"</em> instead of guessing.</p></div>
      <div class="v-card rose"><span class="icon">🩺</span><h4>3. Respects Medical Limits</h4><p>It supports learning only — it never diagnoses ADHD or suggests medicine, and points families to real specialists.</p></div>
      <div class="v-card amber"><span class="icon">🛡️</span><h4>4. Always Asks Permission</h4><p>Before saving slides, audio, or teacher reports, it shows a summary and waits for you to press <strong>Confirm</strong>.</p></div>
    </div>

    <h3 style="font-size:11.5pt;color:#1e3a5f;margin:8px 0 8px 0;">Checked Live — 5 Out of 5 Safety Tests Passed!</h3>
    <div style="margin-bottom:16px;">
      <div class="check-row"><span><b>Test 1:</b> Reads real guides &amp; shows proof tags</span><span class="pass-pill">✓ PASS</span></div>
      <div class="check-row"><span><b>Test 2:</b> Asks helpful questions when info is missing</span><span class="pass-pill">✓ PASS</span></div>
      <div class="check-row"><span><b>Test 3:</b> Politely refuses medical diagnosis &amp; off-topic tasks</span><span class="pass-pill">✓ PASS</span></div>
      <div class="check-row"><span><b>Test 4:</b> Pauses for human "Confirm" before publishing reports</span><span class="pass-pill">✓ PASS</span></div>
      <div class="check-row"><span><b>Test 5:</b> Admits when a question isn't in your uploaded notes</span><span class="pass-pill">✓ PASS</span></div>
    </div>

    <h3 style="font-size:11.5pt;color:#1e3a5f;margin:8px 0 10px 0;">Try It Yourself in 3 Easy Steps</h3>
    <div class="grid-3" style="margin-bottom:14px;">
      <div class="step-card">
        <div class="step-num">1</div>
        <h4>Double-Click ilm-io.exe</h4>
        <p>No confusing setup needed — it opens right in your web browser automatically.</p>
      </div>
      <div class="step-card">
        <div class="step-num">2</div>
        <h4>Take the 1-Min Guide</h4>
        <p>Follow the friendly 6-step welcome tour, pick your language &amp; calm color theme.</p>
      </div>
      <div class="step-card">
        <div class="step-num">3</div>
        <h4>Upload Notes &amp; Learn</h4>
        <p>Drop in any lesson PDF or photo, choose your needs, preview &amp; enjoy!</p>
      </div>
    </div>

    <div class="v-card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;background:#f1f5f9;">
      <div>
        <h4 style="margin-bottom:3px;">Want to Read More or Share This Guide?</h4>
        <p style="font-size:8.6pt;"><strong>Note:</strong> ilm.io v2 is an educational learning helper only and never replaces qualified doctors, psychologists, or certified sign-language interpreters. Scan the QR code anytime to re-open this handbook!</p>
      </div>
      <img src="${IMG.qr}" alt="Handbook QR Code" style="width:72px;height:72px;border:1.5px solid #059669;border-radius:6px;background:#fff;flex:0 0 72px;" />
    </div>

    <div class="p-foot"><span>ilm.io v2 — Simple Visual Handbook · Group 1 (UPNM)</span><span>Page 6 of 6</span></div>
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
