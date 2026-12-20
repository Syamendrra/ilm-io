import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie, toPublicUser } from "@/lib/auth/session";
import { createUserAccount, logAudit } from "@/lib/store/db";
import type { AccessibilityNeed, Language, Role } from "@/lib/store/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      name?: string;
      role?: Role;
      accessibilityNeeds?: AccessibilityNeed[];
      preferredTheme?: string;
      preferredLang?: Language;
      preferredFontPx?: number;
    };

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const name = String(body.name ?? "").trim();
    const role: Role = body.role === "educator" ? "educator" : "student";

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid full name and email." },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: "Password must be at least 4 characters." },
        { status: 400 }
      );
    }

    const user = createUserAccount({
      email,
      password,
      name,
      role,
      accessibilityNeeds: Array.isArray(body.accessibilityNeeds)
        ? body.accessibilityNeeds
        : [],
      preferredTheme: body.preferredTheme ?? "parchment",
      preferredLang: body.preferredLang ?? "en",
      preferredFontPx: body.preferredFontPx ?? 17,
    });

    logAudit({
      role: user.role,
      eventType: "auth_event",
      summary: `Created new ${user.role} account: ${user.name} (${user.studentCode ?? user.email}).`,
      status: "ok",
    });

    const res = NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
    setSessionCookie(res, user.id);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not create account.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
