import { NextRequest, NextResponse } from "next/server";
import { getArtifactWithBytes } from "@/lib/store/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const entry = getArtifactWithBytes(id);
  if (!entry) {
    return NextResponse.json(
      { error: "Artifact not found. Please regenerate it." },
      { status: 404 }
    );
  }
  const wantsInline = req.nextUrl.searchParams.get("inline") === "1";
  const ct = entry.record.contentType.toLowerCase();
  const canInline = ct.startsWith("text/html") || ct.startsWith("text/plain");
  const disposition = wantsInline && canInline ? "inline" : "attachment";
  return new NextResponse(new Uint8Array(entry.bytes), {
    status: 200,
    headers: {
      "Content-Type": entry.record.contentType,
      "Content-Disposition": `${disposition}; filename="${entry.record.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
