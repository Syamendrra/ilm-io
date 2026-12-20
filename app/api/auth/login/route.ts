import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie, toPublicUser, verifyPassword } from "@/lib/auth/session";
import { findUserByEmail, logAudit } from "@/lib/store/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    logAudit({
      role: user.role,
      eventType: "auth_event",
      summary: `User signed in: ${user.name} (${user.role}).`,
      status: "ok",
    });

    const res = NextResponse.json({ user: toPublicUser(user) });
    setSessionCookie(res, user.id);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Login failed.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
