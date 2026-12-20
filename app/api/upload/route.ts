import { NextRequest, NextResponse } from "next/server";
import { ingestUploadedFile, loadSampleKssmMaterial } from "@/lib/pipeline/ingest";
import { readStore } from "@/lib/store/db";
import type { Role } from "@/lib/store/types";

export const maxDuration = 90;

export async function GET() {
  const store = readStore();
  return NextResponse.json({
    uploads: store.uploads.map((u) => ({
      id: u.id,
      filename: u.filename,
      fileType: u.fileType,
      wordCount: u.wordCount,
      topic: u.pockets.topic,
      summary: u.pockets.summary,
      pockets: u.pockets,
      chunkCount: u.chunks.length,
      isSample: Boolean(u.isSample),
      createdAt: u.createdAt,
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const body = (await req.json()) as { loadSample?: boolean; role?: Role };
      if (body.loadSample) {
        const record = loadSampleKssmMaterial(body.role ?? "educator");
        return NextResponse.json({
          id: record.id,
          filename: record.filename,
          fileType: record.fileType,
          wordCount: record.wordCount,
          pockets: record.pockets,
          chunkCount: record.chunks.length,
          isSample: true,
        });
      }
      return NextResponse.json({ error: "Unsupported JSON payload." }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const roleRaw = String(formData.get("role") ?? "educator");
    const role: Role = roleRaw === "student" ? "student" : "educator";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a file." }, { status: 400 });
    }

    const maxBytes = 25 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "File exceeds the 25 MB limit." },
        { status: 413 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    const record = await ingestUploadedFile({
      buffer,
      filename: file.name || "uploaded_notes.txt",
      mimeType: file.type,
      role,
    });

    return NextResponse.json({
      id: record.id,
      filename: record.filename,
      fileType: record.fileType,
      wordCount: record.wordCount,
      pockets: record.pockets,
      chunkCount: record.chunks.length,
      isSample: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to process upload.";
    return NextResponse.json({ error: msg }, { status: 422 });
  }
}
