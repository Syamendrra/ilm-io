import type { KnowledgeChunk, KnowledgeSourceType } from "@/lib/store/types";

export function chunkMarkdownDocument(options: {
  sourceId: string;
  sourceTitle: string;
  sourceType: KnowledgeSourceType;
  markdown: string;
  fileId?: string;
  maxChars?: number;
}): KnowledgeChunk[] {
  const maxChars = options.maxChars ?? 950;
  const rawSections = options.markdown.split(/\n(?=##\s+)/);
  const chunks: KnowledgeChunk[] = [];
  let idx = 0;

  for (const rawSection of rawSections) {
    const trimmed = rawSection.trim();
    if (!trimmed) continue;

    const lines = trimmed.split("\n");
    const firstLine = lines[0].trim();
    const isHeading = firstLine.startsWith("## ") || firstLine.startsWith("# ");
    const section = isHeading
      ? firstLine.replace(/^#+\s*/, "").trim()
      : "Overview";
    const body = isHeading ? lines.slice(1).join("\n").trim() : trimmed;
    if (!body) continue;

    if (body.length <= maxChars) {
      idx += 1;
      chunks.push({
        id: `${options.sourceId}-c${idx}`,
        sourceId: options.sourceId,
        sourceTitle: options.sourceTitle,
        sourceType: options.sourceType,
        section,
        content: body,
        fileId: options.fileId,
      });
      continue;
    }

    // Split long sections by paragraph or sentence boundary
    const paragraphs = body.split(/\n{2,}/);
    let buffer = "";
    for (const para of paragraphs) {
      const p = para.trim();
      if (!p) continue;
      if (buffer && buffer.length + p.length + 2 > maxChars) {
        idx += 1;
        chunks.push({
          id: `${options.sourceId}-c${idx}`,
          sourceId: options.sourceId,
          sourceTitle: options.sourceTitle,
          sourceType: options.sourceType,
          section,
          content: buffer.trim(),
          fileId: options.fileId,
        });
        buffer = p;
      } else {
        buffer = buffer ? `${buffer}\n\n${p}` : p;
      }
    }
    if (buffer.trim()) {
      idx += 1;
      chunks.push({
        id: `${options.sourceId}-c${idx}`,
        sourceId: options.sourceId,
        sourceTitle: options.sourceTitle,
        sourceType: options.sourceType,
        section,
        content: buffer.trim(),
        fileId: options.fileId,
      });
    }
  }

  // Fallback for plain text with no headings
  if (chunks.length === 0 && options.markdown.trim()) {
    const clean = options.markdown.trim();
    for (let pos = 0; pos < clean.length; pos += maxChars) {
      idx += 1;
      chunks.push({
        id: `${options.sourceId}-c${idx}`,
        sourceId: options.sourceId,
        sourceTitle: options.sourceTitle,
        sourceType: options.sourceType,
        section: `Part ${idx}`,
        content: clean.slice(pos, pos + maxChars).trim(),
        fileId: options.fileId,
      });
    }
  }

  return chunks;
}
