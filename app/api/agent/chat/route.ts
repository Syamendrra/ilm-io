import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { runAgentTurn } from "@/lib/agent/orchestrator";
import type { Language, MoodKey, Role } from "@/lib/store/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      role?: Role;
      message?: string;
      lang?: Language;
      mood?: MoodKey;
      fileId?: string | null;
      generatedOutputs?: string[];
    };

    const message = String(body.message ?? "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const sessionId = body.sessionId?.trim() || `sess-${crypto.randomUUID().slice(0, 8)}`;
    const role: Role = body.role === "educator" ? "educator" : "student";
    const lang: Language = ["en", "ms", "zh", "ta", "rojak"].includes(body.lang ?? "")
      ? (body.lang as Language)
      : "en";
    const mood: MoodKey = ["good", "okay", "tired", "stressed"].includes(body.mood ?? "")
      ? (body.mood as MoodKey)
      : "okay";

    const result = await runAgentTurn({
      sessionId,
      role,
      message,
      lang,
      mood,
      fileId: body.fileId ?? null,
      generatedOutputs: body.generatedOutputs ?? [],
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to process agent turn.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
