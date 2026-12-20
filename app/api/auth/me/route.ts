import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest, toPublicUser } from "@/lib/auth/session";
import { findUserById } from "@/lib/store/db";

export async function GET(req: NextRequest) {
  const uid = getUserIdFromRequest(req);
  if (!uid) {
    return NextResponse.json({ user: null });
  }
  const user = findUserById(uid);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: toPublicUser(user) });
}
