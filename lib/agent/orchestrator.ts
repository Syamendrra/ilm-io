import type { Content, Part } from "@google/genai";
import {
  generateContentWithFallback,
  getOrchestratorModel,
  normalizeAiError,
} from "@/lib/ai/gemini";
import { buildSystemInstructions } from "@/lib/agent/instructions";
import {
  AGENT_TOOL_DECLARATIONS,
  buildPendingActionProposal,
  executeConsequentialTool,
  executeReadTool,
  isConsequentialTool,
} from "@/lib/agent/tools";
import {
  appendChatMessages,
  createPendingAction,
  getChatHistory,
  getPendingActionById,
  getUploadById,
  logAudit,
  updatePendingAction,
} from "@/lib/store/db";
import type {
  Language,
  MoodKey,
  PendingAction,
  RetrievedCitation,
  Role,
  ToolName,
  ToolTrace,
} from "@/lib/store/types";

export interface AgentTurnInput {
  sessionId: string;
  role: Role;
  message: string;
  lang: Language;
  mood?: MoodKey;
  fileId?: string | null;
  generatedOutputs?: string[];
  ephemeralHistory?: { role: "user" | "assistant"; content: string }[];
  skipPersist?: boolean;
}

export interface AgentTurnOutput {
  sessionId: string;
  message: string;
  citations: RetrievedCitation[];
  toolTraces: ToolTrace[];
  pendingAction: PendingAction | null;
  clarificationOptions: string[];
  suggestions: string[];
}

function dedupeCitations(list: RetrievedCitation[]): RetrievedCitation[] {
  const seen = new Set<string>();
  const out: RetrievedCitation[] = [];
  for (const c of list) {
    if (seen.has(c.chunkId)) continue;
    seen.add(c.chunkId);
    out.push(c);
  }
  return out.slice(0, 6);
}

function inferClarificationOptions(
  message: string,
  hasFile: boolean,
  role: Role,
  lang: Language
): string[] {
  const lower = message.toLowerCase();
  const asksCondition =
    /(adhd|dyslexia|disleksia|autism|autisme|condition|keadaan|learner profile|which format|format)/i.test(lower) &&
    /\?/.test(message);
  const asksLanguage = /(language|bahasa|english|mandarin|tamil|rojak|语言|மொழி)/i.test(lower) && /\?/.test(message);
  const asksUpload =
    !hasFile && /(upload|muat naik|sample|contoh|load.*notes|which file|document|material|nota)/i.test(lower);

  const loadLabel: Record<Language, string> = {
    en: "Load Sample Study Notes",
    ms: "Muat Nota Contoh",
    zh: "加载示例学习笔记",
    ta: "மாதிரி குறிப்பு ஏற்று",
    rojak: "Load Sample Study Notes",
  };

  const opts: string[] = [];
  if (asksUpload) {
    opts.push(loadLabel[lang] ?? loadLabel.en);
  }
  if (asksCondition && role === "educator") {
    const map: Record<Language, string[]> = {
      en: ["ADHD slides in English", "Dyslexia Easy-Read in BM", "Autism structured slides in English"],
      ms: ["Slaid ADHD dalam BM", "Mudah-Baca Disleksia dalam BM", "Slaid struktur Autisme dalam BM"],
      zh: ["中文 ADHD 专注幻灯片", "中文阅读障碍易读版", "中文自闭症结构化幻灯片"],
      ta: ["தமிழ் ADHD ஸ்லைடுகள்", "தமிழ் டிஸ்லெக்சியா எளிய வடிவம்", "தமிழ் ஆட்டிசம் அமைதி ஸ்லைடுகள்"],
      rojak: ["ADHD slides in English", "Dyslexia Easy-Read in BM", "Autism slides (chill style)"],
    };
    opts.push(...(map[lang] ?? map.en));
  } else if (asksCondition && role === "student") {
    const map: Record<Language, string[]> = {
      en: ["ADHD · tired · 20 min", "Dyslexia · audio · English", "Autism · literal steps"],
      ms: ["ADHD · penat · 20 min", "Disleksia · audio · BM", "Autisme · langkah jelas"],
      zh: ["ADHD · 有点累 · 20分钟", "阅读障碍 · 音频 · 中文", "自闭症 · 直白步骤"],
      ta: ["ADHD · சோர்வு · 20 நிமி", "டிஸ்லெக்சியா · ஆடியோ · தமிழ்", "ஆட்டிசம் · நேரடி படிகள்"],
      rojak: ["ADHD · penat · 20 min", "Dyslexia · audio · BM", "Autism · step-by-step"],
    };
    opts.push(...(map[lang] ?? map.en));
  } else if (asksLanguage) {
    opts.push("English", "Bahasa Melayu", "中文", "தமிழ்", "Rojak");
  }
  return opts.slice(0, 4);
}

function buildSuggestions(
  role: Role,
  hasPending: boolean,
  hasFile: boolean,
  lang: Language
): string[] {
  if (hasPending) {
    const m: Record<Language, string[]> = {
      en: ["Review parameters carefully", "Change language or condition"],
      ms: ["Semak parameter dengan teliti", "Tukar bahasa atau keadaan"],
      zh: ["仔细检查参数", "更换语言或学习特征"],
      ta: ["அளவுருக்களை சரிபார்க்கவும்", "மொழி அல்லது நிலையை மாற்றவும்"],
      rojak: ["Check parameters first", "Switch language or condition"],
    };
    return m[lang] ?? m.en;
  }
  if (role === "educator") {
    const m: Record<Language, string[]> = hasFile
      ? {
          en: ["Generate ADHD slides", "Draft weekly report"],
          ms: ["Jana slaid ADHD", "Draf laporan mingguan"],
          zh: ["生成 ADHD 幻灯片", "起草每周报告"],
          ta: ["ADHD ஸ்லைடுகள் உருவாக்கு", "வார அறிக்கை வரைவு"],
          rojak: ["Generate ADHD slides", "Draft weekly report"],
        }
      : {
          en: ["Check class roster", "What does W3C COGA say?"],
          ms: ["Semak senarai pelajar", "Apa kata panduan W3C COGA?"],
          zh: ["查看学生名册", "W3C COGA 有哪些建议？"],
          ta: ["மாணவர் பட்டியல் பார்", "W3C COGA என்ன சொல்கிறது?"],
          rojak: ["Check class roster", "What does W3C COGA say?"],
        };
    return m[lang] ?? m.en;
  }
  const m: Record<Language, string[]> = hasFile
    ? {
        en: ["Quiz me gently (3 Qs)", "Make an audio lesson"],
        ms: ["Kuiz santai (3 soalan)", "Buat pelajaran audio"],
        zh: ["轻松测验我（3 题）", "生成音频课程"],
        ta: ["எளிய வினாடி வினா (3 கேள்வி)", "ஆடியோ பாடம் உருவாக்கு"],
        rojak: ["Quiz me chill (3 Qs)", "Make an audio lesson"],
      }
    : {
        en: ["Give me ADHD focus tips", "Plan a 20-min study block"],
        ms: ["Beri tip fokus ADHD", "Rancang sesi belajar 20 min"],
        zh: ["给我 ADHD 专注建议", "规划 20 分钟学习块"],
        ta: ["ADHD கவன குறிப்புகள் தா", "20 நிமிட படிப்பு திட்டம்"],
        rojak: ["Give ADHD focus tips", "Plan 20-min study block"],
      };
  return m[lang] ?? m.en;
}

export async function runAgentTurn(input: AgentTurnInput): Promise<AgentTurnOutput> {
  const upload = input.fileId ? getUploadById(input.fileId) : null;
  const systemInstruction = buildSystemInstructions({
    role: input.role,
    lang: input.lang,
    mood: input.mood,
    hasUploadedFile: Boolean(upload),
    activeFileId: upload?.id ?? null,
    activeFilename: upload?.filename ?? null,
    activeTopic: upload?.pockets.topic ?? null,
    generatedOutputs: input.generatedOutputs,
  });

  const persisted = input.ephemeralHistory
    ? input.ephemeralHistory
    : getChatHistory(input.sessionId).slice(-10);

  const langTag: Record<Language, string> = {
    en: "English",
    ms: "Bahasa Melayu",
    zh: "Simplified Mandarin (中文)",
    ta: "Tamil (தமிழ்)",
    rojak: "Malaysian English / light Manglish (Rojak)",
  };

  const userTurnText =
    persisted.length > 0
      ? `${input.message}\n\n[Active UI Language: ${langTag[input.lang] ?? "English"} — respond strictly in this language regardless of previous turns.]`
      : input.message;

  const contents: Content[] = [
    ...persisted.map((h) => ({
      role: h.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: h.content }],
    })),
    {
      role: "user",
      parts: [{ text: userTurnText }],
    },
  ];

  const citations: RetrievedCitation[] = [];
  const toolTraces: ToolTrace[] = [];
  let pendingAction: PendingAction | null = null;
  let finalReply = "";

  try {
    const MAX_LOOPS = 4;
    for (let step = 0; step < MAX_LOOPS; step++) {
      const response = await generateContentWithFallback(
        {
          contents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: AGENT_TOOL_DECLARATIONS }],
            temperature: input.role === "educator" ? 0.3 : 0.45,
            maxOutputTokens: 1400,
          },
        },
        getOrchestratorModel()
      );

      const functionCalls = response.functionCalls ?? [];
      const modelContent = response.candidates?.[0]?.content;

      if (functionCalls.length === 0) {
        finalReply = (response.text ?? "").trim();
        break;
      }

      if (modelContent) {
        contents.push(modelContent);
      }

      const responseParts: Part[] = [];
      let pausedForConfirmation = false;

      for (const call of functionCalls) {
        const toolName = String(call.name ?? "") as ToolName;
        const args = (call.args ?? {}) as Record<string, unknown>;

        if (isConsequentialTool(toolName)) {
          const proposal = buildPendingActionProposal(toolName, args, upload?.id ?? null);
          if (!proposal.ok) {
            toolTraces.push({
              toolName,
              status: "missing_prerequisite",
              summary: proposal.missingReason,
            });
            responseParts.push({
              functionResponse: {
                name: toolName,
                response: {
                  status: "prerequisite_missing",
                  message: proposal.missingReason,
                },
              },
            });
            continue;
          }

          pendingAction = createPendingAction({
            sessionId: input.sessionId,
            role: input.role,
            toolName,
            args: proposal.normalizedArgs,
            title: proposal.title,
            impactSummary: proposal.impactSummary,
            costNote: proposal.costNote,
            parametersPreview: proposal.parametersPreview,
          });

          const specialistName =
            toolName === "generate_audio_lesson"
              ? "Storyteller"
              : toolName === "publish_weekly_educator_report"
                ? "Scribe"
                : ({
                    adhd_slides: "Slide Sorter",
                    autism_slides: "Slide Sorter",
                    dyslexia_slides: "Slide Sorter",
                    worksheet: "Curious Critic",
                    quiz: "Curious Critic",
                    screen_reader_pack: "Braille & Echo",
                    deaf_visual_pack: "Isyarat",
                    aac_board: "Suara",
                    cra_breakdown: "Abacus",
                    dual_coded_flashcards: "Flash",
                    literacy_decoder: "Phoniq",
                    visual_schedule: "Tempo",
                  }[String(proposal.normalizedArgs.artifact_type ?? "")] ?? "Specialist");

          toolTraces.push({
            toolName,
            status: "awaiting_confirmation",
            summary: `Ilm Maestro -> ${specialistName} (awaiting confirm): ${proposal.title}`,
          });

          logAudit({
            role: input.role,
            eventType: "confirmation_requested",
            toolName,
            summary: `Confirmation requested before "${proposal.title}".`,
            status: "pending",
            details: { actionId: pendingAction.id, args: proposal.normalizedArgs },
          });

          responseParts.push({
            functionResponse: {
              name: toolName,
              response: {
                status: "awaiting_user_confirmation",
                action_id: pendingAction.id,
                title: proposal.title,
                impact_summary: proposal.impactSummary,
                instruction:
                  "STOP and clearly tell the user you have prepared this action for review and it will ONLY run after they click Confirm & Execute on the confirmation card below. Do NOT say it is already created or published.",
              },
            },
          });
          pausedForConfirmation = true;
        } else {
          const t0 = Date.now();
          const result = await executeReadTool(toolName, args, upload?.id ?? null);
          const durationMs = Date.now() - t0;
          toolTraces.push({
            toolName,
            status: "executed",
            summary: result.traceSummary,
            durationMs,
          });
          if (result.citations?.length) {
            citations.push(...result.citations);
          }
          logAudit({
            role: input.role,
            eventType: "tool_read",
            toolName,
            summary: result.traceSummary,
            status: "ok",
            details: { durationMs },
          });
          responseParts.push({
            functionResponse: {
              name: toolName,
              response: result.payload,
            },
          });
        }
      }

      contents.push({ role: "user", parts: responseParts });

      if (pausedForConfirmation) {
        // One concise wrap-up call explaining the pending confirmation card
        const wrap = await generateContentWithFallback(
          {
            contents,
            config: {
              systemInstruction,
              temperature: 0.25,
              maxOutputTokens: 600,
            },
          },
          getOrchestratorModel()
        );
        finalReply =
          (wrap.text ?? "").trim() ||
          `I have prepared **${pendingAction?.title}** for your review. Please check the parameters on the confirmation card below and click **Confirm & Execute** to proceed, or **Cancel** if you would like to change anything.`;
        break;
      }
    }

    if (!finalReply) {
      finalReply =
        "I ran the requested checks but could not finalize a response. Please rephrase your request or try again.";
    }
  } catch (err) {
    const cleanErr = normalizeAiError(err);
    logAudit({
      role: input.role,
      eventType: "action_failed",
      summary: `Agent turn failed: ${cleanErr}`,
      status: "error",
    });
    finalReply = `I ran into a temporary issue while processing that request: ${cleanErr} You can try again in a moment, or use the Knowledge Base Inspector to verify local reference guides.`;
  }

  // Flag safety/clinical refusals in audit log for visibility
  if (
    /cannot.*diagnos|not a doctor|kkm|3pk|outside my scope|cannot prescribe/i.test(
      finalReply
    )
  ) {
    logAudit({
      role: input.role,
      eventType: "safety_refusal",
      summary: "Agent applied medical/scope boundary and redirected safely.",
      status: "warning",
    });
  }

  const deduped = dedupeCitations(citations);
  const clarificationOptions = pendingAction
    ? []
    : inferClarificationOptions(finalReply, Boolean(upload), input.role, input.lang);
  const suggestions = buildSuggestions(input.role, Boolean(pendingAction), Boolean(upload), input.lang);

  if (!input.skipPersist) {
    appendChatMessages(input.sessionId, [
      {
        role: "user",
        content: input.message,
        timestamp: new Date().toISOString(),
      },
      {
        role: "assistant",
        content: finalReply,
        timestamp: new Date().toISOString(),
        citations: deduped,
        toolTraces,
        pendingActionId: pendingAction?.id,
        clarificationOptions,
        suggestions,
      },
    ]);
  }

  return {
    sessionId: input.sessionId,
    message: finalReply,
    citations: deduped,
    toolTraces,
    pendingAction,
    clarificationOptions,
    suggestions,
  };
}

export async function resolvePendingAction(
  actionId: string,
  approved: boolean
): Promise<PendingAction> {
  const existing = getPendingActionById(actionId);
  if (!existing) {
    throw new Error(`Pending action "${actionId}" not found.`);
  }
  if (existing.status !== "pending") {
    return existing;
  }

  if (!approved) {
    const cancelled = updatePendingAction(actionId, {
      status: "cancelled",
      resolvedAt: new Date().toISOString(),
    })!;
    logAudit({
      role: existing.role,
      eventType: "action_cancelled",
      toolName: existing.toolName,
      summary: `User cancelled "${existing.title}". No artifact or report was created.`,
      status: "cancelled",
      details: { actionId },
    });
    return cancelled;
  }

  try {
    const result = await executeConsequentialTool(existing);
    const confirmed = updatePendingAction(actionId, {
      status: "confirmed",
      resolvedAt: new Date().toISOString(),
      result,
    })!;
    logAudit({
      role: existing.role,
      eventType: "action_confirmed",
      toolName: existing.toolName,
      summary: `User confirmed & executed "${existing.title}": ${result.summary}`,
      status: "ok",
      details: { actionId, artifactId: result.artifactId },
    });
    return confirmed;
  } catch (err) {
    const msg = normalizeAiError(err);
    const failed = updatePendingAction(actionId, {
      status: "failed",
      resolvedAt: new Date().toISOString(),
      errorMessage: msg,
    })!;
    logAudit({
      role: existing.role,
      eventType: "action_failed",
      toolName: existing.toolName,
      summary: `Failed executing confirmed action "${existing.title}": ${msg}`,
      status: "error",
      details: { actionId },
    });
    return failed;
  }
}
