import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest, toPublicUser } from "@/lib/auth/session";
import { updateUserAccount } from "@/lib/store/db";
import type { AccessibilityNeed, Language } from "@/lib/store/types";

export async function PATCH(req: NextRequest) {
  const uid = getUserIdFromRequest(req);
  if (!uid) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      accessibilityNeeds?: AccessibilityNeed[];
      preferredTheme?: string;
      preferredLang?: Language;
      preferredFontPx?: number;
    };

    const updated = updateUserAccount(uid, {
      ...(body.name ? { name: body.name.trim() } : {}),
      ...(Array.isArray(body.accessibilityNeeds)
        ? { accessibilityNeeds: body.accessibilityNeeds }
        : {}),
      ...(body.preferredTheme ? { preferredTheme: body.preferredTheme } : {}),
      ...(body.preferredLang ? { preferredLang: body.preferredLang } : {}),
      ...(typeof body.preferredFontPx === "number"
        ? { preferredFontPx: body.preferredFontPx }
        : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    return NextResponse.json({ user: toPublicUser(updated) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update profile.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
