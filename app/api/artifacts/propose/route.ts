import { NextRequest, NextResponse } from "next/server";
import { buildPendingActionProposal } from "@/lib/agent/tools";
import { createPendingAction, logAudit } from "@/lib/store/db";
import type { ArtifactKind, Condition, Language, Role } from "@/lib/store/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      fileId?: string;
      artifactType: Exclude<ArtifactKind, "weekly_report">;
      condition?: Condition;
      language?: Language;
      role?: Role;
      sessionId?: string;
    };

    const role: Role = body.role === "student" ? "student" : "educator";
    const isAudio = body.artifactType === "audio_lesson";
    const toolName = isAudio ? "generate_audio_lesson" : "generate_accessible_artifact";

    const args = isAudio
      ? {
          file_id: body.fileId,
          language: body.language ?? "en",
          tone: role === "student" ? "warm gentle study buddy" : "warm calm teacher",
        }
      : {
          file_id: body.fileId,
          artifact_type: body.artifactType,
          condition: body.condition ?? "general",
          language: body.language ?? "en",
        };

    const proposal = buildPendingActionProposal(toolName, args, body.fileId ?? null);
    if (!proposal.ok) {
      return NextResponse.json({ error: proposal.missingReason }, { status: 400 });
    }

    const pendingAction = createPendingAction({
      sessionId: body.sessionId ?? `${role}-studio`,
      role,
      toolName,
      args: proposal.normalizedArgs,
      title: proposal.title,
      impactSummary: proposal.impactSummary,
      costNote: proposal.costNote,
      parametersPreview: proposal.parametersPreview,
    });

    logAudit({
      role,
      eventType: "confirmation_requested",
      toolName,
      summary: `Studio requested confirmation before "${proposal.title}".`,
      status: "pending",
      details: { actionId: pendingAction.id },
    });

    return NextResponse.json({ pendingAction });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to propose artifact.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
