import { NextResponse } from "next/server";
import { getGeminiStatus } from "@/lib/ai/gemini";
import { getKnowledgeStats } from "@/lib/rag/retriever";

export async function GET() {
  const gemini = getGeminiStatus();
  const kb = getKnowledgeStats();
  return NextResponse.json({
    status: "ok",
    service: "ilm.io v2 Agentic AI Platform",
    gemini,
    knowledge: {
      totalSources: kb.totalSources,
      activeIndexedSources: kb.activeIndexedSources,
      totalChunks: kb.totalChunks,
    },
    timestamp: new Date().toISOString(),
  });
}
