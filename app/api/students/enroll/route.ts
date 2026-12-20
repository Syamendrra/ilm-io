import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest } from "@/lib/auth/session";
import {
  DEMO_EDUCATOR_ID,
  enrollStudentForEducator,
  findUserById,
  logAudit,
} from "@/lib/store/db";

export async function POST(req: NextRequest) {
  try {
    const uid = getUserIdFromRequest(req);
    const currentUser = uid ? findUserById(uid) : null;
    const educatorId =
      currentUser?.role === "educator" ? currentUser.id : DEMO_EDUCATOR_ID;

    const body = (await req.json()) as {
      userId?: string;
      email?: string;
      studentCode?: string;
      query?: string;
    };

    const rawQuery = String(body.query ?? "").trim();
    const email = body.email ?? (rawQuery.includes("@") ? rawQuery : undefined);
    const studentCode =
      body.studentCode ?? (rawQuery && !rawQuery.includes("@") ? rawQuery : undefined);

    const profile = enrollStudentForEducator(educatorId, {
      userId: body.userId,
      email,
      studentCode,
    });

    logAudit({
      role: "educator",
      eventType: "roster_update",
      summary: `Enrolled student account "${profile.name}" (${profile.condition}).`,
      status: "ok",
      details: { studentId: profile.id, userId: profile.userId },
    });

    return NextResponse.json({ student: profile }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to enroll student.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
