import fs from "fs";
import path from "path";
import crypto from "crypto";
import { hashPassword } from "@/lib/auth/session";
import type {
  AccessibilityNeed,
  ArtifactRecord,
  AuditLogEntry,
  ChatTurnMessage,
  Condition,
  EngagementEvent,
  Language,
  PendingAction,
  Role,
  StoreData,
  StudentProfile,
  UploadRecord,
  UserAccount,
  WeeklyReport,
} from "@/lib/store/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const ARTIFACTS_DIR = path.join(DATA_DIR, "artifacts");
export const DEMO_EDUCATOR_ID = "usr-cikgu-farah";

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
}

function nowIso(): string {
  return new Date().toISOString();
}

function buildSeedUsers(): UserAccount[] {
  const demoPass = hashPassword("ilmio123");
  const now = nowIso();
  return [
    {
      id: DEMO_EDUCATOR_ID,
      email: "cikgu.farah@ilm.io",
      passwordHash: demoPass,
      name: "Cikgu Farah Aminah",
      role: "educator",
      accessibilityNeeds: [],
      preferredTheme: "parchment",
      preferredLang: "en",
      preferredFontPx: 17,
      createdAt: now,
    },
    {
      id: "usr-aiman",
      email: "aiman@ilm.io",
      passwordHash: demoPass,
      name: "Aiman Hakimi",
      role: "student",
      studentCode: "ILM-01",
      accessibilityNeeds: ["adhd"],
      preferredTheme: "ocean-mist",
      preferredLang: "en",
      preferredFontPx: 17,
      createdAt: now,
    },
    {
      id: "usr-nurul",
      email: "nurul@ilm.io",
      passwordHash: demoPass,
      name: "Nurul Izzati",
      role: "student",
      studentCode: "ILM-02",
      accessibilityNeeds: ["dyslexia"],
      preferredTheme: "dyslexia-cream",
      preferredLang: "ms",
      preferredFontPx: 19,
      createdAt: now,
    },
    {
      id: "usr-daniel",
      email: "daniel@ilm.io",
      passwordHash: demoPass,
      name: "Daniel Tan",
      role: "student",
      studentCode: "ILM-03",
      accessibilityNeeds: ["autism"],
      preferredTheme: "botanical-mint",
      preferredLang: "en",
      preferredFontPx: 17,
      createdAt: now,
    },
    {
      id: "usr-priya",
      email: "priya@ilm.io",
      passwordHash: demoPass,
      name: "Priya Devi",
      role: "student",
      studentCode: "ILM-04",
      accessibilityNeeds: ["adhd", "dyscalculia"],
      preferredTheme: "parchment",
      preferredLang: "en",
      preferredFontPx: 18,
      createdAt: now,
    },
    // 3 Unenrolled diverse sensory/communication accounts ready for 1-click enrollment demo
    {
      id: "usr-hakim",
      email: "hakim@ilm.io",
      passwordHash: demoPass,
      name: "Hakim Razak",
      role: "student",
      studentCode: "ILM-05",
      accessibilityNeeds: ["blind_vi"],
      preferredTheme: "high-contrast-obsidian",
      preferredLang: "en",
      preferredFontPx: 20,
      createdAt: now,
    },
    {
      id: "usr-mei",
      email: "mei@ilm.io",
      passwordHash: demoPass,
      name: "Mei Ling Chong",
      role: "student",
      studentCode: "ILM-06",
      accessibilityNeeds: ["deaf_dhh"],
      preferredTheme: "midnight-calm",
      preferredLang: "zh",
      preferredFontPx: 18,
      createdAt: now,
    },
    {
      id: "usr-arif",
      email: "arif@ilm.io",
      passwordHash: demoPass,
      name: "Arif Danial",
      role: "student",
      studentCode: "ILM-07",
      accessibilityNeeds: ["autism", "nonspeaking_aac"],
      preferredTheme: "forest-night",
      preferredLang: "ms",
      preferredFontPx: 18,
      createdAt: now,
    },
  ];
}

function buildSeedStudents(): StudentProfile[] {
  const now = nowIso();
  return [
    {
      id: "stu-aiman-01",
      name: "Aiman Hakimi",
      emoji: "🦋",
      formLevel: "Form 4",
      condition: "ADHD · Visual",
      conditionKey: "adhd",
      needs: ["adhd"],
      entryType: "enrolled_account",
      userId: "usr-aiman",
      studentCode: "ILM-01",
      educatorIds: [DEMO_EDUCATOR_ID],
      learningStyle: "visual",
      recommendedFormat: "adhd_slides",
      streakDays: 6,
      weeklyProgress: 58,
      attentionSpanMinutes: 14,
      completionRatePct: 62,
      needsAttention: true,
      attentionReason:
        "Attention dropped during dense text handouts (average 14 min focus, 2 incomplete quizzes).",
      recommendation:
        "Switch to chunked ADHD slides with 3-minute timers and 1 idea per slide.",
      trend: "declining",
      attentionTrend: [80, 74, 68, 61, 55, 62, 58],
      lastActive: now,
    },
    {
      id: "stu-nurul-02",
      name: "Nurul Izzati",
      emoji: "🌻",
      formLevel: "Form 4",
      condition: "Dyslexia",
      conditionKey: "dyslexia",
      needs: ["dyslexia"],
      entryType: "enrolled_account",
      userId: "usr-nurul",
      studentCode: "ILM-02",
      educatorIds: [DEMO_EDUCATOR_ID],
      learningStyle: "auditory",
      recommendedFormat: "dyslexia_slides",
      streakDays: 9,
      weeklyProgress: 76,
      attentionSpanMinutes: 22,
      completionRatePct: 78,
      needsAttention: false,
      attentionReason: "",
      recommendation:
        "Continue offering Dyslexia Easy-Read slides paired with paced audio lessons.",
      trend: "improving",
      attentionTrend: [60, 64, 69, 72, 75, 74, 78],
      lastActive: now,
    },
    {
      id: "stu-daniel-03",
      name: "Daniel Tan",
      emoji: "🦉",
      formLevel: "Form 4",
      condition: "Autism Spectrum",
      conditionKey: "autism",
      needs: ["autism"],
      entryType: "enrolled_account",
      userId: "usr-daniel",
      studentCode: "ILM-03",
      educatorIds: [DEMO_EDUCATOR_ID],
      learningStyle: "structured",
      recommendedFormat: "autism_slides",
      streakDays: 14,
      weeklyProgress: 91,
      attentionSpanMinutes: 28,
      completionRatePct: 92,
      needsAttention: false,
      attentionReason: "",
      recommendation:
        "Maintain predictable identical slide headings and literal phrasing without idioms.",
      trend: "stable",
      attentionTrend: [88, 90, 92, 89, 93, 91, 92],
      lastActive: now,
    },
    {
      id: "stu-priya-04",
      name: "Priya Devi",
      emoji: "🌿",
      formLevel: "Form 4",
      condition: "ADHD · Dyscalculia",
      conditionKey: "adhd",
      needs: ["adhd", "dyscalculia"],
      entryType: "enrolled_account",
      userId: "usr-priya",
      studentCode: "ILM-04",
      educatorIds: [DEMO_EDUCATOR_ID],
      learningStyle: "kinesthetic",
      recommendedFormat: "cra_breakdown",
      streakDays: 3,
      weeklyProgress: 49,
      attentionSpanMinutes: 12,
      completionRatePct: 54,
      needsAttention: true,
      attentionReason:
        "Struggled with chemical equation balancing and multi-step problems (score 48%).",
      recommendation:
        "Provide CRA worked step-by-step micro-examples with low-stress 3-question check-ins.",
      trend: "declining",
      attentionTrend: [65, 62, 58, 52, 50, 55, 49],
      lastActive: now,
    },
  ];
}

function buildSeedEvents(): EngagementEvent[] {
  const week = "Week 11 · Dec 2026";
  const prevWeek = "Week 10 · Dec 2026";
  return [
    {
      id: "evt-1",
      studentId: "stu-aiman-01",
      topic: "Cell Division",
      eventType: "slide_view",
      durationMinutes: 14,
      difficulty: 3,
      weekLabel: week,
      createdAt: "2026-12-16T09:15:00.000Z",
    },
    {
      id: "evt-2",
      studentId: "stu-aiman-01",
      topic: "Cell Division",
      eventType: "quiz_answer",
      durationMinutes: 8,
      scorePct: 55,
      difficulty: 4,
      weekLabel: week,
      createdAt: "2026-12-17T10:30:00.000Z",
    },
    {
      id: "evt-3",
      studentId: "stu-nurul-02",
      topic: "Photosynthesis",
      eventType: "audio_listen",
      durationMinutes: 18,
      scorePct: 82,
      difficulty: 2,
      weekLabel: week,
      createdAt: "2026-12-17T14:00:00.000Z",
    },
    {
      id: "evt-4",
      studentId: "stu-daniel-03",
      topic: "Photosynthesis",
      eventType: "worksheet_done",
      durationMinutes: 25,
      scorePct: 92,
      difficulty: 2,
      weekLabel: week,
      createdAt: "2026-12-18T08:45:00.000Z",
    },
    {
      id: "evt-5",
      studentId: "stu-priya-04",
      topic: "Photosynthesis",
      eventType: "quiz_answer",
      durationMinutes: 11,
      scorePct: 48,
      difficulty: 4,
      weekLabel: week,
      createdAt: "2026-12-18T11:20:00.000Z",
    },
    {
      id: "evt-6",
      studentId: "stu-nurul-02",
      topic: "Cell Division",
      eventType: "slide_view",
      durationMinutes: 20,
      scorePct: 74,
      difficulty: 3,
      weekLabel: prevWeek,
      createdAt: "2026-12-10T10:00:00.000Z",
    },
  ];
}

function buildSeedReports(): WeeklyReport[] {
  return [
    {
      id: "rpt-seed-w10",
      weekLabel: "Week 10 · Dec 2026",
      generatedAt: "2026-12-13T08:00:00.000Z",
      summary:
        "Baseline inclusive class summary for 4 Form 4 PPI learners. Audio and structured slide formats produced the highest completion rates.",
      highlights: [
        "Daniel Tan achieved 92% completion using predictable Autism-structured slide layouts.",
        "Nurul Izzati improved reading recall by 14% after pairing Easy-Read slides with audio playback.",
      ],
      focusStudents: ["Aiman Hakimi", "Priya Devi"],
      recommendations: [
        "Reduce text density per slide to max 3 bullets for Aiman Hakimi [KB-PEDAGOGY §1].",
        "Add CRA worked examples before quiz equations for Priya Devi [KB-UNIVERSAL §5].",
      ],
      citationsUsed: ["KB-COGA §2", "KB-PEDAGOGY §1", "KB-UNIVERSAL §5"],
      confirmedByUser: true,
    },
  ];
}

function createInitialStore(): StoreData {
  return {
    users: buildSeedUsers(),
    uploads: [],
    students: buildSeedStudents(),
    engagementEvents: buildSeedEvents(),
    weeklyReports: buildSeedReports(),
    artifacts: [],
    chatSessions: {},
    pendingActions: [],
    auditLogs: [
      {
        id: "audit-boot-1",
        timestamp: nowIso(),
        role: "educator",
        eventType: "tool_read",
        summary:
          "Initialized ilm.io v2 local store with educator/student accounts, 4 enrolled + 3 enrollable sensory/AAC demo profiles, and Responsible AI confirmation gate.",
        status: "ok",
      },
    ],
  };
}

function migrateLegacyStudent(s: Partial<StudentProfile>, idx: number): StudentProfile {
  const needs: AccessibilityNeed[] =
    Array.isArray(s.needs) && s.needs.length > 0
      ? s.needs
      : s.conditionKey === "dyslexia"
        ? ["dyslexia"]
        : s.conditionKey === "autism"
          ? ["autism"]
          : (s.condition ?? "").toLowerCase().includes("dyscalculia")
            ? ["adhd", "dyscalculia"]
            : ["adhd"];
  const mappedUserId =
    s.userId ??
    (s.id === "stu-aiman-01"
      ? "usr-aiman"
      : s.id === "stu-nurul-02"
        ? "usr-nurul"
        : s.id === "stu-daniel-03"
          ? "usr-daniel"
          : s.id === "stu-priya-04"
            ? "usr-priya"
            : undefined);
  return {
    id: s.id ?? `stu-migrated-${idx}`,
    name: s.name ?? "Student",
    emoji: s.emoji ?? "🌱",
    formLevel: s.formLevel ?? "Form 4",
    condition: s.condition ?? needs.join(" · "),
    conditionKey: (s.conditionKey ?? "general") as Condition,
    needs,
    entryType: s.entryType ?? (mappedUserId ? "enrolled_account" : "manual_entry"),
    userId: mappedUserId,
    studentCode: s.studentCode,
    educatorIds:
      Array.isArray(s.educatorIds) && s.educatorIds.length > 0
        ? s.educatorIds
        : [DEMO_EDUCATOR_ID],
    notes: s.notes ?? "",
    learningStyle: s.learningStyle ?? "visual",
    recommendedFormat: s.recommendedFormat ?? "adhd_slides",
    streakDays: s.streakDays ?? 0,
    weeklyProgress: s.weeklyProgress ?? 50,
    attentionSpanMinutes: s.attentionSpanMinutes ?? 15,
    completionRatePct: s.completionRatePct ?? 50,
    needsAttention: Boolean(s.needsAttention),
    attentionReason: s.attentionReason ?? "",
    recommendation: s.recommendation ?? "",
    trend: s.trend ?? "stable",
    attentionTrend: s.attentionTrend ?? [50, 50, 50],
    lastActive: s.lastActive ?? nowIso(),
  };
}

export function readStore(): StoreData {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createInitialStore();
    writeStore(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const seedUsers = buildSeedUsers();
    const users =
      Array.isArray(parsed.users) && parsed.users.length > 0
        ? parsed.users
        : seedUsers;
    // Ensure demo accounts exist when upgrading from v2
    const existingEmails = new Set(users.map((u) => u.email.toLowerCase()));
    let migrated = !Array.isArray(parsed.users) || parsed.users.length === 0;
    for (const su of seedUsers) {
      if (!existingEmails.has(su.email.toLowerCase())) {
        users.push(su);
        migrated = true;
      }
    }

    const students = (
      parsed.students?.length ? parsed.students : buildSeedStudents()
    ).map((s, idx) => migrateLegacyStudent(s, idx));

    const data: StoreData = {
      users,
      uploads: parsed.uploads ?? [],
      students,
      engagementEvents: parsed.engagementEvents?.length
        ? parsed.engagementEvents
        : buildSeedEvents(),
      weeklyReports: parsed.weeklyReports ?? buildSeedReports(),
      artifacts: parsed.artifacts ?? [],
      chatSessions: parsed.chatSessions ?? {},
      pendingActions: parsed.pendingActions ?? [],
      auditLogs: parsed.auditLogs ?? [],
    };
    if (migrated) writeStore(data);
    return data;
  } catch {
    const seed = createInitialStore();
    writeStore(seed);
    return seed;
  }
}

export function writeStore(data: StoreData): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function updateStore<T>(mutator: (draft: StoreData) => T): T {
  const data = readStore();
  const result = mutator(data);
  writeStore(data);
  return result;
}

// ── Users & Auth Helpers ───────────────────────────────────────────────────

export function findUserByEmail(email: string): UserAccount | null {
  const normalized = email.trim().toLowerCase();
  return (
    readStore().users.find((u) => u.email.toLowerCase() === normalized) ?? null
  );
}

export function findUserById(id: string): UserAccount | null {
  return readStore().users.find((u) => u.id === id) ?? null;
}

export function createUserAccount(input: {
  email: string;
  password: string;
  name: string;
  role: Role;
  accessibilityNeeds?: AccessibilityNeed[];
  preferredTheme?: string;
  preferredLang?: Language;
  preferredFontPx?: number;
}): UserAccount {
  const normalizedEmail = input.email.trim().toLowerCase();
  return updateStore((store) => {
    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }
    const studentCount = store.users.filter((u) => u.role === "student").length;
    const code =
      input.role === "student"
        ? `ILM-${String(studentCount + 1).padStart(2, "0")}`
        : undefined;
    const user: UserAccount = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      name: input.name.trim(),
      role: input.role,
      studentCode: code,
      accessibilityNeeds: input.accessibilityNeeds ?? [],
      preferredTheme: input.preferredTheme ?? "parchment",
      preferredLang: input.preferredLang ?? "en",
      preferredFontPx: input.preferredFontPx ?? 17,
      createdAt: nowIso(),
    };
    store.users.push(user);
    return user;
  });
}

export function updateUserAccount(
  userId: string,
  patch: Partial<
    Pick<
      UserAccount,
      "name" | "accessibilityNeeds" | "preferredTheme" | "preferredLang" | "preferredFontPx"
    >
  >
): UserAccount | null {
  return updateStore((store) => {
    const idx = store.users.findIndex((u) => u.id === userId);
    if (idx < 0) return null;
    store.users[idx] = { ...store.users[idx], ...patch };
    const updated = store.users[idx];
    // Sync student profile needs/name if linked
    const stuIdx = store.students.findIndex((s) => s.userId === userId);
    if (stuIdx >= 0 && patch.accessibilityNeeds) {
      store.students[stuIdx].needs = patch.accessibilityNeeds;
      store.students[stuIdx].condition = formatNeedsLabel(patch.accessibilityNeeds);
    }
    if (stuIdx >= 0 && patch.name) {
      store.students[stuIdx].name = patch.name;
    }
    return updated;
  });
}

const NEED_LABEL_SHORT: Record<AccessibilityNeed, string> = {
  adhd: "ADHD",
  dyslexia: "Dyslexia",
  autism: "Autism",
  dyscalculia: "Dyscalculia",
  dysgraphia: "Dysgraphia",
  apd: "APD",
  blind_vi: "Blind / Low-Vision",
  deaf_dhh: "Deaf / DHH",
  nonspeaking_aac: "Non-Speaking (AAC)",
};

export function formatNeedsLabel(needs: AccessibilityNeed[]): string {
  if (!needs.length) return "General Inclusive";
  return needs.map((n) => NEED_LABEL_SHORT[n] ?? n).join(" · ");
}

function primaryConditionKey(needs: AccessibilityNeed[]): Condition {
  if (needs.includes("adhd")) return "adhd";
  if (needs.includes("dyslexia")) return "dyslexia";
  if (needs.includes("autism")) return "autism";
  return "general";
}

function pickRecommendedFormatForNeeds(needs: AccessibilityNeed[]): string {
  if (needs.includes("blind_vi")) return "screen_reader_pack";
  if (needs.includes("deaf_dhh")) return "deaf_visual_pack";
  if (needs.includes("nonspeaking_aac")) return "aac_board";
  if (needs.includes("dyscalculia")) return "cra_breakdown";
  if (needs.includes("dysgraphia")) return "dual_coded_flashcards";
  if (needs.includes("dyslexia")) return "dyslexia_slides";
  if (needs.includes("autism")) return "autism_slides";
  if (needs.includes("adhd")) return "adhd_slides";
  if (needs.includes("apd")) return "deaf_visual_pack";
  return "adhd_slides";
}

// ── Educator Enrollment & Manual Student Management ───────────────────────

export function enrollStudentForEducator(
  educatorId: string,
  identifier: { userId?: string; email?: string; studentCode?: string }
): StudentProfile {
  return updateStore((store) => {
    const user = store.users.find((u) => {
      if (u.role !== "student") return false;
      if (identifier.userId && u.id === identifier.userId) return true;
      if (identifier.email && u.email.toLowerCase() === identifier.email.trim().toLowerCase()) {
        return true;
      }
      if (
        identifier.studentCode &&
        u.studentCode &&
        u.studentCode.toLowerCase() === identifier.studentCode.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });

    if (!user) {
      throw new Error(
        "Student account not found. Check the email or student code (e.g. ILM-05)."
      );
    }

    const existing = store.students.find((s) => s.userId === user.id);
    if (existing) {
      if (!existing.educatorIds.includes(educatorId)) {
        existing.educatorIds.push(educatorId);
      }
      return existing;
    }

    const emojis = ["🌟", "🦋", "🌻", "🦉", "🌿", "🐬", "📚", "🎨"];
    const emoji = emojis[store.students.length % emojis.length];
    const recFmt = pickRecommendedFormatForNeeds(user.accessibilityNeeds);
    const learningStyle: StudentProfile["learningStyle"] = user.accessibilityNeeds.includes("blind_vi")
      ? "auditory"
      : user.accessibilityNeeds.includes("nonspeaking_aac")
        ? "aac"
        : user.accessibilityNeeds.includes("deaf_dhh")
          ? "visual"
          : user.accessibilityNeeds.includes("autism")
            ? "structured"
            : "visual";

    const profile: StudentProfile = {
      id: `stu-${crypto.randomUUID().slice(0, 8)}`,
      name: user.name,
      emoji,
      formLevel: "Form 4",
      condition: formatNeedsLabel(user.accessibilityNeeds),
      conditionKey: primaryConditionKey(user.accessibilityNeeds),
      needs: user.accessibilityNeeds,
      entryType: "enrolled_account",
      userId: user.id,
      studentCode: user.studentCode,
      educatorIds: [educatorId],
      notes: "Enrolled student account.",
      learningStyle,
      recommendedFormat: recFmt,
      streakDays: 2,
      weeklyProgress: 65,
      attentionSpanMinutes: 18,
      completionRatePct: 70,
      needsAttention: user.accessibilityNeeds.includes("blind_vi") || user.accessibilityNeeds.includes("deaf_dhh") || user.accessibilityNeeds.includes("nonspeaking_aac"),
      attentionReason:
        user.accessibilityNeeds.includes("blind_vi")
          ? "Requires screen-reader semantic packs and verbose audio descriptions."
          : user.accessibilityNeeds.includes("deaf_dhh")
            ? "Requires visual-first zero-audio packs with BIM gloss & enhanced captions."
            : user.accessibilityNeeds.includes("nonspeaking_aac")
              ? "Requires interactive Core+Fringe AAC communication board for participation."
              : "",
      recommendation: `Prioritize ${recFmt.replace(/_/g, " ")} adapted for ${formatNeedsLabel(user.accessibilityNeeds)}.`,
      trend: "stable",
      attentionTrend: [60, 62, 65, 68, 65],
      lastActive: nowIso(),
    };
    store.students.push(profile);
    return profile;
  });
}

export function addManualStudent(
  educatorId: string,
  input: {
    name: string;
    formLevel?: string;
    needs: AccessibilityNeed[];
    weeklyProgress?: number;
    completionRatePct?: number;
    attentionSpanMinutes?: number;
    trend?: "improving" | "stable" | "declining";
    notes?: string;
  }
): StudentProfile {
  return updateStore((store) => {
    const needs = input.needs.length > 0 ? input.needs : (["adhd"] as AccessibilityNeed[]);
    const progress = Math.max(0, Math.min(100, Math.round(input.weeklyProgress ?? 60)));
    const completion = Math.max(0, Math.min(100, Math.round(input.completionRatePct ?? progress)));
    const attention = Math.max(1, Math.min(120, Math.round(input.attentionSpanMinutes ?? 15)));
    const trend = input.trend ?? (progress < 60 ? "declining" : progress > 75 ? "improving" : "stable");
    const needsAttention = progress < 60 || completion < 60 || trend === "declining";
    const recFmt = pickRecommendedFormatForNeeds(needs);
    const emojis = ["🌱", "🦊", "🐼", "🌸", "⭐", "🐢"];

    const profile: StudentProfile = {
      id: `stu-man-${crypto.randomUUID().slice(0, 6)}`,
      name: input.name.trim(),
      emoji: emojis[store.students.length % emojis.length],
      formLevel: input.formLevel?.trim() || "Form 4",
      condition: formatNeedsLabel(needs),
      conditionKey: primaryConditionKey(needs),
      needs,
      entryType: "manual_entry",
      educatorIds: [educatorId],
      notes: input.notes?.trim() ?? "",
      learningStyle: needs.includes("blind_vi")
        ? "auditory"
        : needs.includes("nonspeaking_aac")
          ? "aac"
          : needs.includes("deaf_dhh")
            ? "visual"
            : "visual",
      recommendedFormat: recFmt,
      streakDays: 0,
      weeklyProgress: progress,
      attentionSpanMinutes: attention,
      completionRatePct: completion,
      needsAttention,
      attentionReason: needsAttention
        ? input.notes?.trim() || `Manual entry flagged (progress ${progress}%, completion ${completion}%).`
        : "",
      recommendation: `Recommended format: ${recFmt.replace(/_/g, " ")} for ${formatNeedsLabel(needs)}.`,
      trend,
      attentionTrend: [progress, progress, progress],
      lastActive: nowIso(),
    };
    store.students.push(profile);
    return profile;
  });
}

export function updateStudentProfile(
  studentId: string,
  patch: Partial<{
    name: string;
    formLevel: string;
    needs: AccessibilityNeed[];
    weeklyProgress: number;
    completionRatePct: number;
    attentionSpanMinutes: number;
    trend: "improving" | "stable" | "declining";
    notes: string;
  }>
): StudentProfile | null {
  return updateStore((store) => {
    const idx = store.students.findIndex((s) => s.id === studentId);
    if (idx < 0) return null;
    const curr = store.students[idx];
    const needs = patch.needs ?? curr.needs;
    const weeklyProgress =
      patch.weeklyProgress !== undefined
        ? Math.max(0, Math.min(100, Math.round(patch.weeklyProgress)))
        : curr.weeklyProgress;
    const completionRatePct =
      patch.completionRatePct !== undefined
        ? Math.max(0, Math.min(100, Math.round(patch.completionRatePct)))
        : curr.completionRatePct;
    const attentionSpanMinutes =
      patch.attentionSpanMinutes !== undefined
        ? Math.max(1, Math.min(120, Math.round(patch.attentionSpanMinutes)))
        : curr.attentionSpanMinutes;
    const trend = patch.trend ?? curr.trend;
    const needsAttention = weeklyProgress < 60 || completionRatePct < 60 || trend === "declining";
    const recFmt = pickRecommendedFormatForNeeds(needs);

    store.students[idx] = {
      ...curr,
      name: patch.name?.trim() || curr.name,
      formLevel: patch.formLevel?.trim() || curr.formLevel,
      needs,
      condition: formatNeedsLabel(needs),
      conditionKey: primaryConditionKey(needs),
      recommendedFormat: recFmt,
      weeklyProgress,
      completionRatePct,
      attentionSpanMinutes,
      trend,
      needsAttention,
      attentionReason: needsAttention
        ? patch.notes?.trim() || curr.attentionReason || `Flagged: progress ${weeklyProgress}%, completion ${completionRatePct}%.`
        : "",
      notes: patch.notes !== undefined ? patch.notes.trim() : curr.notes,
      attentionTrend: [...curr.attentionTrend.slice(-6), weeklyProgress],
      lastActive: nowIso(),
    };
    return store.students[idx];
  });
}

export function deleteStudentProfile(studentId: string): boolean {
  return updateStore((store) => {
    const prevLen = store.students.length;
    store.students = store.students.filter((s) => s.id !== studentId);
    return store.students.length < prevLen;
  });
}

// ── Artifacts, Uploads, Chat, Actions, Audit ──────────────────────────────

export function saveArtifactFile(options: {
  kind: ArtifactRecord["kind"];
  title: string;
  filename: string;
  contentType: string;
  bytes: Buffer;
}): ArtifactRecord {
  ensureDirs();
  const id = `art-${crypto.randomUUID().slice(0, 8)}`;
  const safeExt = path.extname(options.filename) || ".bin";
  const diskFilename = `${id}${safeExt}`;
  const filePath = path.join(ARTIFACTS_DIR, diskFilename);
  fs.writeFileSync(filePath, options.bytes);

  const record: ArtifactRecord = {
    id,
    filename: options.filename,
    contentType: options.contentType,
    kind: options.kind,
    title: options.title,
    filePath,
    createdAt: nowIso(),
  };

  updateStore((store) => {
    store.artifacts.unshift(record);
    if (store.artifacts.length > 100) {
      store.artifacts = store.artifacts.slice(0, 100);
    }
  });
  return record;
}

export function getArtifactWithBytes(
  artifactId: string
): { record: ArtifactRecord; bytes: Buffer } | null {
  const store = readStore();
  const record = store.artifacts.find((a) => a.id === artifactId);
  if (!record || !fs.existsSync(record.filePath)) return null;
  return { record, bytes: fs.readFileSync(record.filePath) };
}

export function addUpload(upload: UploadRecord): UploadRecord {
  updateStore((store) => {
    const existingIdx = store.uploads.findIndex(
      (u) => u.isSample && upload.isSample
    );
    if (existingIdx >= 0) {
      store.uploads[existingIdx] = upload;
    } else {
      store.uploads.unshift(upload);
    }
  });
  return upload;
}

export function getUploadById(fileId?: string | null): UploadRecord | null {
  const store = readStore();
  if (!fileId) return null;
  return store.uploads.find((u) => u.id === fileId) ?? null;
}

export function getLatestUpload(): UploadRecord | null {
  const store = readStore();
  return store.uploads[0] ?? null;
}

export function appendChatMessages(
  sessionId: string,
  messages: ChatTurnMessage[]
): void {
  if (!sessionId) return;
  updateStore((store) => {
    const current = store.chatSessions[sessionId] ?? [];
    store.chatSessions[sessionId] = [...current, ...messages].slice(-40);
  });
}

export function getChatHistory(sessionId: string): ChatTurnMessage[] {
  const store = readStore();
  return store.chatSessions[sessionId] ?? [];
}

export function createPendingAction(
  action: Omit<PendingAction, "id" | "status" | "createdAt">
): PendingAction {
  const created: PendingAction = {
    ...action,
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    status: "pending",
    createdAt: nowIso(),
  };
  updateStore((store) => {
    store.pendingActions.unshift(created);
    if (store.pendingActions.length > 100) {
      store.pendingActions = store.pendingActions.slice(0, 100);
    }
  });
  return created;
}

export function getPendingActionById(id: string): PendingAction | null {
  const store = readStore();
  return store.pendingActions.find((a) => a.id === id) ?? null;
}

export function updatePendingAction(
  id: string,
  patch: Partial<PendingAction>
): PendingAction | null {
  return updateStore((store) => {
    const idx = store.pendingActions.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    store.pendingActions[idx] = {
      ...store.pendingActions[idx],
      ...patch,
    };
    return store.pendingActions[idx];
  });
}

export function saveWeeklyReport(report: WeeklyReport): WeeklyReport {
  updateStore((store) => {
    store.weeklyReports.unshift(report);
  });
  return report;
}

export function logAudit(
  entry: Omit<AuditLogEntry, "id" | "timestamp">
): AuditLogEntry {
  const created: AuditLogEntry = {
    ...entry,
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: nowIso(),
  };
  updateStore((store) => {
    store.auditLogs.unshift(created);
    if (store.auditLogs.length > 200) {
      store.auditLogs = store.auditLogs.slice(0, 200);
    }
  });
  return created;
}
