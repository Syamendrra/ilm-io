import { NextRequest, NextResponse } from "next/server";
import { getKnowledgeStats, searchKnowledgeBase } from "@/lib/rag/retriever";
import type { KnowledgeSourceType } from "@/lib/store/types";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const source = (req.nextUrl.searchParams.get("source") ?? "all") as
    | "all"
    | KnowledgeSourceType;
  const stats = getKnowledgeStats();

  if (!q) {
    return NextResponse.json({
      query: "",
      stats,
      citations: [],
      retrievalMode: "bm25",
    });
  }

  const res = await searchKnowledgeBase(q, {
    sourceFilter: source,
    topK: 6,
  });

  return NextResponse.json({
    query: q,
    stats,
    ...res,
  });
}
