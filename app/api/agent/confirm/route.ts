import { NextRequest, NextResponse } from "next/server";
import { resolvePendingAction } from "@/lib/agent/orchestrator";

export const maxDuration = 90;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      actionId?: string;
      approved?: boolean;
    };
    const actionId = String(body.actionId ?? "").trim();
    if (!actionId) {
      return NextResponse.json({ error: "actionId is required." }, { status: 400 });
    }

    const updated = await resolvePendingAction(actionId, Boolean(body.approved));
    return NextResponse.json({ action: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to resolve pending action.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
