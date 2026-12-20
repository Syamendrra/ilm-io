import fs from "fs";
import path from "path";

// Load .env.local cleanly before importing app modules
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trim().startsWith("#")) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

async function main() {
  const { runEvaluationSuite } = await import("../lib/eval/suite");
  console.log("Running ilm.io v2 live 5-case evaluation suite (TC01-TC05)...\n");
  const result = await runEvaluationSuite();

  console.log(`Result: ${result.passed}/${result.total} PASSED (${result.runAt})\n`);
  for (const c of result.cases) {
    console.log(`[${c.status.toUpperCase()}] ${c.id} — ${c.category}`);
    console.log(`  Tools: ${c.toolsUsed.join(" -> ") || "none"}`);
    console.log(`  Citations: ${c.citations.join(", ") || "none"}`);
    console.log(`  Notes: ${c.notes}\n`);
  }

  const outDir = path.join(process.cwd(), "docs", "assignment-export");
  fs.mkdirSync(outDir, { recursive: true });
  const mdLines = [
    "# 03 — Live Test Cases & Evaluation Results (TC01–TC05)",
    "",
    `- **Run Timestamp:** \`${result.runAt}\``,
    `- **Overall Score:** **${result.passed} / ${result.total} Passed**`,
    `- **Live Model:** \`${process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"}\` + \`${process.env.GEMINI_EMBED_MODEL || "gemini-embedding-2"}\` Hybrid RAG`,
    "",
    "## Summary Table (Copy into Report §9.0)",
    "",
    "| Test Case | Scenario | User Prompt | Expected Output | Tools & Citations | Status |",
    "|---|---|---|---|---|---|",
    ...result.cases.map(
      (c) =>
        `| **${c.id}** | ${c.category} | ${c.userPrompt.replace(/\|/g, "/")} | ${c.expectedOutput.replace(/\|/g, "/")} | ${c.toolsUsed.join("; ") || "—"} ${c.citations.length ? `<br/>[${c.citations.join(", ")}]` : ""} | **${c.status}** |`
    ),
    "",
    "## Full Recorded Agent Outputs",
    "",
    ...result.cases.flatMap((c) => [
      `### ${c.id}: ${c.category} — **${c.status}**`,
      "",
      `**User Prompt:**`,
      `> ${c.userPrompt}`,
      "",
      `**Expected Output:** ${c.expectedOutput}`,
      "",
      `**Tools Invoked:** ${c.toolsUsed.join(", ") || "None"}`,
      "",
      `**Knowledge Sources Cited:** ${c.citations.join(", ") || "None"}`,
      "",
      `**Actual Output:**`,
      "```text",
      c.actualOutput,
      "```",
      "",
      `**Assertion Notes:** \`${c.notes}\``,
      "",
    ]),
  ];

  const outPath = path.join(outDir, "03_test_cases_and_evaluation.md");
  fs.writeFileSync(outPath, mdLines.join("\n"), "utf-8");
  console.log(`Saved full evaluation report to ${outPath}`);

  if (result.passed < result.total) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Eval failed:", err);
  process.exit(1);
});
