import { NextRequest, NextResponse } from "next/server";
import { buildPendingActionProposal } from "@/lib/agent/tools";
import { createPendingAction, logAudit, readStore } from "@/lib/store/db";

export async function GET() {
  const store = readStore();
  return NextResponse.json({ reports: store.weeklyReports });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      weekLabel?: string;
      focusStudentNames?: string[];
      extraRecommendations?: string[];
      sessionId?: string;
    };

    const proposal = buildPendingActionProposal("publish_weekly_educator_report", {
      week_label: body.weekLabel,
      focus_student_names: body.focusStudentNames,
      extra_recommendations: body.extraRecommendations,
    });

    if (!proposal.ok) {
      return NextResponse.json({ error: proposal.missingReason }, { status: 400 });
    }

    const pendingAction = createPendingAction({
      sessionId: body.sessionId ?? "educator-studio",
      role: "educator",
      toolName: "publish_weekly_educator_report",
      args: proposal.normalizedArgs,
      title: proposal.title,
      impactSummary: proposal.impactSummary,
      costNote: proposal.costNote,
      parametersPreview: proposal.parametersPreview,
    });

    logAudit({
      role: "educator",
      eventType: "confirmation_requested",
      toolName: "publish_weekly_educator_report",
      summary: `Studio requested confirmation before "${proposal.title}".`,
      status: "pending",
      details: { actionId: pendingAction.id },
    });

    return NextResponse.json({ pendingAction });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to propose report.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
