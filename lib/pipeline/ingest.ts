import path from "path";
import crypto from "crypto";
import mammoth from "mammoth";
import { Type, type Schema } from "@google/genai";
import { extractMultimodalText, generateStructuredJson } from "@/lib/ai/gemini";
import { chunkMarkdownDocument } from "@/lib/rag/chunker";
import { addUpload, logAudit } from "@/lib/store/db";
import {
  SAMPLE_KSSM_FILENAME,
  SAMPLE_KSSM_POCKETS,
  SAMPLE_KSSM_TEXT,
} from "@/lib/store/sample-material";
import type { PocketsData, Role, UploadRecord } from "@/lib/store/types";

const POCKETS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING },
    summary: { type: Type.STRING },
    learning_objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
    vocabulary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          definition: { type: Type.STRING },
        },
        required: ["term", "definition"],
      },
    },
    pockets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          concept: { type: Type.STRING },
          key_points: { type: Type.ARRAY, items: { type: Type.STRING } },
          examples: { type: Type.ARRAY, items: { type: Type.STRING } },
          complexity: { type: Type.INTEGER },
          pocket_type: {
            type: Type.STRING,
            enum: ["concept", "fact", "process", "example"],
          },
        },
        required: ["id", "concept", "key_points", "examples", "complexity", "pocket_type"],
      },
    },
  },
  required: ["topic", "summary", "learning_objectives", "vocabulary", "pockets"],
};

function detectFileKind(
  filename: string
): { fileType: Exclude<UploadRecord["fileType"], "sample">; mimeFallback: string } {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".pdf") return { fileType: "pdf", mimeFallback: "application/pdf" };
  if (ext === ".docx") {
    return {
      fileType: "docx",
      mimeFallback:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  }
  if ([".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(ext)) {
    const mime = ext === ".jpg" ? "image/jpeg" : `image/${ext.slice(1)}`;
    return { fileType: "image", mimeFallback: mime };
  }
  if ([".mp3", ".wav", ".m4a", ".ogg"].includes(ext)) {
    const mime = ext === ".mp3" ? "audio/mpeg" : `audio/${ext.slice(1)}`;
    return { fileType: "audio", mimeFallback: mime };
  }
  if ([".txt", ".md", ".csv"].includes(ext)) {
    return { fileType: "text", mimeFallback: "text/plain" };
  }
  throw new Error(
    `Unsupported file type "${ext || "unknown"}". Accepted: PDF, DOCX, PNG/JPG/WEBP, MP3/WAV/M4A/OGG, TXT/MD.`
  );
}

export async function runReaderAgent(text: string): Promise<PocketsData> {
  return generateStructuredJson<PocketsData>({
    systemInstruction:
      "You are the Reader Agent for ilm.io. Extract structured learning pockets grounded STRICTLY in the provided document text. Do NOT invent facts outside the document.",
    userPrompt: `Analyse the study document below and extract 4 to 8 focused learning pockets, 3 to 5 learning objectives, and key vocabulary definitions.

DOCUMENT:
${text.slice(0, 14000)}`,
    responseSchema: POCKETS_SCHEMA,
    temperature: 0.2,
    maxOutputTokens: 4096,
  });
}

export async function ingestUploadedFile(options: {
  buffer: Buffer;
  filename: string;
  mimeType?: string;
  role?: Role;
}): Promise<UploadRecord> {
  const { fileType, mimeFallback } = detectFileKind(options.filename);
  const mime = options.mimeType && options.mimeType !== "application/octet-stream"
    ? options.mimeType
    : mimeFallback;

  let textContent = "";
  if (fileType === "text") {
    textContent = options.buffer.toString("utf-8").trim();
  } else if (fileType === "docx") {
    const parsed = await mammoth.extractRawText({ buffer: options.buffer });
    textContent = (parsed.value ?? "").trim();
  } else {
    textContent = await extractMultimodalText({
      buffer: options.buffer,
      mimeType: mime,
      filename: options.filename,
      kind: fileType,
    });
  }

  if (!textContent) {
    textContent = "[No readable text could be extracted from this file.]";
  }

  const fileId = `file-${crypto.randomUUID().slice(0, 8)}`;
  const shortSourceId = `KB-UPLOAD-${fileId.slice(-4).toUpperCase()}`;

  const pockets =
    textContent.startsWith("[No readable text")
      ? {
          topic: options.filename,
          summary: "No readable text could be extracted from this file.",
          learning_objectives: [],
          vocabulary: [],
          pockets: [],
        }
      : await runReaderAgent(textContent);

  const chunks = chunkMarkdownDocument({
    sourceId: shortSourceId,
    sourceTitle: `Uploaded: ${options.filename}`,
    sourceType: "uploaded",
    markdown: textContent,
    fileId,
  });

  const record: UploadRecord = {
    id: fileId,
    filename: options.filename,
    fileType,
    textContent,
    wordCount: textContent.split(/\s+/).filter(Boolean).length,
    pockets,
    chunks,
    createdAt: new Date().toISOString(),
  };

  addUpload(record);
  logAudit({
    role: options.role ?? "educator",
    eventType: "upload_ingested",
    summary: `Ingested "${options.filename}" (${record.wordCount} words, ${pockets.pockets.length} pockets, ${chunks.length} RAG chunks).`,
    status: "ok",
    details: { fileId, fileType, chunks: chunks.length },
  });

  return record;
}

export function loadSampleKssmMaterial(role: Role = "educator"): UploadRecord {
  const fileId = "file-sample-kssm-bio";
  const chunks = chunkMarkdownDocument({
    sourceId: "KB-UPLOAD-KSSM",
    sourceTitle: `Uploaded: ${SAMPLE_KSSM_FILENAME}`,
    sourceType: "uploaded",
    markdown: SAMPLE_KSSM_TEXT,
    fileId,
  });

  const record: UploadRecord = {
    id: fileId,
    filename: SAMPLE_KSSM_FILENAME,
    fileType: "sample",
    textContent: SAMPLE_KSSM_TEXT,
    wordCount: SAMPLE_KSSM_TEXT.split(/\s+/).filter(Boolean).length,
    pockets: SAMPLE_KSSM_POCKETS,
    chunks,
    createdAt: new Date().toISOString(),
    isSample: true,
  };

  addUpload(record);
  logAudit({
    role,
    eventType: "upload_ingested",
    summary: `Loaded sample KSSM notes "${SAMPLE_KSSM_FILENAME}" (${record.wordCount} words, ${SAMPLE_KSSM_POCKETS.pockets.length} pockets, ${chunks.length} RAG chunks).`,
    status: "ok",
    details: { fileId, isSample: true, chunks: chunks.length },
  });

  return record;
}
