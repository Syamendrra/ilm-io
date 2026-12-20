import { NextRequest, NextResponse } from "next/server";
import { deleteStudentProfile, logAudit, updateStudentProfile } from "@/lib/store/db";
import type { AccessibilityNeed } from "@/lib/store/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = (await req.json()) as {
      name?: string;
      formLevel?: string;
      needs?: AccessibilityNeed[];
      weeklyProgress?: number;
      completionRatePct?: number;
      attentionSpanMinutes?: number;
      trend?: "improving" | "stable" | "declining";
      notes?: string;
    };

    const updated = updateStudentProfile(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    logAudit({
      role: "educator",
      eventType: "roster_update",
      summary: `Updated progress for "${updated.name}" (${updated.weeklyProgress}% progress, ${updated.completionRatePct}% completion).`,
      status: "ok",
      details: { studentId: id },
    });

    return NextResponse.json({ student: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update student.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ok = deleteStudentProfile(id);
  if (!ok) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }
  logAudit({
    role: "educator",
    eventType: "roster_update",
    summary: `Removed student record (${id}) from educator roster.`,
    status: "ok",
  });
  return NextResponse.json({ ok: true });
}
