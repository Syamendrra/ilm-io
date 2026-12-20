export type Language = "en" | "ms" | "zh" | "ta" | "rojak";

export type Role = "educator" | "student";

export type Condition = "adhd" | "dyslexia" | "autism" | "general";

export type AccessibilityNeed =
  | "adhd"
  | "dyslexia"
  | "autism"
  | "dyscalculia"
  | "dysgraphia"
  | "apd"
  | "blind_vi"
  | "deaf_dhh"
  | "nonspeaking_aac";

export type MoodKey = "good" | "okay" | "tired" | "stressed";

export type KnowledgeSourceType =
  | "w3c_coga"
  | "kssm_oku"
  | "pedagogy"
  | "universal"
  | "uploaded";

export interface KnowledgeChunk {
  id: string;
  sourceId: string;
  sourceTitle: string;
  sourceType: KnowledgeSourceType;
  section: string;
  content: string;
  fileId?: string;
}

export interface RetrievedCitation {
  chunkId: string;
  sourceId: string;
  sourceTitle: string;
  sourceType: KnowledgeSourceType;
  section: string;
  score: number;
  excerpt: string;
}

export interface LearningPocket {
  id: number;
  concept: string;
  key_points: string[];
  examples: string[];
  complexity: number;
  pocket_type: "concept" | "fact" | "process" | "example";
}

export interface VocabularyItem {
  term: string;
  definition: string;
}

export interface PocketsData {
  topic: string;
  summary: string;
  learning_objectives: string[];
  vocabulary: VocabularyItem[];
  pockets: LearningPocket[];
}

export interface UploadRecord {
  id: string;
  filename: string;
  fileType: "pdf" | "docx" | "image" | "audio" | "text" | "sample";
  textContent: string;
  wordCount: number;
  pockets: PocketsData;
  chunks: KnowledgeChunk[];
  createdAt: string;
  isSample?: boolean;
}

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  studentCode?: string;
  accessibilityNeeds: AccessibilityNeed[];
  preferredTheme: string;
  preferredLang: Language;
  preferredFontPx: number;
  createdAt: string;
}

export type PublicUserAccount = Omit<UserAccount, "passwordHash">;

export interface StudentProfile {
  id: string;
  name: string;
  emoji: string;
  formLevel: string;
  condition: string;
  conditionKey: Condition;
  needs: AccessibilityNeed[];
  entryType: "enrolled_account" | "manual_entry";
  userId?: string;
  studentCode?: string;
  educatorIds: string[];
  notes?: string;
  learningStyle: "visual" | "auditory" | "structured" | "kinesthetic" | "tactile" | "aac";
  recommendedFormat: string;
  streakDays: number;
  weeklyProgress: number;
  attentionSpanMinutes: number;
  completionRatePct: number;
  needsAttention: boolean;
  attentionReason: string;
  recommendation: string;
  trend: "improving" | "stable" | "declining";
  attentionTrend: number[];
  lastActive: string;
}

export interface EngagementEvent {
  id: string;
  studentId: string;
  topic: string;
  eventType: "slide_view" | "quiz_answer" | "audio_listen" | "worksheet_done" | "chat_ask";
  durationMinutes: number;
  scorePct?: number;
  difficulty: number;
  weekLabel: string;
  createdAt: string;
}

export interface WeeklyReport {
  id: string;
  weekLabel: string;
  generatedAt: string;
  summary: string;
  highlights: string[];
  focusStudents: string[];
  recommendations: string[];
  citationsUsed: string[];
  confirmedByUser: boolean;
  artifactId?: string;
  downloadUrl?: string;
}

export type ArtifactKind =
  | "adhd_slides"
  | "autism_slides"
  | "dyslexia_slides"
  | "worksheet"
  | "quiz"
  | "audio_lesson"
  | "screen_reader_pack"
  | "deaf_visual_pack"
  | "aac_board"
  | "cra_breakdown"
  | "dual_coded_flashcards"
  | "literacy_decoder"
  | "visual_schedule"
  | "weekly_report";

export interface ArtifactRecord {
  id: string;
  filename: string;
  contentType: string;
  kind: ArtifactKind;
  title: string;
  filePath: string;
  createdAt: string;
}

export type ToolName =
  | "search_knowledge_base"
  | "inspect_uploaded_material"
  | "analyze_student_roster"
  | "generate_accessible_artifact"
  | "generate_audio_lesson"
  | "publish_weekly_educator_report";

export type ConsequentialToolName =
  | "generate_accessible_artifact"
  | "generate_audio_lesson"
  | "publish_weekly_educator_report";

export interface ToolTrace {
  toolName: ToolName;
  status: "executed" | "awaiting_confirmation" | "error" | "missing_prerequisite";
  summary: string;
  durationMs?: number;
}

export interface PendingAction {
  id: string;
  sessionId: string;
  role: Role;
  toolName: ConsequentialToolName;
  args: Record<string, unknown>;
  title: string;
  impactSummary: string;
  costNote: string;
  parametersPreview: { label: string; value: string }[];
  status: "pending" | "confirmed" | "cancelled" | "failed";
  createdAt: string;
  resolvedAt?: string;
  result?: {
    summary: string;
    artifactId?: string;
    downloadUrl?: string;
    artifactKind?: ArtifactRecord["kind"];
    previewData?: unknown;
    report?: WeeklyReport;
  };
  errorMessage?: string;
}

export interface ChatTurnMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  citations?: RetrievedCitation[];
  toolTraces?: ToolTrace[];
  pendingActionId?: string;
  clarificationOptions?: string[];
  suggestions?: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  role: Role;
  eventType:
    | "tool_read"
    | "confirmation_requested"
    | "action_confirmed"
    | "action_cancelled"
    | "action_failed"
    | "safety_refusal"
    | "upload_ingested"
    | "eval_run"
    | "auth_event"
    | "roster_update";
  toolName?: string;
  summary: string;
  status: "ok" | "pending" | "cancelled" | "warning" | "error";
  details?: Record<string, unknown>;
}

export interface StoreData {
  users: UserAccount[];
  uploads: UploadRecord[];
  students: StudentProfile[];
  engagementEvents: EngagementEvent[];
  weeklyReports: WeeklyReport[];
  artifacts: ArtifactRecord[];
  chatSessions: Record<string, ChatTurnMessage[]>;
  pendingActions: PendingAction[];
  auditLogs: AuditLogEntry[];
}
