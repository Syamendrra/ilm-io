import { NextResponse } from "next/server";
import { AGENT_CONFIG, EDUCATOR_STARTER_PROMPTS, STUDENT_STARTER_PROMPTS } from "@/lib/agent/config";
import { buildSystemInstructions } from "@/lib/agent/instructions";
import { getGeminiStatus } from "@/lib/ai/gemini";
import { getKnowledgeStats } from "@/lib/rag/retriever";
import { getLatestUpload, readStore } from "@/lib/store/db";

export async function GET() {
  const latest = getLatestUpload();
  const store = readStore();
  const kb = getKnowledgeStats();

  const educatorInstructions = buildSystemInstructions({
    role: "educator",
    lang: "en",
    hasUploadedFile: Boolean(latest),
    activeFileId: latest?.id ?? null,
    activeFilename: latest?.filename ?? null,
    activeTopic: latest?.pockets.topic ?? null,
  });

  const studentInstructions = buildSystemInstructions({
    role: "student",
    lang: "en",
    mood: "okay",
    hasUploadedFile: Boolean(latest),
    activeFileId: latest?.id ?? null,
    activeFilename: latest?.filename ?? null,
    activeTopic: latest?.pockets.topic ?? null,
  });

  return NextResponse.json({
    config: AGENT_CONFIG,
    gemini: getGeminiStatus(),
    instructions: {
      educator: educatorInstructions,
      student: studentInstructions,
    },
    starterPrompts: {
      educator: EDUCATOR_STARTER_PROMPTS,
      student: STUDENT_STARTER_PROMPTS,
    },
    knowledge: kb,
    auditLogs: store.auditLogs.slice(0, 60),
  });
}
