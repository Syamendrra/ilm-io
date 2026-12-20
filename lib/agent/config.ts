import type { Language, Role, ToolName } from "@/lib/store/types";

export interface ToolMetadata {
  name: ToolName;
  label: string;
  description: string;
  kind: "safe" | "consequential";
  requiresConfirmation: boolean;
  icon: string;
}

export interface StarterPrompt {
  id: string;
  label: string;
  prompt: string;
  category: "rag" | "tool" | "workflow" | "clarify" | "safety";
}

export interface NamedAgent {
  id: string;
  name: string;
  title: string;
  roleType: "head" | "support" | "tier1" | "tier2" | "tier3" | "reporting";
  tierLabel: string;
  requiresConfirmation: boolean;
  toolOrFormat: string;
  tasks: string;
}

export const AGENT_ROSTER: NamedAgent[] = [
  // ── Head / Main Orchestrator ──
  {
    id: "ilm-maestro",
    name: "Ilm Maestro",
    title: "Head Orchestrator & Mentor",
    roleType: "head",
    tierLabel: "Main / Head Agent",
    requiresConfirmation: false,
    toolOrFormat: "Orchestrator (Educator / Student)",
    tasks:
      "Owns all conversations across 5 languages, plans multi-step tool workflows, asks clarifying questions before acting, enforces Responsible AI / KKM referral boundaries, and gates consequential actions behind user confirmation.",
  },
  // ── Support / Read-Only Agents (Auto-run) ──
  {
    id: "hikmah",
    name: "Hikmah",
    title: "Knowledge Librarian (RAG)",
    roleType: "support",
    tierLabel: "Support · Auto Read",
    requiresConfirmation: false,
    toolOrFormat: "search_knowledge_base",
    tasks:
      "Runs Hybrid Vector (gemini-embedding-2) + BM25 search across all 5 knowledge sources (KB-COGA, KB-KSSM-OKU, KB-PEDAGOGY, KB-UNIVERSAL, KB-UPLOADED) and returns scored inline citations.",
  },
  {
    id: "qari",
    name: "Qari",
    title: "Multimodal Reader & Ingestor",
    roleType: "support",
    tierLabel: "Support · Auto Read",
    requiresConfirmation: false,
    toolOrFormat: "inspect_uploaded_material",
    tasks:
      "Extracts text verbatim from PDF, DOCX, images, and audio via Gemini Multimodal, builds structured Concept Pockets (objectives & vocabulary), and indexes chunks into RAG Source #5.",
  },
  {
    id: "muraqib",
    name: "Muraqib",
    title: "Student Observer Analyst",
    roleType: "support",
    tierLabel: "Support · Auto Read",
    requiresConfirmation: false,
    toolOrFormat: "analyze_student_roster",
    tasks:
      "Analyzes enrolled student accounts and manually entered records to track progress, attention span, completion %, and trends, flagging priority learners needing support.",
  },
  {
    id: "compass",
    name: "Compass",
    title: "UDL Comorbidity Recommender",
    roleType: "support",
    tierLabel: "Support · Auto Read",
    requiresConfirmation: false,
    toolOrFormat: "recommendMethodsForNeeds",
    tasks:
      "Scores single or overlapping learner traits (e.g., ADHD + Dyslexia, Autism + Non-Speaking AAC) to rank the best Tier 1, 2, and 3 accessible methods with research citations.",
  },
  // ── Tier 1: Universal Core Generators (Confirmation-Gated) ──
  {
    id: "slide-sorter",
    name: "Slide Sorter",
    title: "Condition-Adapted Deck Builder",
    roleType: "tier1",
    tierLabel: "Tier 1 · Universal Core",
    requiresConfirmation: true,
    toolOrFormat: "adhd_slides / autism_slides / dyslexia_slides",
    tasks:
      "Builds downloadable .pptx slide decks tailored per condition (ADHD micro-chunks & timers, Autism identical literal layout, Dyslexia BDA spacing & key phrases).",
  },
  {
    id: "curious-critic",
    name: "Curious Critic",
    title: "Adaptive Assessment Designer",
    roleType: "tier1",
    tierLabel: "Tier 1 · Universal Core",
    requiresConfirmation: true,
    toolOrFormat: "worksheet / quiz",
    tasks:
      "Creates printable word-bank worksheets and low-stress easy-to-hard formative quizzes with gentle hints and encouraging explanations.",
  },
  {
    id: "storyteller",
    name: "Storyteller",
    title: "Audio Narrative Transcriber",
    roleType: "tier1",
    tierLabel: "Tier 1 · Universal Core",
    requiresConfirmation: true,
    toolOrFormat: "audio_lesson",
    tasks:
      "Rewrites concept pockets into warm, short-sentence spoken narratives with [PAUSE] cues and a downloadable Web Speech audio player.",
  },
  // ── Tier 2: Sensory & Communication Access (Confirmation-Gated) ──
  {
    id: "braille-echo",
    name: "Braille & Echo",
    title: "Blind / Low-Vision Specialist",
    roleType: "tier2",
    tierLabel: "Tier 2 · Sensory & AAC",
    requiresConfirmation: true,
    toolOrFormat: "screen_reader_pack",
    tasks:
      "Generates WCAG AAA linear HTML with ARIA landmarks, verbose visual Audio Descriptions, tactile analogies, and Braille-ready plain text.",
  },
  {
    id: "isyarat",
    name: "Isyarat",
    title: "Deaf / DHH Visual & BIM Specialist",
    roleType: "tier2",
    tierLabel: "Tier 2 · Sensory & AAC",
    requiresConfirmation: true,
    toolOrFormat: "deaf_visual_pack",
    tasks:
      "Builds zero-audio visual cards with reduced visual dispersion, enhanced [TONE]/[EMPHASIS] captions, BIM/ASL concept glosses, and Visual Phonics cues.",
  },
  {
    id: "suara",
    name: "Suara",
    title: "Non-Speaking AAC Specialist",
    roleType: "tier2",
    tierLabel: "Tier 2 · Sensory & AAC",
    requiresConfirmation: true,
    toolOrFormat: "aac_board",
    tasks:
      "Creates Fitzgerald-Key color-coded Core + Lesson Academic Fringe communication boards with speech output and direct send-to-Ilm-Maestro chat.",
  },
  // ── Tier 3: Specialized / Nicher Cognitive Agents (Confirmation-Gated) ──
  {
    id: "abacus",
    name: "Abacus",
    title: "Dyscalculia CRA Tutor",
    roleType: "tier3",
    tierLabel: "Tier 3 · Specialized",
    requiresConfirmation: true,
    toolOrFormat: "cra_breakdown",
    tasks:
      "Breaks numeric formulas and multi-step science processes into Concrete -> Representational -> Abstract stages using everyday Malaysian items.",
  },
  {
    id: "flash",
    name: "Flash",
    title: "Dual-Coded Recall Coach",
    roleType: "tier3",
    tierLabel: "Tier 3 · Specialized",
    requiresConfirmation: true,
    toolOrFormat: "dual_coded_flashcards",
    tasks:
      "Generates zero-writing interactive flip flashcards pairing verbal prompts, visual anchors, and Leitner confidence bins for Dysgraphia and working memory.",
  },
  {
    id: "phoniq",
    name: "Phoniq",
    title: "Structured Literacy Decoder",
    roleType: "tier3",
    tierLabel: "Tier 3 · Specialized",
    requiresConfirmation: true,
    toolOrFormat: "literacy_decoder",
    tasks:
      "Splits challenging syllabus vocabulary into syllables, phonetic guides, and morphological roots with tap-to-pronounce audio.",
  },
  {
    id: "tempo",
    name: "Tempo",
    title: "Visual Schedule Planner",
    roleType: "tier3",
    tierLabel: "Tier 3 · Specialized",
    requiresConfirmation: true,
    toolOrFormat: "visual_schedule",
    tasks:
      "Designs predictable, checkable step-by-step study routines with micro-timers and sensory breaks for Autism and Executive Function support.",
  },
  // ── Reporting Agent (Confirmation-Gated) ──
  {
    id: "scribe",
    name: "Scribe",
    title: "Weekly Educator Report Publisher",
    roleType: "reporting",
    tierLabel: "Reporting · Confirm Gate",
    requiresConfirmation: true,
    toolOrFormat: "publish_weekly_educator_report",
    tasks:
      "Synthesizes Muraqib's roster insights and Hikmah's cited recommendations into a persistent, downloadable Weekly Inclusive Educator Report.",
  },
];

export const AGENT_CONFIG = {
  id: "ilm-maestro-v2",
  name: "Ilm Maestro — Inclusive Learning Mentor",
  version: "2.0.0",
  tagline: "Hub-and-Spoke Agentic AI: 1 Head Orchestrator + 15 Specialist Agents",
  description:
    "Led by Ilm Maestro (Head Orchestrator), ilm.io v2 coordinates 15 named specialist agents across 5 Hybrid RAG sources, 3-tier inclusive formats (neurodivergent, Blind/VI, Deaf/DHH, Non-Speaking AAC), clarifying decisions, and server-enforced confirmation gates.",
  objective:
    "Understand educator and student objectives, retrieve grounded knowledge with citations, detect missing information via clarifying questions, analyze learner needs, and orchestrate confirmed accessible artifact generation and weekly reporting.",
  targetAudience: [
    "Educators, lecturers, tutors, and trainers teaching diverse inclusive classrooms across any subject, age group, or curriculum globally",
    "All learners — neurodivergent (ADHD, dyslexia, autism, dyscalculia, dysgraphia, APD), Blind/Low-Vision, Deaf/Hard-of-Hearing, Non-Speaking (AAC), and everyday students worldwide",
  ],
  supportedLanguages: [
    { code: "en" as Language, label: "English", native: "English" },
    { code: "ms" as Language, label: "Bahasa Melayu", native: "Bahasa Melayu" },
    { code: "zh" as Language, label: "Mandarin", native: "中文" },
    { code: "ta" as Language, label: "Tamil", native: "தமிழ்" },
    { code: "rojak" as Language, label: "Malaysian Rojak", native: "Rojak / Manglish" },
  ],
  roster: AGENT_ROSTER,
  tools: [
    {
      name: "search_knowledge_base",
      label: "Hikmah · Search Knowledge Base",
      description:
        "Hybrid RAG search across W3C COGA Guidelines, Malaysia KSSM/OKU Guide, Neurodivergent Pedagogy Playbook, Universal Sensory/AAC Guide, and uploaded course materials.",
      kind: "safe",
      requiresConfirmation: false,
      icon: "search",
    },
    {
      name: "inspect_uploaded_material",
      label: "Qari · Inspect Uploaded Notes",
      description:
        "Reads structured concept pockets, learning objectives, and vocabulary extracted from the active uploaded document.",
      kind: "safe",
      requiresConfirmation: false,
      icon: "file-text",
    },
    {
      name: "analyze_student_roster",
      label: "Muraqib · Analyze Student Roster",
      description:
        "Runs Student Observer analytics over enrolled and manual class roster records to flag learners needing support.",
      kind: "safe",
      requiresConfirmation: false,
      icon: "users",
    },
    {
      name: "generate_accessible_artifact",
      label: "Specialists · Generate Accessible Artifact",
      description:
        "Dispatches Slide Sorter, Curious Critic, Braille & Echo, Isyarat, Suara, Abacus, Flash, Phoniq, or Tempo behind the Confirmation Gate.",
      kind: "consequential",
      requiresConfirmation: true,
      icon: "presentation",
    },
    {
      name: "generate_audio_lesson",
      label: "Storyteller · Generate Audio Lesson",
      description:
        "Generates a paced narrative audio script with [PAUSE] cues and a downloadable speech-enabled audio player.",
      kind: "consequential",
      requiresConfirmation: true,
      icon: "headphones",
    },
    {
      name: "publish_weekly_educator_report",
      label: "Scribe · Publish Weekly Report",
      description:
        "Compiles engagement insights and cited pedagogy recommendations, saves persistently, and publishes a downloadable weekly educator report.",
      kind: "consequential",
      requiresConfirmation: true,
      icon: "clipboard-check",
    },
  ] as ToolMetadata[],
};

export const EDUCATOR_STARTER_PROMPTS: Record<Language, StarterPrompt[]> = {
  en: [
    {
      id: "ed-1",
      label: "W3C COGA & KPM PPI rules",
      prompt:
        "What do W3C COGA and Malaysia's KPM PPI guidelines recommend for teaching autistic and dyslexic Form 4 learners?",
      category: "rag",
    },
    {
      id: "ed-2",
      label: "Check who needs attention",
      prompt:
        "Analyze my class roster right now and tell me which students need attention and which format fits each learner.",
      category: "tool",
    },
    {
      id: "ed-3",
      label: "Create accessible slides",
      prompt: "Create accessible slides for my class.",
      category: "clarify",
    },
    {
      id: "ed-4",
      label: "Publish weekly report",
      prompt:
        "Analyze which students need help and draft then publish this week's inclusive educator report.",
      category: "workflow",
    },
    {
      id: "ed-5",
      label: "Blind, Deaf & AAC support",
      prompt:
        "What evidence-based strategies support blind, deaf (BIM/captions), and non-speaking AAC learners in inclusive classrooms?",
      category: "rag",
    },
    {
      id: "ed-6",
      label: "Generate audio lesson",
      prompt:
        "Generate a paced audio lesson from my uploaded material for my dyslexic learner.",
      category: "workflow",
    },
  ],
  ms: [
    {
      id: "ed-1",
      label: "Panduan W3C COGA & PPI",
      prompt:
        "Apakah saranan W3C COGA dan panduan PPI KPM untuk mengajar murid autisme dan disleksia Tingkatan 4?",
      category: "rag",
    },
    {
      id: "ed-2",
      label: "Semak murid perlu perhatian",
      prompt:
        "Analisis senarai murid kelas saya dan beritahu siapa perlukan perhatian serta format yang sesuai.",
      category: "tool",
    },
    {
      id: "ed-3",
      label: "Cipta slaid mudah akses",
      prompt: "Cipta slaid mudah akses untuk kelas saya.",
      category: "clarify",
    },
    {
      id: "ed-4",
      label: "Terbit laporan mingguan",
      prompt:
        "Analisis murid yang perlukan bantuan, draf dan terbitkan laporan pendidik mingguan minggu ini.",
      category: "workflow",
    },
    {
      id: "ed-5",
      label: "Sokongan Buta, Pekak & AAC",
      prompt:
        "Apakah strategi berasaskan kajian untuk murid buta, pekak (BIM/kapsyen), dan murid komunikasi AAC?",
      category: "rag",
    },
    {
      id: "ed-6",
      label: "Jana pelajaran audio",
      prompt:
        "Jana pelajaran audio berjeda daripada nota saya untuk murid disleksia.",
      category: "workflow",
    },
  ],
  zh: [
    {
      id: "ed-1",
      label: "W3C COGA 与 KPM PPI",
      prompt: "W3C COGA 和马来西亚 KPM PPI 指南对自闭症与阅读障碍学生有哪些教学建议？",
      category: "rag",
    },
    {
      id: "ed-2",
      label: "检查需关注学生",
      prompt: "请分析我的班级名单，指出哪些学生需要关注以及各自推荐的学习格式。",
      category: "tool",
    },
    {
      id: "ed-3",
      label: "创建无障碍幻灯片",
      prompt: "请为我的班级创建无障碍幻灯片。",
      category: "clarify",
    },
    {
      id: "ed-4",
      label: "发布每周报告",
      prompt: "分析需要帮助的学生，并起草及发布本周全纳教师报告。",
      category: "workflow",
    },
    {
      id: "ed-5",
      label: "视障、听障与 AAC 策略",
      prompt: "有哪些循证教学策略支持视障、听障（手语/字幕）及无口语 AAC 学生？",
      category: "rag",
    },
    {
      id: "ed-6",
      label: "生成音频课程",
      prompt: "请根据我上传的笔记为阅读障碍学生生成节奏舒缓的音频课程。",
      category: "workflow",
    },
  ],
  ta: [
    {
      id: "ed-1",
      label: "W3C COGA & KPM PPI",
      prompt: "ஆட்டிசம் மற்றும் டிஸ்லெக்சியா மாணவர்களுக்கு W3C COGA & KPM PPI வழிகாட்டல்கள் என்ன பரிந்துரைக்கின்றன?",
      category: "rag",
    },
    {
      id: "ed-2",
      label: "கவனம் தேவைப்படும் மாணவர்கள்",
      prompt: "என் வகுப்புப் பட்டியலை ஆய்வு செய்து யாருக்குக் கவனம் தேவை எனக் கூறு.",
      category: "tool",
    },
    {
      id: "ed-3",
      label: "அணுகல் ஸ்லைடுகள் உருவாக்கு",
      prompt: "என் வகுப்பிற்கு அணுகக்கூடிய ஸ்லைடுகளை உருவாக்கவும்.",
      category: "clarify",
    },
    {
      id: "ed-4",
      label: "வாராந்திர அறிக்கை வெளியிடு",
      prompt: "மாணவர்களை ஆய்வு செய்து இந்த வார ஆசிரியர் அறிக்கையைத் தயாரித்து வெளியிடு.",
      category: "workflow",
    },
    {
      id: "ed-5",
      label: "பார்வை, கேட்டல் & AAC",
      prompt: "பார்வையற்ற, காது கேளாத மற்றும் AAC மாணவர்களுக்கான கற்றல் உத்திகள் யாவை?",
      category: "rag",
    },
    {
      id: "ed-6",
      label: "ஆடியோ பாடம் உருவாக்கு",
      prompt: "என் குறிப்பிலிருந்து டிஸ்லெக்சியா மாணவருக்கு ஆடியோ பாடம் உருவாக்கு.",
      category: "workflow",
    },
  ],
  rojak: [
    {
      id: "ed-1",
      label: "COGA & inclusion tips lah",
      prompt: "Apa W3C COGA and inclusive education guides recommend for autistic & dyslexic learners?",
      category: "rag",
    },
    {
      id: "ed-2",
      label: "Check who needs help",
      prompt: "Check my class roster lah, tell me which students need extra support and what format suits them best.",
      category: "tool",
    },
    {
      id: "ed-3",
      label: "Buat accessible slides",
      prompt: "Can help me buat accessible slides for my class?",
      category: "clarify",
    },
    {
      id: "ed-4",
      label: "Publish weekly report",
      prompt: "Check who needs support first, then draft and publish this week's educator report lah.",
      category: "workflow",
    },
    {
      id: "ed-5",
      label: "Blind, Deaf & AAC tips",
      prompt: "How to best teach Blind/VI, Deaf/DHH (BIM/captions), and non-speaking AAC learners ah?",
      category: "rag",
    },
    {
      id: "ed-6",
      label: "Buat audio lesson",
      prompt: "Generate a chill paced audio lesson from my uploaded notes for dyslexic learners lah.",
      category: "workflow",
    },
  ],
};

export const STUDENT_STARTER_PROMPTS: Record<Language, StarterPrompt[]> = {
  en: [
    {
      id: "st-1",
      label: "Plan a calm 20-min study",
      prompt: "Help me plan a calm 20-minute study session for tonight.",
      category: "clarify",
    },
    {
      id: "st-2",
      label: "Explain my notes simply",
      prompt: "Explain a key concept from my uploaded notes in simple steps.",
      category: "tool",
    },
    {
      id: "st-3",
      label: "Gentle 3-question quiz",
      prompt: "Quiz me with 3 gentle low-stress questions from my notes.",
      category: "workflow",
    },
    {
      id: "st-4",
      label: "Make Easy-Read slides / audio",
      prompt:
        "Can you create dyslexia-friendly slides or an audio lesson from my notes?",
      category: "workflow",
    },
    {
      id: "st-5",
      label: "ADHD focus tips (W3C COGA)",
      prompt:
        "Give me ADHD-friendly focus tips backed by the accessibility knowledge sources.",
      category: "rag",
    },
    {
      id: "st-6",
      label: "Malaysian everyday analogy",
      prompt:
        "Explain photosynthesis stage 1 using a simple Malaysian everyday analogy.",
      category: "rag",
    },
  ],
  ms: [
    {
      id: "st-1",
      label: "Rancang belajar 20 minit",
      prompt: "Tolong rancang sesi belajar tenang 20 minit untuk malam ini.",
      category: "clarify",
    },
    {
      id: "st-2",
      label: "Terangkan nota dengan mudah",
      prompt: "Terangkan konsep utama dari nota saya dalam langkah mudah.",
      category: "tool",
    },
    {
      id: "st-3",
      label: "Kuiz santai 3 soalan",
      prompt: "Beri saya kuiz santai 3 soalan daripada nota yang dimuat naik.",
      category: "workflow",
    },
    {
      id: "st-4",
      label: "Cipta slaid / audio mudah",
      prompt: "Boleh buatkan slaid mesra disleksia atau pelajaran audio dari nota saya?",
      category: "workflow",
    },
    {
      id: "st-5",
      label: "Tip fokus ADHD (COGA)",
      prompt: "Berikan tip fokus mesra ADHD berdasarkan panduan kebolehcapaian.",
      category: "rag",
    },
    {
      id: "st-6",
      label: "Analogi harian Malaysia",
      prompt: "Terangkan fotosintesis peringkat 1 guna analogi harian di Malaysia.",
      category: "rag",
    },
  ],
  zh: [
    {
      id: "st-1",
      label: "规划 20 分钟学习",
      prompt: "帮我规划今晚一个轻松的 20 分钟学习计划。",
      category: "clarify",
    },
    {
      id: "st-2",
      label: "简单讲解我的笔记",
      prompt: "用简单步骤讲解我上传笔记中的一个核心概念。",
      category: "tool",
    },
    {
      id: "st-3",
      label: "轻松 3 题小测验",
      prompt: "根据我的笔记给我出 3 道低压力小测验题。",
      category: "workflow",
    },
    {
      id: "st-4",
      label: "生成易读幻灯片/音频",
      prompt: "可以帮我从笔记生成阅读障碍友好幻灯片或音频课程吗？",
      category: "workflow",
    },
    {
      id: "st-5",
      label: "ADHD 专注技巧",
      prompt: "根据知识库指南给我一些适合 ADHD 的专注学习技巧。",
      category: "rag",
    },
    {
      id: "st-6",
      label: "生活化比喻讲解",
      prompt: "用马来西亚日常生活中容易理解的比喻解释光合作用第一阶段。",
      category: "rag",
    },
  ],
  ta: [
    {
      id: "st-1",
      label: "20 நிமிட படிப்பு திட்டம்",
      prompt: "இன்று இரவு அமைதியாக 20 நிமிடம் படிக்கத் திட்டம் போட்டுக் கொடு.",
      category: "clarify",
    },
    {
      id: "st-2",
      label: "குறிப்பை எளிதாக விளக்கு",
      prompt: "என் குறிப்பிலிருந்து ஒரு முக்கிய கருத்தை எளிய படிகளில் விளக்கு.",
      category: "tool",
    },
    {
      id: "st-3",
      label: "எளிய 3 கேள்வி வினாடி வினா",
      prompt: "என் குறிப்பிலிருந்து 3 எளிய கேள்விகள் கேளு.",
      category: "workflow",
    },
    {
      id: "st-4",
      label: "எளிய ஸ்லைடு / ஆடியோ",
      prompt: "டிஸ்லெக்சியா நட்பு ஸ்லைடுகள் அல்லது ஆடியோ பாடம் உருவாக்க முடியுமா?",
      category: "workflow",
    },
    {
      id: "st-5",
      label: "ADHD கவனக் குறிப்புகள்",
      prompt: "அணுகல் வழிகாட்டல்களின் அடிப்படையில் ADHD கவனக் குறிப்புகள் கொடு.",
      category: "rag",
    },
    {
      id: "st-6",
      label: "எளிய உதாரணம்",
      prompt: "மலேசிய அன்றாட வாழ்க்கை உதாரணத்துடன் ஒளிச்சேர்க்கை நிலை 1ஐ விளக்கு.",
      category: "rag",
    },
  ],
  rojak: [
    {
      id: "st-1",
      label: "Plan 20-min chill study",
      prompt: "Eh help me plan a santai 20-minute study session tonight lah, don't stress me out.",
      category: "clarify",
    },
    {
      id: "st-2",
      label: "Explain notes simple-simple",
      prompt: "Explain one key concept from my uploaded notes in super simple steps lah, senang faham punya.",
      category: "tool",
    },
    {
      id: "st-3",
      label: "Chill 3-question quiz",
      prompt: "Quiz me with 3 easy, no-stress questions from my notes boleh?",
      category: "workflow",
    },
    {
      id: "st-4",
      label: "Buat slides / audio",
      prompt: "Boleh buat dyslexia-friendly slides or an audio lesson from my notes?",
      category: "workflow",
    },
    {
      id: "st-5",
      label: "ADHD focus tips lah",
      prompt: "Give me practical ADHD focus tips based on the accessibility guide lah.",
      category: "rag",
    },
    {
      id: "st-6",
      label: "Malaysian analogy",
      prompt: "Explain photosynthesis stage 1 macam everyday Malaysian life analogy — senang sikit nak ingat!",
      category: "rag",
    },
  ],
};

export function getStarterPrompts(role: Role, lang: Language): StarterPrompt[] {
  return role === "educator"
    ? (EDUCATOR_STARTER_PROMPTS[lang] ?? EDUCATOR_STARTER_PROMPTS.en)
    : (STUDENT_STARTER_PROMPTS[lang] ?? STUDENT_STARTER_PROMPTS.en);
}
