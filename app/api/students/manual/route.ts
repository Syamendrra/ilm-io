import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest } from "@/lib/auth/session";
import {
  DEMO_EDUCATOR_ID,
  addManualStudent,
  findUserById,
  logAudit,
} from "@/lib/store/db";
import type { AccessibilityNeed } from "@/lib/store/types";

export async function POST(req: NextRequest) {
  try {
    const uid = getUserIdFromRequest(req);
    const currentUser = uid ? findUserById(uid) : null;
    const educatorId =
      currentUser?.role === "educator" ? currentUser.id : DEMO_EDUCATOR_ID;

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

    const name = String(body.name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Student name is required." },
        { status: 400 }
      );
    }

    const student = addManualStudent(educatorId, {
      name,
      formLevel: body.formLevel,
      needs: Array.isArray(body.needs) ? body.needs : ["adhd"],
      weeklyProgress: body.weeklyProgress,
      completionRatePct: body.completionRatePct,
      attentionSpanMinutes: body.attentionSpanMinutes,
      trend: body.trend,
      notes: body.notes,
    });

    logAudit({
      role: "educator",
      eventType: "roster_update",
      summary: `Manually added student "${student.name}" (${student.condition}, progress ${student.weeklyProgress}%).`,
      status: "ok",
      details: { studentId: student.id, entryType: "manual_entry" },
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to add student.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
