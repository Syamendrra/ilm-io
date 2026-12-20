import { Type, type FunctionDeclaration } from "@google/genai";
import { searchKnowledgeBase } from "@/lib/rag/retriever";
import {
  getLatestUpload,
  getUploadById,
  readStore,
  saveWeeklyReport,
} from "@/lib/store/db";
import {
  generateAudioLessonArtifact,
  generateQuizArtifact,
  generateSlidesArtifact,
  generateWeeklyReportArtifact,
  generateWorksheetArtifact,
} from "@/lib/pipeline/generators";
import {
  generateAacBoardArtifact,
  generateCraBreakdownArtifact,
  generateDeafVisualPackArtifact,
  generateDualCodedFlashcardsArtifact,
  generateLiteracyDecoderArtifact,
  generateScreenReaderPackArtifact,
  generateVisualScheduleArtifact,
} from "@/lib/pipeline/generators-universal";
import type {
  Condition,
  ConsequentialToolName,
  KnowledgeSourceType,
  Language,
  PendingAction,
  RetrievedCitation,
  ToolName,
} from "@/lib/store/types";

export const CONSEQUENTIAL_TOOLS = new Set<string>([
  "generate_accessible_artifact",
  "generate_audio_lesson",
  "publish_weekly_educator_report",
]);

export function isConsequentialTool(name: string): name is ConsequentialToolName {
  return CONSEQUENTIAL_TOOLS.has(name);
}

export const AGENT_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_knowledge_base",
    description:
      "Search ilm.io's Hybrid RAG knowledge base across W3C COGA guidelines (w3c_coga), Malaysia MOE KSSM/PPI/OKU guide (kssm_oku), Neurodivergent Pedagogy Playbook (pedagogy), Universal Sensory/AAC Access Guide covering Blind/VI, Deaf/DHH, Non-Speaking AAC, Dyscalculia CRA, Dysgraphia & APD (universal), and uploaded course materials (uploaded). Always call this before answering pedagogy, accessibility, KSSM/PPI, or document-specific questions.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Specific search query describing the information needed.",
        },
        source_filter: {
          type: Type.STRING,
          enum: ["all", "w3c_coga", "kssm_oku", "pedagogy", "universal", "uploaded"],
          description: "Filter to a specific source or use 'all' to search across all 5 sources.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "inspect_uploaded_material",
    description:
      "Inspect the active uploaded course material (extracted concept pockets, learning objectives, vocabulary, and text status). Returns clearly whether a document is loaded or missing.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        file_id: {
          type: Type.STRING,
          description: "Optional specific file_id; omit to check the active uploaded document.",
        },
      },
    },
  },
  {
    name: "analyze_student_roster",
    description:
      "Analyze the Malaysian inclusive classroom roster and engagement records to flag learners who need attention, their trends, attention spans, and recommended accessible formats.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        student_name: {
          type: Type.STRING,
          description: "Optional student name filter. Omit to analyze the entire class.",
        },
      },
    },
  },
  {
    name: "generate_accessible_artifact",
    description:
      "CONSEQUENTIAL (requires user confirmation): Propose generating a downloadable accessible learning artifact (.pptx slides, printable worksheet, or interactive quiz) from an uploaded document. Only call AFTER verifying a document is uploaded AND learner condition/format and language are known.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        artifact_type: {
          type: Type.STRING,
          enum: [
            "adhd_slides",
            "autism_slides",
            "dyslexia_slides",
            "worksheet",
            "quiz",
            "screen_reader_pack",
            "deaf_visual_pack",
            "aac_board",
            "cra_breakdown",
            "dual_coded_flashcards",
            "literacy_decoder",
            "visual_schedule",
          ],
          description: "Which accessible artifact to generate across Tier 1, Tier 2 (Blind/Deaf/AAC), or Tier 3 (CRA/Flashcards/Literacy/Schedule).",
        },
        condition: {
          type: Type.STRING,
          enum: ["adhd", "dyslexia", "autism", "general"],
          description: "Target learner condition profile.",
        },
        language: {
          type: Type.STRING,
          enum: ["en", "ms", "zh", "ta", "rojak"],
          description: "Output language for the generated artifact.",
        },
        file_id: {
          type: Type.STRING,
          description: "Optional file_id of the uploaded material to transform.",
        },
      },
      required: ["artifact_type", "condition", "language"],
    },
  },
  {
    name: "generate_audio_lesson",
    description:
      "CONSEQUENTIAL (requires user confirmation): Propose generating a paced narrative audio lesson script with [PAUSE] cues and a downloadable speech-enabled audio player. Only call AFTER verifying a document is uploaded and target language is known.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        language: {
          type: Type.STRING,
          enum: ["en", "ms", "zh", "ta", "rojak"],
          description: "Language for the audio lesson script.",
        },
        tone: {
          type: Type.STRING,
          description: "Narrative tone, e.g., 'warm calm teacher' or 'gentle study buddy'.",
        },
        file_id: {
          type: Type.STRING,
          description: "Optional file_id of the uploaded material.",
        },
      },
      required: ["language"],
    },
  },
  {
    name: "publish_weekly_educator_report",
    description:
      "CONSEQUENTIAL (requires user confirmation): Propose drafting, persistently saving, and publishing an official Weekly Inclusive Educator Report using live class roster analytics and cited pedagogy recommendations. Always call analyze_student_roster before calling this tool.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        week_label: {
          type: Type.STRING,
          description: "Label for the reporting week, e.g., 'Week 11 · Dec 2026'.",
        },
        focus_student_names: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Names of students requiring priority attention.",
        },
        extra_recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Optional extra educator recommendations to include.",
        },
      },
      required: ["week_label"],
    },
  },
];

export async function executeReadTool(
  name: ToolName,
  args: Record<string, unknown>,
  activeFileId?: string | null
): Promise<{
  payload: Record<string, unknown>;
  traceSummary: string;
  citations?: RetrievedCitation[];
}> {
  if (name === "search_knowledge_base") {
    const query = String(args.query ?? "").trim();
    const filter = (args.source_filter as "all" | KnowledgeSourceType | undefined) ?? "all";
    const result = await searchKnowledgeBase(query, {
      sourceFilter: filter,
      fileId: activeFileId,
      topK: 5,
    });
    const sourceSet = Array.from(new Set(result.citations.map((c) => c.sourceId)));
    return {
      payload: {
        query,
        source_filter: filter,
        retrieval_mode: result.retrievalMode,
        total_chunks_searched: result.totalChunksSearched,
        matches: result.citations.map((c) => ({
          citation_tag: `[${c.sourceId} §${c.section}]`,
          source_id: c.sourceId,
          source_title: c.sourceTitle,
          section: c.section,
          score: c.score,
          excerpt: c.excerpt,
        })),
        note:
          result.citations.length === 0
            ? "No matching chunks were found in the indexed sources."
            : `Found ${result.citations.length} relevant excerpt(s) across ${sourceSet.join(", ")}.`,
      },
      traceSummary:
        result.citations.length > 0
          ? `Hikmah · Searched KB (${result.retrievalMode}): ${result.citations.length} hit(s) from ${sourceSet.join(", ")}`
          : `Hikmah · Searched KB (${result.retrievalMode}): 0 matching excerpts`,
      citations: result.citations,
    };
  }

  if (name === "inspect_uploaded_material") {
    const targetId = (args.file_id as string | undefined) || activeFileId || undefined;
    const upload = targetId ? getUploadById(targetId) : null;
    if (!upload) {
      return {
        payload: {
          has_uploaded_file: false,
          message:
            "No course document is currently uploaded. Ask the user to upload a PDF/DOCX/Image/Audio/TXT file or click 'Load Sample KSSM Notes'.",
        },
        traceSummary: "Qari · Inspected uploads: none loaded yet",
      };
    }
    return {
      payload: {
        has_uploaded_file: true,
        file_id: upload.id,
        filename: upload.filename,
        word_count: upload.wordCount,
        topic: upload.pockets.topic,
        summary: upload.pockets.summary,
        learning_objectives: upload.pockets.learning_objectives,
        vocabulary: upload.pockets.vocabulary,
        pockets: upload.pockets.pockets,
        raw_excerpt: upload.textContent.slice(0, 1800),
      },
      traceSummary: `Qari · Inspected "${upload.filename}" (${upload.pockets.pockets.length} concept pockets)`,
    };
  }

  if (name === "analyze_student_roster") {
    const store = readStore();
    const filterName = String(args.student_name ?? "").trim().toLowerCase();
    const students = filterName
      ? store.students.filter((s) => s.name.toLowerCase().includes(filterName))
      : store.students;

    const flagged = students.filter((s) => s.needsAttention);
    const eventsCount = store.engagementEvents.length;

    return {
      payload: {
        total_students: students.length,
        flagged_for_attention_count: flagged.length,
        flagged_students: flagged.map((s) => s.name),
        total_engagement_events: eventsCount,
        students: students.map((s) => ({
          id: s.id,
          name: s.name,
          form_level: s.formLevel,
          condition: s.condition,
          learning_style: s.learningStyle,
          recommended_format: s.recommendedFormat,
          weekly_progress_pct: s.weeklyProgress,
          completion_rate_pct: s.completionRatePct,
          attention_span_minutes: s.attentionSpanMinutes,
          trend: s.trend,
          needs_attention: s.needsAttention,
          attention_reason: s.attentionReason,
          recommendation: s.recommendation,
        })),
      },
      traceSummary: `Muraqib · Analyzed ${students.length} student(s) (${flagged.length} flagged for attention)`,
    };
  }

  return {
    payload: { error: `Unknown read tool: ${name}` },
    traceSummary: `Unknown tool: ${name}`,
  };
}

export function buildPendingActionProposal(
  toolName: ConsequentialToolName,
  args: Record<string, unknown>,
  activeFileId?: string | null
):
  | {
      ok: true;
      title: string;
      impactSummary: string;
      costNote: string;
      parametersPreview: { label: string; value: string }[];
      normalizedArgs: Record<string, unknown>;
    }
  | { ok: false; missingReason: string } {
  if (toolName === "generate_accessible_artifact") {
    const requestedId = (args.file_id as string | undefined) || activeFileId || undefined;
    const upload = requestedId ? getUploadById(requestedId) : null;
    if (!upload) {
      return {
        ok: false,
        missingReason:
          "No uploaded document is available yet. Ask the user to upload a file or click 'Load Sample KSSM Notes' first.",
      };
    }
    const artifactType = String(args.artifact_type ?? "adhd_slides");
    const condition = String(args.condition ?? "general");
    const language = String(args.language ?? "en");

    const labelMap: Record<string, string> = {
      adhd_slides: "ADHD Focus Slide Deck (.pptx)",
      autism_slides: "Autism Structured Slide Deck (.pptx)",
      dyslexia_slides: "Dyslexia Easy-Read Slide Deck (.pptx)",
      worksheet: "Adaptive Printable Worksheet (.html/PDF)",
      quiz: "Low-Stress Formative Quiz (.html)",
      screen_reader_pack: "Blind / Low-Vision Screen-Reader Pack (.html / Braille .txt)",
      deaf_visual_pack: "Deaf / DHH Visual & BIM Gloss Pack (.html)",
      aac_board: "Interactive Core+Fringe AAC Board (.html)",
      cra_breakdown: "Dyscalculia CRA Step-by-Step Breakdown (.html)",
      dual_coded_flashcards: "Dual-Coded Zero-Writing Flashcards (.html)",
      literacy_decoder: "Structured Literacy & Phonics Decoder (.html)",
      visual_schedule: "Predictable Visual Study Schedule (.html)",
    };

    return {
      ok: true,
      title: `Generate ${labelMap[artifactType] ?? artifactType}`,
      impactSummary: `Creates a downloadable ${labelMap[artifactType] ?? artifactType} grounded in "${upload.filename}" and saves it to your local artifact store.`,
      costNote: "Uses 1 Gemini structured-generation call (local PPTX/HTML export, no third-party charges).",
      parametersPreview: [
        { label: "Source Material", value: upload.filename },
        { label: "Artifact Type", value: labelMap[artifactType] ?? artifactType },
        { label: "Learner Condition", value: condition.toUpperCase() },
        { label: "Language", value: language.toUpperCase() },
      ],
      normalizedArgs: {
        file_id: upload.id,
        artifact_type: artifactType,
        condition,
        language,
      },
    };
  }

  if (toolName === "generate_audio_lesson") {
    const requestedId = (args.file_id as string | undefined) || activeFileId || undefined;
    const upload = requestedId ? getUploadById(requestedId) : null;
    if (!upload) {
      return {
        ok: false,
        missingReason:
          "No uploaded document is available yet. Ask the user to upload notes or click 'Load Sample KSSM Notes' before creating an audio lesson.",
      };
    }
    const language = String(args.language ?? "en");
    const tone = String(args.tone ?? "warm calm teacher");

    return {
      ok: true,
      title: `Generate Paced Audio Lesson (${language.toUpperCase()})`,
      impactSummary: `Generates a story-driven audio script with [PAUSE] cues and a downloadable speech-playback HTML player from "${upload.filename}".`,
      costNote:
        "Uses 1 Gemini narrative generation call. Audio playback uses built-in browser Web Speech (zero paid TTS charges unless ElevenLabs is configured).",
      parametersPreview: [
        { label: "Source Material", value: upload.filename },
        { label: "Language", value: language.toUpperCase() },
        { label: "Voice Tone", value: tone },
        { label: "Est. Length", value: "3–5 min narrative (~400–650 words)" },
      ],
      normalizedArgs: {
        file_id: upload.id,
        language,
        tone,
      },
    };
  }

  // publish_weekly_educator_report
  const store = readStore();
  const weekLabel =
    String(args.week_label ?? "").trim() ||
    `Week ${getIsoWeek(new Date())} · ${new Date().toLocaleString("en-US", {
      month: "short",
      year: "numeric",
    })}`;
  const focusNames = Array.isArray(args.focus_student_names)
    ? args.focus_student_names.map(String)
    : store.students.filter((s) => s.needsAttention).map((s) => s.name);

  return {
    ok: true,
    title: `Publish Weekly Educator Report — ${weekLabel}`,
    impactSummary:
      "Drafts, permanently saves to the Weekly Reports registry, and publishes a downloadable HTML/PDF report covering class engagement and cited inclusion recommendations.",
    costNote: "Writes a persistent report record visible in the Educator Dashboard (reversible only by admin).",
    parametersPreview: [
      { label: "Reporting Period", value: weekLabel },
      { label: "Total Learners", value: `${store.students.length} Form 4 PPI students` },
      { label: "Priority Students", value: focusNames.join(", ") || "All learners monitored" },
      { label: "Citations Included", value: "KB-COGA, KB-KSSM-OKU, KB-PEDAGOGY" },
    ],
    normalizedArgs: {
      week_label: weekLabel,
      focus_student_names: focusNames,
      extra_recommendations: Array.isArray(args.extra_recommendations)
        ? args.extra_recommendations.map(String)
        : [],
    },
  };
}

function getIsoWeek(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export async function executeConsequentialTool(
  action: PendingAction
): Promise<NonNullable<PendingAction["result"]>> {
  const args = action.args;

  if (action.toolName === "generate_accessible_artifact") {
    const fileId = String(args.file_id ?? "");
    const upload = getUploadById(fileId) ?? getLatestUpload();
    if (!upload) {
      throw new Error("Referenced document is no longer available. Please re-upload.");
    }
    const artifactType = String(args.artifact_type ?? "adhd_slides");
    const condition = (args.condition as Condition) ?? "general";
    const lang = (args.language as Language) ?? "en";

    if (
      artifactType === "adhd_slides" ||
      artifactType === "autism_slides" ||
      artifactType === "dyslexia_slides"
    ) {
      const slideCond =
        artifactType === "adhd_slides"
          ? "adhd"
          : artifactType === "autism_slides"
            ? "autism"
            : "dyslexia";
      const out = await generateSlidesArtifact({
        pockets: upload.pockets,
        condition: slideCond,
        lang,
      });
      return {
        summary: `Generated ${out.slides.length} ${slideCond.toUpperCase()}-adapted slides (.pptx) for "${upload.pockets.topic}".`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: out.artifact.kind,
        previewData: { slides: out.slides, topic: upload.pockets.topic },
      };
    }

    if (artifactType === "worksheet") {
      const out = await generateWorksheetArtifact({
        pockets: upload.pockets,
        condition,
        lang,
      });
      return {
        summary: `Generated printable worksheet "${out.worksheet.title}" adapted for ${condition.toUpperCase()}.`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "worksheet",
        previewData: out.worksheet,
      };
    }

    if (artifactType === "screen_reader_pack") {
      const out = await generateScreenReaderPackArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated Blind/VI WCAG AAA Screen-Reader Pack "${out.data.title}" with audio descriptions and Braille-ready text.`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "screen_reader_pack",
        previewData: out.data,
      };
    }

    if (artifactType === "deaf_visual_pack") {
      const out = await generateDeafVisualPackArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated Deaf/DHH Visual & BIM Gloss Pack "${out.data.title}" (zero audio required).`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "deaf_visual_pack",
        previewData: out.data,
      };
    }

    if (artifactType === "aac_board") {
      const out = await generateAacBoardArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated Interactive AAC Board "${out.data.title}" (${out.data.core_tiles.length} core + ${out.data.fringe_tiles.length} lesson fringe tiles).`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "aac_board",
        previewData: out.data,
      };
    }

    if (artifactType === "cra_breakdown") {
      const out = await generateCraBreakdownArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated CRA Step Breakdown "${out.data.title}" (Concrete → Representational → Abstract).`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "cra_breakdown",
        previewData: out.data,
      };
    }

    if (artifactType === "dual_coded_flashcards") {
      const out = await generateDualCodedFlashcardsArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated ${out.data.cards.length} Dual-Coded Flashcards for "${upload.pockets.topic}".`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "dual_coded_flashcards",
        previewData: out.data,
      };
    }

    if (artifactType === "literacy_decoder") {
      const out = await generateLiteracyDecoderArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated Structured Literacy Decoder with ${out.data.words.length} syllable-split terms.`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "literacy_decoder",
        previewData: out.data,
      };
    }

    if (artifactType === "visual_schedule") {
      const out = await generateVisualScheduleArtifact({ pockets: upload.pockets, lang });
      return {
        summary: `Generated Visual Study Schedule (${out.data.steps.length} steps, ~${out.data.total_minutes} min).`,
        artifactId: out.artifact.id,
        downloadUrl: out.downloadUrl,
        artifactKind: "visual_schedule",
        previewData: out.data,
      };
    }

    const out = await generateQuizArtifact({
      pockets: upload.pockets,
      condition,
      lang,
    });
    return {
      summary: `Generated low-stress formative quiz "${out.quiz.title}" (${out.quiz.questions.length} questions).`,
      artifactId: out.artifact.id,
      downloadUrl: out.downloadUrl,
      artifactKind: "quiz",
      previewData: out.quiz,
    };
  }

  if (action.toolName === "generate_audio_lesson") {
    const fileId = String(args.file_id ?? "");
    const upload = getUploadById(fileId) ?? getLatestUpload();
    if (!upload) {
      throw new Error("Referenced document is no longer available. Please re-upload.");
    }
    const lang = (args.language as Language) ?? "en";
    const tone = String(args.tone ?? "warm calm teacher");
    const out = await generateAudioLessonArtifact({
      pockets: upload.pockets,
      lang,
      tone,
    });
    return {
      summary: `Generated paced audio lesson "${out.audioLesson.title}" (${out.audioLesson.word_count} words, ~${out.audioLesson.estimated_duration_minutes} min).`,
      artifactId: out.artifact.id,
      downloadUrl: out.downloadUrl,
      artifactKind: "audio_lesson",
      previewData: out.audioLesson,
    };
  }

  // publish_weekly_educator_report
  const store = readStore();
  const weekLabel = String(args.week_label ?? "Week 11 · Dec 2026");
  const focusNames = Array.isArray(args.focus_student_names)
    ? args.focus_student_names.map(String)
    : undefined;
  const extraRecs = Array.isArray(args.extra_recommendations)
    ? args.extra_recommendations.map(String)
    : undefined;

  const { report, artifact } = await generateWeeklyReportArtifact({
    weekLabel,
    students: store.students,
    focusStudentNames: focusNames,
    extraRecommendations: extraRecs,
  });

  saveWeeklyReport(report);
  return {
    summary: `Published Weekly Inclusive Educator Report for ${report.weekLabel} (focusing on ${report.focusStudents.join(", ") || "all learners"}).`,
    artifactId: artifact.id,
    downloadUrl: `/api/artifacts/${artifact.id}`,
    artifactKind: "weekly_report",
    report,
    previewData: report,
  };
}
