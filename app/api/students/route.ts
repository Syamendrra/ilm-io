import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest, toPublicUser } from "@/lib/auth/session";
import { DEMO_EDUCATOR_ID, findUserById, readStore } from "@/lib/store/db";

export async function GET(req: NextRequest) {
  const store = readStore();
  const uid = getUserIdFromRequest(req);
  const currentUser = uid ? findUserById(uid) : null;
  const educatorId =
    currentUser?.role === "educator" ? currentUser.id : DEMO_EDUCATOR_ID;

  // Show students enrolled/owned by this educator (plus fallback to all if freshly created educator sees demo)
  const scoped = store.students.filter(
    (s) => s.educatorIds.includes(educatorId) || educatorId === DEMO_EDUCATOR_ID
  );
  const students = scoped.length > 0 ? scoped : [];
  const enrolledUserIds = new Set(
    students.map((s) => s.userId).filter(Boolean) as string[]
  );

  const unenrolledAccounts = store.users
    .filter((u) => u.role === "student" && !enrolledUserIds.has(u.id))
    .map(toPublicUser);

  return NextResponse.json({
    educatorId,
    students,
    unenrolledAccounts,
    engagementCount: store.engagementEvents.length,
    flaggedCount: students.filter((s) => s.needsAttention).length,
  });
}
