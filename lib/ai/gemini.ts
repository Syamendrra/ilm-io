import { GoogleGenAI, type Schema } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;
let embeddingsAvailable: boolean | null = null;

export function isVertexExpressMode(): boolean {
  return process.env.GEMINI_USE_VERTEX === "true";
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

export function getOrchestratorModel(): string {
  return process.env.GEMINI_ORCHESTRATOR_MODEL?.trim() || getGeminiModel();
}

export function getEmbedModel(): string {
  return process.env.GEMINI_EMBED_MODEL?.trim() || "gemini-embedding-2";
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing. Copy .env.example to .env.local and configure your Gemini API key."
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    const useVertex = isVertexExpressMode();
    cachedClient = useVertex
      ? new GoogleGenAI({ vertexai: true, apiKey })
      : new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function getGeminiStatus() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return {
    configured: hasKey,
    mode: isVertexExpressMode() ? "vertex-express" : "ai-studio",
    model: getGeminiModel(),
    orchestratorModel: getOrchestratorModel(),
    embeddingsStatus:
      embeddingsAvailable === null
        ? "unprobed"
        : embeddingsAvailable
          ? "active"
          : "bm25-fallback",
  };
}

export function getFallbackModels(preferredModel?: string): string[] {
  const candidates = [
    preferredModel?.trim(),
    getGeminiModel(),
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.6-flash",
  ];
  return Array.from(new Set(candidates.filter((m): m is string => Boolean(m))));
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|high demand|overloaded|try again/i.test(msg);
}

export async function generateContentWithFallback(
  params: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">,
  preferredModel?: string
): ReturnType<GoogleGenAI["models"]["generateContent"]> {
  const ai = getGeminiClient();
  const models = getFallbackModels(preferredModel);
  let lastErr: unknown;
  for (let i = 0; i < models.length; i++) {
    try {
      return await ai.models.generateContent({
        ...params,
        model: models[i],
      });
    } catch (err) {
      lastErr = err;
      if (isRetryableModelError(err) && i < models.length - 1) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export async function generateStructuredJson<T>(options: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema?: Schema;
  temperature?: number;
  maxOutputTokens?: number;
}): Promise<T> {
  const response = await generateContentWithFallback({
    contents: [{ role: "user", parts: [{ text: options.userPrompt }] }],
    config: {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      ...(options.responseSchema ? { responseSchema: options.responseSchema } : {}),
      temperature: options.temperature ?? 0.25,
      maxOutputTokens: options.maxOutputTokens ?? 4096,
    },
  });

  const raw = (response.text ?? "").trim();
  if (!raw) {
    throw new Error("Gemini returned an empty structured response.");
  }
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

export async function extractMultimodalText(options: {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  kind: "pdf" | "image" | "audio";
}): Promise<string> {
  const ai = getGeminiClient();
  const instruction =
    options.kind === "audio"
      ? "Transcribe this audio accurately verbatim in its original language. Preserve speaker pauses or section breaks using blank lines. Output only the transcript text, with no extra commentary."
      : options.kind === "image"
        ? "Extract all readable text, headings, labels, and diagram annotations from this image verbatim. Preserve logical order. If the image contains a diagram with minimal text, concisely describe what is visibly shown. Output only the extracted content."
        : "Extract all readable text and section headings from this PDF verbatim. Preserve headings, numbered lists, and definitions. Do NOT summarize or invent information. Output only the extracted text.";

  const response = await ai.models.generateContent({
    model: getGeminiModel(),
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: options.mimeType,
              data: options.buffer.toString("base64"),
            },
          },
          { text: `${instruction}\nFilename: ${options.filename}` },
        ],
      },
    ],
    config: {
      temperature: 0,
      maxOutputTokens: 8192,
    },
  });

  const text = (response.text ?? "").trim();
  return text || "[No readable text could be extracted from this file.]";
}

export async function tryEmbedTexts(texts: string[]): Promise<number[][] | null> {
  if (!texts.length || embeddingsAvailable === false) return null;
  try {
    const ai = getGeminiClient();
    const results: number[][] = new Array(texts.length);
    const BATCH = 8;
    for (let start = 0; start < texts.length; start += BATCH) {
      const slice = texts.slice(start, start + BATCH);
      const batchVecs = await Promise.all(
        slice.map(async (text) => {
          const res = await ai.models.embedContent({
            model: getEmbedModel(),
            contents: text.slice(0, 1800),
          });
          const values = res.embeddings?.[0]?.values;
          if (!values || !values.length) {
            throw new Error("Empty embedding vector");
          }
          return values;
        })
      );
      batchVecs.forEach((v, i) => {
        results[start + i] = v;
      });
    }
    embeddingsAvailable = true;
    return results;
  } catch {
    embeddingsAvailable = false;
    return null;
  }
}

export function normalizeAiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/API key|PERMISSION_DENIED|401|403/i.test(msg)) {
    return "Gemini API authentication failed. Please check GEMINI_API_KEY and Vertex Express Mode settings in .env.local.";
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return "Gemini API rate limit or quota reached. Please wait a few seconds and retry.";
  }
  if (/404|NOT_FOUND/i.test(msg)) {
    return `Configured Gemini model (${getGeminiModel()}) was not found or unavailable on this account.`;
  }
  return msg;
}
