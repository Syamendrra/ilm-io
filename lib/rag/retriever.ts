import fs from "fs";
import path from "path";
import { chunkMarkdownDocument } from "@/lib/rag/chunker";
import { tryEmbedTexts } from "@/lib/ai/gemini";
import { readStore } from "@/lib/store/db";
import type {
  KnowledgeChunk,
  KnowledgeSourceType,
  RetrievedCitation,
} from "@/lib/store/types";

interface StaticSourceDef {
  sourceId: string;
  sourceTitle: string;
  sourceType: KnowledgeSourceType;
  filename: string;
  description: string;
}

const STATIC_SOURCES: StaticSourceDef[] = [
  {
    sourceId: "KB-COGA",
    sourceTitle: "W3C Cognitive Accessibility (COGA) Guidelines",
    sourceType: "w3c_coga",
    filename: "w3c-coga-guidelines.md",
    description:
      "Clear language, chunking, predictable layouts, memory aids, sensory safety, and confirmation before consequential actions.",
  },
  {
    sourceId: "KB-KSSM-OKU",
    sourceTitle: "Inclusive Education Policy & Differentiation Guide (incl. MOE PPI/KSSM)",
    sourceType: "kssm_oku",
    filename: "malaysia-kssm-oku-inclusion.md",
    description:
      "Inclusive classroom policy reference (featuring Malaysia MOE PPI/KSSM/PBD as a worked regional model), curriculum differentiation, multilingual support, and non-clinical referral boundaries.",
  },
  {
    sourceId: "KB-PEDAGOGY",
    sourceTitle: "Neurodivergent Pedagogy Playbook (BDA & UDL)",
    sourceType: "pedagogy",
    filename: "neurodivergent-pedagogy-playbook.md",
    description:
      "ADHD slide rules, British Dyslexia Association typography, Autism literal structures, audio storytelling, and low-stress quizzes.",
  },
  {
    sourceId: "KB-UNIVERSAL",
    sourceTitle: "Universal Sensory, AAC & Specialized Access Guide",
    sourceType: "universal",
    filename: "universal-sensory-communication-access.md",
    description:
      "2024–2026 research synthesis covering Blind/Low-Vision (screen readers, AD, Braille), Deaf/DHH (BIM/ASL, enhanced captions), Non-Speaking AAC, Dyscalculia CRA, Dysgraphia, APD & Dual Coding.",
  },
];

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "is", "are", "was", "were", "be", "been", "being", "have",
  "has", "had", "do", "does", "did", "what", "which", "who", "how", "when",
  "where", "why", "can", "could", "should", "would", "will", "this", "that",
  "these", "those", "it", "its", "my", "your", "our", "their", "about", "from",
  "say", "says", "me", "i", "you", "we", "they", "them",
]);

let cachedStaticChunks: KnowledgeChunk[] | null = null;
const embeddingCache = new Map<string, number[]>();

function loadStaticChunks(): KnowledgeChunk[] {
  if (cachedStaticChunks) return cachedStaticChunks;
  const dir = path.join(process.cwd(), "knowledge");
  const all: KnowledgeChunk[] = [];
  for (const def of STATIC_SOURCES) {
    const filePath = path.join(dir, def.filename);
    if (!fs.existsSync(filePath)) continue;
    const markdown = fs.readFileSync(filePath, "utf-8");
    const chunks = chunkMarkdownDocument({
      sourceId: def.sourceId,
      sourceTitle: def.sourceTitle,
      sourceType: def.sourceType,
      markdown,
    });
    all.push(...chunks);
  }
  cachedStaticChunks = all;
  return all;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff\u0b80-\u0bff]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function scoreBm25(
  queryTokens: string[],
  queryLower: string,
  chunk: KnowledgeChunk,
  docFreq: Map<string, number>,
  totalDocs: number,
  avgLen: number
): number {
  if (queryTokens.length === 0) return 0;
  const combined = `${chunk.section} ${chunk.sourceTitle} ${chunk.content}`;
  const tokens = tokenize(combined);
  const headingTokens = new Set(tokenize(`${chunk.section} ${chunk.sourceTitle}`));
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }

  const k1 = 1.4;
  const b = 0.75;
  const dl = Math.max(tokens.length, 1);
  let score = 0;

  for (const qt of queryTokens) {
    const f = tf.get(qt) ?? 0;
    if (f > 0) {
      const df = docFreq.get(qt) ?? 1;
      const idf = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
      const num = f * (k1 + 1);
      const den = f + k1 * (1 - b + b * (dl / Math.max(avgLen, 1)));
      score += idf * (num / den);
      if (headingTokens.has(qt)) {
        score += idf * 0.9;
      }
    } else {
      // Partial prefix match (helps stem matching like "dyslex" vs "dyslexia")
      for (const [tok, count] of tf.entries()) {
        if (tok.length >= 4 && qt.length >= 4 && (tok.startsWith(qt.slice(0, 5)) || qt.startsWith(tok.slice(0, 5)))) {
          score += 0.35 * Math.min(count, 2);
          break;
        }
      }
    }
  }

  // Exact short phrase boost
  const contentLower = chunk.content.toLowerCase();
  if (queryLower.length >= 5 && contentLower.includes(queryLower)) {
    score += 2.2;
  }

  return score;
}

export async function searchKnowledgeBase(
  query: string,
  options?: {
    sourceFilter?: "all" | KnowledgeSourceType;
    fileId?: string | null;
    topK?: number;
  }
): Promise<{
  citations: RetrievedCitation[];
  retrievalMode: "hybrid-vector-bm25" | "bm25";
  totalChunksSearched: number;
}> {
  const staticChunks = loadStaticChunks();
  const store = readStore();

  let uploadedChunks: KnowledgeChunk[] = [];
  if (options?.fileId) {
    const match = store.uploads.find((u) => u.id === options.fileId);
    if (match) uploadedChunks = match.chunks;
  } else {
    uploadedChunks = store.uploads.flatMap((u) => u.chunks);
  }

  const filter = options?.sourceFilter ?? "all";
  const candidateChunks = [...staticChunks, ...uploadedChunks].filter((c) =>
    filter === "all" ? true : c.sourceType === filter
  );

  if (candidateChunks.length === 0) {
    return {
      citations: [],
      retrievalMode: "bm25",
      totalChunksSearched: 0,
    };
  }

  const queryTokens = tokenize(query);
  const queryLower = query.toLowerCase().trim();

  // Compute document frequency & average doc length
  const docFreq = new Map<string, number>();
  let totalTokens = 0;
  for (const chunk of candidateChunks) {
    const toks = tokenize(`${chunk.section} ${chunk.sourceTitle} ${chunk.content}`);
    totalTokens += toks.length;
    const unique = new Set(toks);
    for (const u of unique) {
      docFreq.set(u, (docFreq.get(u) ?? 0) + 1);
    }
  }
  const avgLen = totalTokens / candidateChunks.length;

  // Attempt optional vector embedding (only when not already disabled)
  let retrievalMode: "hybrid-vector-bm25" | "bm25" = "bm25";
  let queryVec: number[] | null = null;
  const uncachedChunks = candidateChunks.filter((c) => !embeddingCache.has(c.id));
  if (uncachedChunks.length > 0 && uncachedChunks.length <= 45) {
    const vecs = await tryEmbedTexts([
      query,
      ...uncachedChunks.map((c) => `${c.section}\n${c.content}`),
    ]);
    if (vecs && vecs.length === uncachedChunks.length + 1) {
      queryVec = vecs[0];
      uncachedChunks.forEach((c, idx) => {
        embeddingCache.set(c.id, vecs[idx + 1]);
      });
      retrievalMode = "hybrid-vector-bm25";
    }
  } else if (embeddingCache.size > 0) {
    const qVecs = await tryEmbedTexts([query]);
    if (qVecs && qVecs[0]) {
      queryVec = qVecs[0];
      retrievalMode = "hybrid-vector-bm25";
    }
  }

  const scored = candidateChunks
    .map((chunk) => {
      const bm25 = scoreBm25(
        queryTokens,
        queryLower,
        chunk,
        docFreq,
        candidateChunks.length,
        avgLen
      );
      let combined = bm25;
      const chunkVec = embeddingCache.get(chunk.id);
      if (queryVec && chunkVec) {
        const sim = Math.max(0, cosineSimilarity(queryVec, chunkVec));
        combined = bm25 * 0.6 + sim * 5.0;
      }
      return { chunk, score: combined };
    })
    .filter((x) => x.score > 0.2)
    .sort((a, b) => b.score - a.score);

  const topK = options?.topK ?? 5;
  const top = scored.slice(0, topK).map(({ chunk, score }) => ({
    chunkId: chunk.id,
    sourceId: chunk.sourceId,
    sourceTitle: chunk.sourceTitle,
    sourceType: chunk.sourceType,
    section: chunk.section,
    score: Number(score.toFixed(2)),
    excerpt:
      chunk.content.length > 360
        ? `${chunk.content.slice(0, 360).trim()}...`
        : chunk.content,
  }));

  return {
    citations: top,
    retrievalMode,
    totalChunksSearched: candidateChunks.length,
  };
}

export function getKnowledgeStats() {
  const staticChunks = loadStaticChunks();
  const store = readStore();

  const staticSummaries = STATIC_SOURCES.map((def) => {
    const chunks = staticChunks.filter((c) => c.sourceId === def.sourceId);
    return {
      sourceId: def.sourceId,
      title: def.sourceTitle,
      sourceType: def.sourceType,
      description: def.description,
      chunkCount: chunks.length,
      sections: Array.from(new Set(chunks.map((c) => c.section))),
      kind: "reference" as const,
      status: "indexed" as const,
    };
  });

  const uploadedChunksCount = store.uploads.reduce(
    (sum, u) => sum + u.chunks.length,
    0
  );

  return {
    totalSources: staticSummaries.length + 1,
    activeIndexedSources:
      staticSummaries.length + (store.uploads.length > 0 ? 1 : 0),
    totalChunks: staticChunks.length + uploadedChunksCount,
    sources: [
      ...staticSummaries,
      {
        sourceId: "KB-UPLOADED",
        title: "Uploaded Course Materials",
        sourceType: "uploaded" as KnowledgeSourceType,
        description:
          store.uploads.length > 0
            ? `${store.uploads.length} document(s) indexed: ${store.uploads.map((u) => u.filename).join(", ")}`
            : "Dynamic RAG source — upload PDF/DOCX/Image/Audio or click 'Load Sample KSSM Notes' to index.",
        chunkCount: uploadedChunksCount,
        sections: store.uploads.map((u) => u.filename),
        kind: "dynamic" as const,
        status: store.uploads.length > 0 ? ("indexed" as const) : ("awaiting_upload" as const),
      },
    ],
  };
}
