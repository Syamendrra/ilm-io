import type { Language } from "@/lib/store/types";

export interface UiStrings {
  nav: {
    subtitle: string;
    home: string;
    educator: string;
    student: string;
    inspector: string;
    signIn: string;
    profile: string;
    tutorial: string;
  };
  home: {
    badge: string;
    heroLine1: string;
    heroHighlight: string;
    heroLine2: string;
    heroDesc: string;
    ctaEducator: string;
    ctaStudent: string;
    ctaInspector: string;
    ctaTutorial: string;
    cardSubtitle: string;
    statRag: string;
    statRagVal: string;
    statPrompts: string;
    statPromptsVal: string;
    statTools: string;
    statToolsVal: string;
    statGate: string;
    statGateVal: string;
    backgroundEyebrow: string;
    backgroundTitle: string;
    backgroundLead: string;
    backgroundPoints: { title: string; desc: string }[];
    goalEyebrow: string;
    goalTitle: string;
    goalText: string;
    goalHighlights: { label: string; desc: string }[];
    howEyebrow: string;
    howTitle: string;
    howSteps: { step: string; agent: string; title: string; desc: string }[];
    meetSquadBtn: string;
    pillars: { title: string; desc: string }[];
    educatorCardBadge: string;
    educatorCardTitle: string;
    educatorCardDesc: string;
    studentCardBadge: string;
    studentCardTitle: string;
    studentCardDesc: string;
    footer: string;
  };
  dock: {
    tab: string;
    title: string;
    subtitle: string;
    fontFamily: string;
    standard: string;
    dyslexic: string;
    fontSize: string;
    lineSpacing: string;
    wideSpacing: string;
    bionic: string;
    autoRead: string;
    reduceMotion: string;
    highContrast: string;
    lightThemes: string;
    darkThemes: string;
    focusAudio: string;
    play: string;
    pause: string;
    reset: string;
    on: string;
    off: string;
  };
  chat: {
    educatorTitle: string;
    studentTitle: string;
    subtitle: string;
    suggestedPrompts: string;
    notesLoaded: string;
    thinking: string;
    placeholderEducator: string;
    placeholderStudent: string;
    confirmRequired: string;
    confirmedDone: string;
    cancelled: string;
    failed: string;
    confirmBtn: string;
    cancelBtn: string;
    downloadBtn: string;
    welcomeEducatorNoFile: string;
    welcomeEducatorFile: string;
    welcomeStudentNoFile: string;
    welcomeStudentFile: string;
  };
  educator: {
    eyebrow: string;
    title: string;
    subtitle: string;
    loadSample: string;
    draftReport: string;
    uploadTitle: string;
    dropHint: string;
    dropSub: string;
    pipelineTitle: string;
    pipelineSub: string;
    rosterTitle: string;
    reportsTitle: string;
    generatedTitle: string;
    needAttention: string;
  };
  student: {
    eyebrow: string;
    title: string;
    moodLabel: string;
    moods: Record<"good" | "okay" | "tired" | "stressed", string>;
    focusMode: string;
    exitFocus: string;
    loadSample: string;
    notesTitle: string;
    dropHint: string;
    dropSub: string;
    pocketsTitle: string;
    readAloud: string;
    stopRead: string;
    pipelineTitle: string;
    pipelineSub: string;
    readyPacks: string;
  };
  auth: {
    loginTab: string;
    signupTab: string;
    profileTitle: string;
    demoHeading: string;
    email: string;
    password: string;
    fullName: string;
    role: string;
    roleEducator: string;
    roleStudent: string;
    needsLabel: string;
    loginBtn: string;
    signupBtn: string;
    saveProfile: string;
    signOut: string;
    studentCode: string;
  };
  roster: {
    enrollTab: string;
    manualTab: string;
    enrollHeading: string;
    enrollByCode: string;
    enrollBtn: string;
    manualHeading: string;
    addBtn: string;
    editBtn: string;
    removeBtn: string;
    saveBtn: string;
    nameLabel: string;
    formLabel: string;
    progressLabel: string;
    completionLabel: string;
    attentionLabel: string;
    trendLabel: string;
    notesLabel: string;
    enrolledBadge: string;
    manualBadge: string;
  };
  langBar: {
    tempPrefix: string;
    tempSub: string;
    backTo: string;
    setDefault: string;
    translating: string;
    original: string;
    preview: string;
    openFullPage: string;
    download: string;
    dismiss: string;
    readAloud: string;
    peekLabel: string;
  };
  pipeline: {
    tier1: string;
    tier2: string;
    tier3: string;
    recommended: string;
    match: string;
    bestFit: string;
    studioTab: string;
    chatTab: string;
    studyTab: string;
    chatIlmTab: string;
    hoverHint: string;
    howHelps: string;
    bestFor: string;
    evidence: string;
  };
}

const EN: UiStrings = {
  nav: {
    subtitle: "Universal Inclusive AI",
    home: "Home",
    educator: "Educator",
    student: "Student",
    inspector: "Agent Inspector",
    signIn: "Sign In",
    profile: "Profile",
    tutorial: "Guide",
  },
  home: {
    badge: "Gemini Hybrid RAG · 3-Tier Universal Inclusion · For Everyone",
    heroLine1: "Learning that adapts to how ",
    heroHighlight: "every brain & body",
    heroLine2: " learns.",
    heroDesc:
      "ilm.io v2 is an open, curriculum-agnostic Agentic AI platform built so anyone — from K-12 and university students to vocational and lifelong learners — can turn any study material into 13 evidence-based accessible formats covering neurodivergent, sensory, and communication needs.",
    ctaEducator: "Open Educator Studio",
    ctaStudent: "Open Student Studio",
    ctaInspector: "Inspect Agent & Tests",
    ctaTutorial: "Beginner Tutorial",
    cardSubtitle: "Ilm Maestro + 15 Specialists · Zero-Setup",
    statRag: "Knowledge Sources (RAG)",
    statRagVal: "5 Indexed Sources",
    statPrompts: "Starter Prompts",
    statPromptsVal: "6 Educator · 6 Student",
    statTools: "Inclusive Pipeline",
    statToolsVal: "13 Accessible Formats",
    statGate: "Responsible AI Gate",
    statGateVal: "Server-Enforced Confirm",
    backgroundEyebrow: "Background · Why ilm.io Exists",
    backgroundTitle: "One-size-fits-all notes leave millions of capable learners behind.",
    backgroundLead:
      "Most classrooms, lecture halls, and online courses still deliver knowledge through dense text walls and rapid speech. The barrier is rarely intelligence — it is format mismatch.",
    backgroundPoints: [
      {
        title: "The Conventional Delivery Barrier",
        desc: "Students with ADHD, dyslexia, autism, dyscalculia, dysgraphia, or auditory processing differences lose working memory decoding rigid PDFs and timed written exams instead of mastering concepts.",
      },
      {
        title: "Sensory & Communication Inclusion",
        desc: "Blind/low-vision learners need semantic structure and audio descriptions; Deaf/hard-of-hearing learners need zero-audio visual packs with captions and sign-language glossing; non-speaking learners need active AAC boards — not silence.",
      },
      {
        title: "Why Generic Chatbots Fall Short",
        desc: "Unconstrained chatbots hallucinate outside uploaded notes, dump walls of unchunked text, skip clarifying questions, and act without user consent. ilm.io replaces that with grounded RAG, specialist agents, and human confirmation gates.",
      },
    ],
    goalEyebrow: "Our Mission & Goal",
    goalTitle: "Make truly accessible, research-backed education available to everyone — not just one syllabus.",
    goalText:
      "We built ilm.io without locking it to any single curriculum or region. Upload a school chapter, university lecture, training manual, audio recording, or photo of handwritten notes — our multi-agent pipeline adapts it once so every learner can understand, participate, and succeed on their own terms.",
    goalHighlights: [
      {
        label: "Any Subject, Any Level",
        desc: "Works seamlessly for K-12, university, workplace training, and self-study — with national frameworks like Malaysia's PPI/KSSM included as optional reference policies.",
      },
      {
        label: "Comorbidity-Aware Adaptation",
        desc: "Real learners often combine needs (e.g., ADHD + dyslexia or autism + AAC). Compass scores overlapping traits across all 3 tiers instead of forcing a single rigid label.",
      },
      {
        label: "Transparent Responsible AI",
        desc: "Honest AI identity, inline citations to 5 knowledge sources, non-clinical referral boundaries, and mandatory user confirmation before generating or publishing.",
      },
    ],
    howEyebrow: "How It Works",
    howTitle: "A 4-Step Hub-and-Spoke Agentic Workflow",
    howSteps: [
      {
        step: "01",
        agent: "Qari",
        title: "Upload Any Material",
        desc: "Drop PDF, DOCX, image, audio, or TXT/MD notes (or try the sample biology notes). Qari extracts text verbatim and builds bite-sized Concept Pockets.",
      },
      {
        step: "02",
        agent: "Hikmah & Compass",
        title: "Ground & Recommend",
        desc: "Hikmah indexes your material alongside W3C COGA, BDA/UDL, sensory/AAC research, and inclusive policy guides; Compass matches learner traits to the best formats.",
      },
      {
        step: "03",
        agent: "Ilm Maestro",
        title: "Clarify & Plan",
        desc: "The head orchestrator checks missing details (file, condition, language), answers grounded questions with citations, and coordinates Muraqib for class analytics.",
      },
      {
        step: "04",
        agent: "15 Specialists",
        title: "Confirm & Generate",
        desc: "After you click Confirm & Execute, specialist agents build real .pptx decks, audio lessons, WCAG AAA Braille packs, BIM visual packs, AAC boards, or reports.",
      },
    ],
    meetSquadBtn: "View All 16 Named Agents",
    pillars: [
      {
        title: "5 Grounded RAG Sources",
        desc: "Hybrid vector + BM25 search across W3C COGA, inclusive policy guides, BDA/UDL, Universal Sensory/AAC research, and any uploaded notes.",
      },
      {
        title: "Clarifying Decisions",
        desc: "Checks missing file, learner need, or language before generating — asks concise follow-ups instead of guessing.",
      },
      {
        title: "Universal 3-Tier Pipeline",
        desc: "Tier 1 core formats, Tier 2 Blind/Deaf/AAC access, and Tier 3 specialized CRA, flashcards, decoder & visual schedules.",
      },
      {
        title: "Responsible AI Guardrails",
        desc: "Transparent AI identity, anti-hallucination citations, clinical referral boundary, and mandatory confirmation before actions.",
      },
    ],
    educatorCardBadge: "For Educators & Instructors",
    educatorCardTitle: "Educator Inclusive Studio",
    educatorCardDesc:
      "Enroll student accounts or manually log any learner, track progress analytics across any course, generate 13 accessible formats, and publish confirmed weekly reports.",
    studentCardBadge: "For Every Learner",
    studentCardTitle: "Student Adaptive Studio",
    studentCardDesc:
      "Pick your mood, font slider, line spacing & theme; use bionic reading, interactive AAC boards, flip flashcards, screen-reader packs, captions, and chat with Ilm.",
    footer:
      "ilm.io v2 — Universal Inclusive Agentic AI Platform · Built for any subject, curriculum, and learner · Educational support only (non-clinical).",
  },
  dock: {
    tab: "Controls",
    title: "Accessibility & Themes",
    subtitle: "W3C COGA sensory, font & color controls",
    fontFamily: "Reading Font",
    standard: "Standard",
    dyslexic: "Dyslexic",
    fontSize: "Font Size",
    lineSpacing: "Line Spacing",
    wideSpacing: "Wide Letter Spacing",
    bionic: "Bionic Reading",
    autoRead: "Auto-Read Replies",
    reduceMotion: "Reduce Motion",
    highContrast: "Force High Contrast",
    lightThemes: "Light Themes (4)",
    darkThemes: "Dark Themes (4)",
    focusAudio: "Calm Focus Audio",
    play: "Play",
    pause: "Pause",
    reset: "Reset",
    on: "On",
    off: "Off",
  },
  chat: {
    educatorTitle: "Ilm Educator Agent",
    studentTitle: "Ilm Study Buddy",
    subtitle: "Ilm Maestro · 5-Source RAG + 15 Specialists",
    suggestedPrompts: "Suggested Prompts",
    notesLoaded: "Notes ✓",
    thinking: "Thinking & checking tools...",
    placeholderEducator: "Ask Ilm Maestro, analyze class, or request formats...",
    placeholderStudent: "Ask Ilm anything about your studies...",
    confirmRequired: "Confirmation Required",
    confirmedDone: "Confirmed & Completed",
    cancelled: "Cancelled by User",
    failed: "Execution Failed",
    confirmBtn: "Confirm & Execute",
    cancelBtn: "Cancel",
    downloadBtn: "Download Artifact",
    welcomeEducatorNoFile:
      "Hi! I'm **Ilm Maestro**, your AI teaching assistant. Even before uploading notes, I can search 5 grounded knowledge guides (W3C COGA, inclusive policy, BDA/UDL, Universal Sensory/AAC), analyze your roster, or draft weekly reports.",
    welcomeEducatorFile:
      "Hi! I'm **Ilm Maestro**, your AI teaching assistant. Your document is indexed alongside 4 research guides. Ask a question, analyze your roster, or generate any of the 13 inclusive learning formats.",
    welcomeStudentNoFile:
      "Hi! I'm **Ilm Maestro**, your AI study buddy. Try any of the 6 starter prompts below to plan a calm study block, get focus tips, or explore how ilm.io adapts to your learning style.",
    welcomeStudentFile:
      "Hi! I'm **Ilm Maestro**, your AI study buddy. Your notes are ready! Ask me in plain steps, use the interactive AAC board to chat without typing, or request any brain-friendly format.",
  },
  educator: {
    eyebrow: "Educator Inclusive Studio · Any Subject or Level",
    title: "Transform once. Include every learner.",
    subtitle:
      "Manage enrolled accounts, log manual student progress, and run the 3-tier universal pipeline with confirmation gates.",
    loadSample: "Load Sample Study Notes",
    draftReport: "Draft & Publish Weekly Report",
    uploadTitle: "1. Course Material (Any Subject · Dynamic RAG)",
    dropHint: "Drop PDF, DOCX, image, audio, or TXT/MD lesson notes",
    dropSub: "Or click 'Load Sample Study Notes' above for an instant demo",
    pipelineTitle: "2. 3-Tier Universal Inclusive Pipeline (13 Formats)",
    pipelineSub: "Select learner needs for research-backed recommendations, or pick any format below (confirmation-gated).",
    rosterTitle: "3. Class Roster, Enrollment & Manual Progress Entry",
    reportsTitle: "4. Published Weekly Educator Reports",
    generatedTitle: "Confirmed Generated Artifacts & Interactive Previews",
    needAttention: "need attention",
  },
  student: {
    eyebrow: "Student Adaptive Studio · For Everyone",
    title: "Study your way — calm, accessible, zero stress.",
    moodLabel: "How are you feeling?",
    moods: { good: "Good", okay: "Okay", tired: "Tired", stressed: "Stressed" },
    focusMode: "Focus Mode",
    exitFocus: "Exit Focus Mode",
    loadSample: "Load Sample Study Notes",
    notesTitle: "Your Study Notes (Any Topic)",
    dropHint: "Drop your notes (PDF, DOCX, Photo, Audio, TXT)",
    dropSub: "No file yet? Load Sample Study Notes or start chatting with Ilm right away!",
    pocketsTitle: "Bite-Sized Concept Pockets",
    readAloud: "Read aloud",
    stopRead: "Stop reading aloud",
    pipelineTitle: "Universal Learning Formats (Pick Your Needs)",
    pipelineSub: "Select one or multiple learning traits to see the best research-backed formats for you.",
    readyPacks: "Your Ready Study Packs (Interactive & Downloadable)",
  },
  auth: {
    loginTab: "Log In",
    signupTab: "Create Account",
    profileTitle: "My Profile & Preferences",
    demoHeading: "1-Click Demo Accounts",
    email: "Email",
    password: "Password",
    fullName: "Full Name",
    role: "Account Role",
    roleEducator: "Educator / Instructor",
    roleStudent: "Student / Learner",
    needsLabel: "Learning & Accessibility Needs",
    loginBtn: "Log In",
    signupBtn: "Create Account",
    saveProfile: "Save Profile",
    signOut: "Sign Out",
    studentCode: "Student Code",
  },
  roster: {
    enrollTab: "Enroll Account",
    manualTab: "Add Manually",
    enrollHeading: "Enroll an Existing Student Account",
    enrollByCode: "Enter student email or code (e.g. ILM-05)",
    enrollBtn: "Enroll Student",
    manualHeading: "Manually Add Student for Progress Analysis",
    addBtn: "Add Student Record",
    editBtn: "Edit Progress",
    removeBtn: "Remove",
    saveBtn: "Save Changes",
    nameLabel: "Student Name",
    formLabel: "Grade / Level / Course",
    progressLabel: "Weekly Progress (%)",
    completionLabel: "Completion Rate (%)",
    attentionLabel: "Attention Span (min)",
    trendLabel: "Trend",
    notesLabel: "Educator Observation Notes",
    enrolledBadge: "Account",
    manualBadge: "Manual",
  },
  langBar: {
    tempPrefix: "Temporary view",
    tempSub: "AI replies, notes & previews translated live",
    backTo: "Back to",
    setDefault: "Set as default",
    translating: "Translating…",
    original: "Original",
    preview: "Preview",
    openFullPage: "Open Full Page",
    download: "Download",
    dismiss: "Dismiss",
    readAloud: "Read aloud",
    peekLabel: "Translate:",
  },
  pipeline: {
    tier1: "Tier 1 · Universal High-Impact Core",
    tier2: "Tier 2 · Sensory & Communication Access (Blind / Deaf / AAC)",
    tier3: "Tier 3 · Specialized / Nicher Evidence-Based Methods",
    recommended: "Recommended:",
    match: "★ Match",
    bestFit: "★ Best Fit",
    studioTab: "Studio Workspace",
    chatTab: "Ilm Maestro Chat",
    studyTab: "Study Studio",
    chatIlmTab: "Chat with Ilm",
    hoverHint: "Hover or tap any pill above to learn what it means in plain language.",
    howHelps: "How ilm.io helps:",
    bestFor: "Best for:",
    evidence: "Evidence:",
  },
};

const MS: UiStrings = {
  ...EN,
  nav: {
    subtitle: "AI Inklusif Sejagat",
    home: "Utama",
    educator: "Pendidik",
    student: "Murid",
    inspector: "Pemeriksa Ejen",
    signIn: "Log Masuk",
    profile: "Profil",
    tutorial: "Panduan",
  },
  home: {
    badge: "Gemini Hybrid RAG · Rangkuman Sejagat 3-Peringkat · Untuk Semua",
    heroLine1: "Pembelajaran yang sesuai dengan ",
    heroHighlight: "setiap otak & keupayaan",
    heroLine2: ".",
    heroDesc:
      "ilm.io v2 ialah platform AI Ejenik terbuka tanpa terikat kepada satu silibus — membolehkan sesiapa sahaja (sekolah, universiti, vokasional, pembelajaran kendiri) menukar sebarang nota kepada 13 format mudah akses berasaskan kajian.",
    ctaEducator: "Buka Studio Pendidik",
    ctaStudent: "Buka Studio Murid",
    ctaInspector: "Periksa Ejen & Ujian",
    ctaTutorial: "Tutorial Pemula",
    cardSubtitle: "Ilm Maestro + 15 Pakar · Sedia Guna",
    statRag: "Sumber Pengetahuan (RAG)",
    statRagVal: "5 Sumber Berindeks",
    statPrompts: "Soalan Permulaan",
    statPromptsVal: "6 Pendidik · 6 Murid",
    statTools: "Saluran Inklusif",
    statToolsVal: "13 Format Aksesibel",
    statGate: "Pengawal AI Bertanggungjawab",
    statGateVal: "Pengesahan Pelayan Wajib",
    backgroundEyebrow: "Latar Belakang · Mengapa ilm.io Wujud",
    backgroundTitle: "Nota satu format meminggirkan ramai pelajar yang berpotensi.",
    backgroundLead:
      "Kebanyakan bilik darjah dan kuliah masih bergantung pada teks padat dan syarahan pantas. Halangan sebenar selalunya bukan kebolehan — tetapi format penyampaian.",
    backgroundPoints: [
      {
        title: "Halangan Penyampaian Konvensional",
        desc: "Pelajar dengan ADHD, disleksia, autisme, diskalkulia, disgrafia, atau APD kehilangan tenaga kognitif hanya untuk membaca PDF padat berbanding memahami konsep.",
      },
      {
        title: "Akses Deria & Komunikasi",
        desc: "Pelajar buta/rabun perlukan struktur semantik & huraian audio; pelajar pekak perlukan bahan visual tanpa audio dengan kapsyen & glos isyarat; pelajar bukan pertuturan perlukan papan AAC aktif.",
      },
      {
        title: "Kelemahan Chatbot Biasa",
        desc: "Chatbot biasa mudah mereka fakta, memberi teks panjang, tidak bertanya soalan penjelasan, dan bertindak tanpa izin. ilm.io guna RAG berbukti dan pengesahan pengguna.",
      },
    ],
    goalEyebrow: "Misi & Matlamat Kami",
    goalTitle: "Jadikan pendidikan mudah akses berasaskan kajian untuk semua orang tanpa batas kurikulum.",
    goalText:
      "ilm.io tidak dihadkan kepada mana-mana silibus tunggal. Muat naik bab sekolah, nota universiti, manual latihan, rakaman audio, atau gambar nota — saluran pelbagai ejen kami menyesuaikannya untuk semua.",
    goalHighlights: [
      {
        label: "Apa Sahaja Subjek & Peringkat",
        desc: "Sesuai untuk sekolah, universiti, latihan kerjaya, dan belajar kendiri — dengan dasar PPI/KSSM sebagai salah satu rujukan pilihan.",
      },
      {
        label: "Sokongan Ciri Bertindih",
        desc: "Ejen Compass memadankan keperluan bertindih (cth. ADHD + disleksia atau autisme + AAC) merentasi 3 peringkat.",
      },
      {
        label: "AI Bertanggungjawab & Telus",
        desc: "Identiti AI jelas, petikan 5 sumber, sempadan rujukan bukan klinikal, dan pengesahan wajib sebelum tindakan.",
      },
    ],
    howEyebrow: "Cara Ia Berfungsi",
    howTitle: "Aliran Kerja Ejenik 4 Langkah",
    howSteps: [
      {
        step: "01",
        agent: "Qari",
        title: "Muat Naik Sebarang Bahan",
        desc: "Letak PDF, DOCX, gambar, audio, atau nota TXT/MD. Qari mengekstrak teks dan membina Poket Konsep ringkas.",
      },
      {
        step: "02",
        agent: "Hikmah & Compass",
        title: "Indeks & Cadang",
        desc: "Hikmah mengindeks nota bersama W3C COGA, BDA/UDL, panduan deria/AAC; Compass mengesyorkan format terbaik.",
      },
      {
        step: "03",
        agent: "Ilm Maestro",
        title: "Jelaskan & Rancang",
        desc: "Ejen ketua menyemak maklumat yang kurang, menjawab dengan petikan sumber, dan menyelaras Muraqib untuk analisis kelas.",
      },
      {
        step: "04",
        agent: "15 Pakar",
        title: "Sahkan & Jana",
        desc: "Selepas anda klik Sahkan & Laksana, ejen pakar membina slaid .pptx, audio, pek Braille, kapsyen BIM, papan AAC, atau laporan.",
      },
    ],
    meetSquadBtn: "Lihat Semua 16 Ejen Bernama",
    pillars: [
      {
        title: "5 Sumber RAG Berbukti",
        desc: "Carian hibrid vektor + BM25 merentasi W3C COGA, dasar inklusif, BDA/UDL, panduan Deria/AAC, dan nota dimuat naik.",
      },
      {
        title: "Soalan Penjelasan Pintar",
        desc: "Menyemak fail, keperluan pelajar, atau bahasa yang belum jelas — bertanya dahulu sebelum menjana.",
      },
      {
        title: "Saluran Sejagat 3-Peringkat",
        desc: "Peringkat 1 teras, Peringkat 2 Buta/Pekak/AAC, dan Peringkat 3 CRA, kad imbas, penyahkod fonik & jadual visual.",
      },
      {
        title: "Prinsip AI Bertanggungjawab",
        desc: "Identiti AI telus, petikan tepat, had rujukan bukan klinikal, serta pengesahan sebelum tindakan.",
      },
    ],
    educatorCardBadge: "Untuk Pendidik & Pengajar",
    educatorCardTitle: "Studio Inklusif Pendidik",
    educatorCardDesc:
      "Daftar akaun pelajar atau masukkan rekod secara manual, pantau kemajuan bagi sebarang kursus, jana 13 format, dan terbit laporan mingguan.",
    studentCardBadge: "Untuk Semua Pelajar",
    studentCardTitle: "Studio Adaptif Pelajar",
    studentCardDesc:
      "Pilih mood, pelaras saiz fon, jarak baris & tema; guna bacaan bionik, papan AAC, kad imbas, kapsyen BIM, dan berbual dengan Ilm.",
    footer:
      "ilm.io v2 — Platform AI Ejenik Inklusif Sejagat · Untuk semua subjek & pelajar · Sokongan pendidikan sahaja (bukan diagnosis klinikal).",
  },
  dock: {
    tab: "Kawalan",
    title: "Kebolehcapaian & Tema",
    subtitle: "Kawalan deria, fon & warna W3C COGA",
    fontFamily: "Fon Bacaan",
    standard: "Biasa",
    dyslexic: "Disleksia",
    fontSize: "Saiz Fon",
    lineSpacing: "Jarak Baris",
    wideSpacing: "Jarak Huruf Luas",
    bionic: "Bacaan Bionik",
    autoRead: "Baca Automatik",
    reduceMotion: "Kurangkan Gerakan",
    highContrast: "Kontras Tinggi",
    lightThemes: "Tema Cerah (4)",
    darkThemes: "Tema Gelap (4)",
    focusAudio: "Audio Fokus Tenang",
    play: "Main",
    pause: "Jeda",
    reset: "Set Semula",
    on: "Hidup",
    off: "Mati",
  },
  chat: {
    ...EN.chat,
    educatorTitle: "Ejen Pendidik Ilm",
    studentTitle: "Rakan Belajar Ilm",
    subtitle: "Ilm Maestro · 5-Sumber RAG + 15 Pakar",
    suggestedPrompts: "Cadangan Soalan",
    notesLoaded: "Nota ✓",
    thinking: "Berfikir & menyemak alat...",
    placeholderEducator: "Tanya Ilm Maestro, analisis kelas, atau jana bahan...",
    placeholderStudent: "Tanya Ilm apa sahaja tentang pelajaran...",
    confirmRequired: "Pengesahan Diperlukan",
    confirmedDone: "Disahkan & Selesai",
    cancelled: "Dibatalkan",
    failed: "Gagal",
    confirmBtn: "Sahkan & Laksana",
    cancelBtn: "Batal",
    downloadBtn: "Muat Turun",
    welcomeEducatorNoFile:
      "Hai! Saya **Ilm Maestro**, pembantu AI anda. Tanpa muat naik nota pun, saya boleh mencari 5 panduan rujukan, menganalisis kelas anda, atau menyediakan laporan mingguan.",
    welcomeEducatorFile:
      "Hai! Saya **Ilm Maestro**. Nota anda telah diindeks bersama 4 panduan penyelidikan. Tanya soalan atau jana mana-mana daripada 13 format inklusif.",
    welcomeStudentNoFile:
      "Hai! Saya **Ilm Maestro**, rakan belajar AI anda. Cuba mana-mana 6 cadangan di bawah untuk merancang sesi belajar tenang!",
    welcomeStudentFile:
      "Hai! Saya **Ilm Maestro**. Nota anda sudah sedia! Tanya langkah mudah, guna papan AAC, atau minta format mesra minda.",
  },
  educator: {
    eyebrow: "Studio Inklusif Pendidik · Sebarang Subjek",
    title: "Tukar sekali. Bantu semua pelajar.",
    subtitle:
      "Urus akaun pelajar, rekod kemajuan manual, dan jalankan saluran sejagat 3-peringkat dengan pengesahan.",
    loadSample: "Muat Nota Contoh",
    draftReport: "Draf & Terbit Laporan Mingguan",
    uploadTitle: "1. Bahan Pengajaran (Sebarang Subjek · RAG Dinamik)",
    dropHint: "Letak PDF, DOCX, gambar, audio, atau nota TXT/MD",
    dropSub: "Atau klik 'Muat Nota Contoh' untuk demo pantas",
    pipelineTitle: "2. Saluran Inklusif Sejagat 3-Peringkat (13 Format)",
    pipelineSub: "Pilih keperluan pelajar untuk cadangan berasaskan kajian.",
    rosterTitle: "3. Senarai Kelas, Pendaftaran & Rekod Kemajuan Manual",
    reportsTitle: "4. Laporan Pendidik Mingguan Diterbitkan",
    generatedTitle: "Bahan Terjana & Pratonton Interaktif",
    needAttention: "perlu perhatian",
  },
  student: {
    eyebrow: "Studio Adaptif Pelajar · Untuk Semua",
    title: "Belajar ikut cara anda — tenang, jelas, tanpa tekanan.",
    moodLabel: "Bagaimana perasaan anda?",
    moods: { good: "Baik", okay: "Okey", tired: "Penat", stressed: "Tertekan" },
    focusMode: "Mod Fokus",
    exitFocus: "Keluar Mod Fokus",
    loadSample: "Muat Nota Contoh",
    notesTitle: "Nota Belajar Anda (Sebarang Topik)",
    dropHint: "Letak nota (PDF, DOCX, Foto, Audio, TXT)",
    dropSub: "Tiada fail lagi? Muat Nota Contoh atau terus berbual dengan Ilm!",
    pocketsTitle: "Poket Konsep Ringkas",
    readAloud: "Baca kuat",
    stopRead: "Henti bacaan",
    pipelineTitle: "Format Belajar Sejagat (Pilih Keperluan Anda)",
    pipelineSub: "Pilih satu atau lebih ciri pembelajaran untuk lihat cadangan terbaik.",
    readyPacks: "Pek Belajar Sedia (Interaktif & Muat Turun)",
  },
  auth: {
    ...EN.auth,
    loginTab: "Log Masuk",
    signupTab: "Daftar Akaun",
    profileTitle: "Profil & Keutamaan Saya",
    demoHeading: "Akaun Demo 1-Klik",
    email: "E-mel",
    password: "Kata Laluan",
    fullName: "Nama Penuh",
    role: "Peranan",
    roleEducator: "Pendidik / Pengajar",
    roleStudent: "Pelajar",
    needsLabel: "Keperluan Pembelajaran",
    loginBtn: "Log Masuk",
    signupBtn: "Cipta Akaun",
    saveProfile: "Simpan Profil",
    signOut: "Log Keluar",
    studentCode: "Kod Pelajar",
  },
  roster: {
    ...EN.roster,
    enrollTab: "Daftar Akaun",
    manualTab: "Tambah Manual",
    enrollHeading: "Daftar Akaun Pelajar Sedia Ada",
    enrollByCode: "E-mel atau kod pelajar (cth. ILM-05)",
    enrollBtn: "Daftar Pelajar",
    manualHeading: "Tambah Maklumat Pelajar Secara Manual",
    addBtn: "Tambah Rekod",
    editBtn: "Edit Kemajuan",
    removeBtn: "Buang",
    saveBtn: "Simpan",
    nameLabel: "Nama Pelajar",
    formLabel: "Tahap / Kursus / Kelas",
    progressLabel: "Kemajuan Mingguan (%)",
    completionLabel: "Kadar Siap (%)",
    attentionLabel: "Tempoh Fokus (min)",
    trendLabel: "Trend",
    notesLabel: "Nota Pemerhatian",
    enrolledBadge: "Akaun",
    manualBadge: "Manual",
  },
  langBar: {
    tempPrefix: "Paparan sementara",
    tempSub: "Balasan AI, nota & pratonton diterjemah secara langsung",
    backTo: "Kembali ke",
    setDefault: "Tetapkan sebagai lalai",
    translating: "Menterjemah…",
    original: "Asal",
    preview: "Pratonton",
    openFullPage: "Buka Halaman Penuh",
    download: "Muat turun",
    dismiss: "Tutup",
    readAloud: "Baca kuat",
    peekLabel: "Terjemah:",
  },
  pipeline: {
    tier1: "Tahap 1 · Teras Universal Berimpak Tinggi",
    tier2: "Tahap 2 · Akses Deria & Komunikasi (Buta / Pekak / AAC)",
    tier3: "Tahap 3 · Kaedah Khusus Berasaskan Bukti",
    recommended: "Disyorkan:",
    match: "★ Padan",
    bestFit: "★ Paling Sesuai",
    studioTab: "Ruang Studio",
    chatTab: "Sembang Ilm Maestro",
    studyTab: "Studio Belajar",
    chatIlmTab: "Sembang dengan Ilm",
    hoverHint: "Arahkan kursor atau ketik mana-mana pilihan di atas untuk melihat maksudnya.",
    howHelps: "Cara ilm.io membantu:",
    bestFor: "Sesuai untuk:",
    evidence: "Bukti:",
  },
};

const ZH: UiStrings = {
  ...EN,
  nav: {
    subtitle: "全纳通用智能学习",
    home: "首页",
    educator: "教师端",
    student: "学生端",
    inspector: "智能体检查器",
    signIn: "登录",
    profile: "个人资料",
    tutorial: "教程",
  },
  home: {
    badge: "Gemini 混合 RAG · 三层全纳通道 · 面向所有人",
    heroLine1: "适配 ",
    heroHighlight: "每一种大脑与感官",
    heroLine2: " 的学习方式。",
    heroDesc:
      "ilm.io v2 是一个开放、不限课程的智能体 AI 学习平台——无论中小学、大学、职业培训还是终身学习者，都能将任何学习材料转化为 13 种循证无障碍格式。",
    ctaEducator: "进入教师工作台",
    ctaStudent: "进入学生工作台",
    ctaInspector: "检查智能体与测试",
    ctaTutorial: "新手入门教程",
    cardSubtitle: "Ilm Maestro + 15 位专家智能体 · 零配置",
    statRag: "知识库来源 (RAG)",
    statRagVal: "5 个已索引来源",
    statPrompts: "快捷提示词",
    statPromptsVal: "教师 6 个 · 学生 6 个",
    statTools: "全纳学习管线",
    statToolsVal: "13 种无障碍格式",
    statGate: "负责任 AI 确认门",
    statGateVal: "后端强制确认",
    backgroundEyebrow: "背景 · 为什么打造 ilm.io",
    backgroundTitle: "单一教材格式让许多有潜力的学习者掉队。",
    backgroundLead: "大多数课堂仍依赖密集文字与快速讲授。真正的障碍往往不是能力，而是格式不匹配。",
    backgroundPoints: [
      {
        title: "传统教学传递障碍",
        desc: "ADHD、阅读障碍、自闭症、计算障碍、书写障碍或 APD 学习者在阅读密集 PDF 时耗尽工作记忆，无法专注理解核心概念。",
      },
      {
        title: "感官与沟通无障碍",
        desc: "视障学生需要语义结构与音频描述；听障学生需要零音频视觉包、增强字幕与手语注释；无口语学习者需要主动 AAC 沟通板。",
      },
      {
        title: "通用聊天机器人的局限",
        desc: "普通 AI 容易编造内容、输出大段文字、不澄清需求且擅自执行操作。ilm.io 使用 RAG 检索、专家智能体与人工确认门。",
      },
    ],
    goalEyebrow: "使命与目标",
    goalTitle: "让循证无障碍教育惠及每个人——不局限于单一课程。",
    goalText:
      "我们未将 ilm.io 锁定在任何单一教材或地区。上传任何学科笔记、讲义、手册、音频或照片，多智能体管线都能为不同学习者一次性完成适配。",
    goalHighlights: [
      {
        label: "不限学科、不限阶段",
        desc: "适用于中小学、大学、职场培训与自学——各国包容性教育政策均可作为参考知识源。",
      },
      {
        label: "共病特征组合适配",
        desc: "Compass 根据多重特征（如 ADHD+阅读障碍、自闭症+AAC）在三层格式中智能评分推荐。",
      },
      {
        label: "透明负责任 AI",
        desc: "透明 AI 身份、5 大来源行内引用、非临床转介边界，以及生成/发布前的强制确认。",
      },
    ],
    howEyebrow: "工作原理",
    howTitle: "四步中心辐射式智能体工作流",
    howSteps: [
      { step: "01", agent: "Qari", title: "上传任何材料", desc: "支持 PDF、DOCX、图片、音频或文本笔记，自动提取概念卡片。" },
      { step: "02", agent: "Hikmah & Compass", title: "检索与推荐", desc: "结合 W3C COGA、BDA/UDL 与感官/AAC 研究索引并匹配最佳格式。" },
      { step: "03", agent: "Ilm Maestro", title: "澄清与规划", desc: "主控智能体先确认缺失参数、带引用回答问题，并协同 Muraqib 分析班级。" },
      { step: "04", agent: "15 位专家", title: "确认并生成", desc: "点击确认后生成 .pptx、音频课、盲文文本、手语字幕、AAC 沟通板或周报。" },
    ],
    meetSquadBtn: "查看全部 16 位智能体",
    pillars: [
      { title: "5 个循证 RAG 知识源", desc: "混合向量 + BM25 检索 W3C COGA、包容性政策、BDA/UDL、感官/AAC 指南及上传笔记。" },
      { title: "澄清式智能决策", desc: "生成前自动检查缺失的文件、需求或语言——先提问澄清，绝不盲猜。" },
      { title: "三层全纳生成管线", desc: "第一层核心格式，第二层视障/听障/AAC 包，第三层 CRA、闪卡、解码与视觉日程。" },
      { title: "负责任 AI 安全护栏", desc: "透明 AI 身份、引用防幻觉、非临床边界及操作前人工确认。" },
    ],
    educatorCardBadge: "面向教师与讲师",
    educatorCardTitle: "教师全纳工作台",
    educatorCardDesc: "绑定学生账号或手动录入学生信息，跨任何课程分析进度并生成 13 种格式。",
    studentCardBadge: "面向每一位学习者",
    studentCardTitle: "学生自适应工作台",
    studentCardDesc: "调节心情、字体滑块、行距与主题；使用仿生阅读、AAC 沟通板、闪卡与 Ilm 对话。",
    footer: "ilm.io v2 — 通用全纳智能体学习平台 · 面向任何学科与学习者 · 仅作教育支持（非临床诊断）。",
  },
  dock: {
    tab: "控制面板",
    title: "无障碍与主题设置",
    subtitle: "W3C COGA 感官、字体与配色调节",
    fontFamily: "阅读字体",
    standard: "标准字体",
    dyslexic: "阅读障碍字体",
    fontSize: "字体大小",
    lineSpacing: "行间距",
    wideSpacing: "加宽字距",
    bionic: "仿生阅读加粗",
    autoRead: "自动朗读回复",
    reduceMotion: "减少动画",
    highContrast: "强制高对比度",
    lightThemes: "浅色主题 (4)",
    darkThemes: "深色主题 (4)",
    focusAudio: "舒缓专注音频",
    play: "播放",
    pause: "暂停",
    reset: "重置",
    on: "开",
    off: "关",
  },
  educator: {
    ...EN.educator,
    eyebrow: "教师全纳工作台 · 不限学科",
    title: "一次转化，包容每一位学习者。",
    loadSample: "加载示例学习笔记",
    draftReport: "起草并发布每周报告",
    uploadTitle: "1. 教学材料（不限学科 · 动态 RAG）",
    pipelineTitle: "2. 三层全纳学习管线（13 种格式）",
    rosterTitle: "3. 班级名册、账号绑定与手动录入",
    reportsTitle: "4. 已发布的每周报告",
  },
  student: {
    ...EN.student,
    eyebrow: "学生自适应工作台 · 面向所有人",
    title: "用适合你的方式学习——平静、清晰、无压力。",
    loadSample: "加载示例学习笔记",
    moodLabel: "你今天感觉如何？",
    moods: { good: "很好", okay: "还好", tired: "有点累", stressed: "有压力" },
    focusMode: "专注模式",
    exitFocus: "退出专注模式",
  },
  roster: { ...EN.roster, formLabel: "年级 / 阶段 / 课程" },
  langBar: {
    tempPrefix: "临时语言视图",
    tempSub: "AI 回复、学习笔记与预览已即时翻译",
    backTo: "返回",
    setDefault: "设为默认语言",
    translating: "翻译中…",
    original: "原文",
    preview: "预览",
    openFullPage: "打开完整页面",
    download: "下载",
    dismiss: "关闭",
    readAloud: "朗读",
    peekLabel: "翻译：",
  },
  pipeline: {
    tier1: "第 1 层 · 通用高效核心",
    tier2: "第 2 层 · 感官与沟通无障碍（盲人 / 聋人 / AAC）",
    tier3: "第 3 层 · 专项循证学习法",
    recommended: "推荐：",
    match: "★ 匹配",
    bestFit: "★ 最适合",
    studioTab: "工作台",
    chatTab: "Ilm Maestro 对话",
    studyTab: "学习空间",
    chatIlmTab: "与 Ilm 对话",
    hoverHint: "将鼠标悬停或点击上方任意标签，即可查看通俗解释。",
    howHelps: "ilm.io 如何帮助：",
    bestFor: "最适合：",
    evidence: "研究依据：",
  },
};

const TA: UiStrings = {
  ...EN,
  nav: {
    subtitle: "அனைவருக்கும் AI கற்றல்",
    home: "முகப்பு",
    educator: "ஆசிரியர்",
    student: "மாணவர்",
    inspector: "முகவர் ஆய்வாளர்",
    signIn: "உள்நுழைக",
    profile: "சுயவிவரம்",
    tutorial: "வழிகாட்டி",
  },
  home: {
    ...EN.home,
    badge: "Gemini Hybrid RAG · 3-நிலை உள்ளடக்கிய கல்வி · அனைவருக்கும்",
    heroLine1: "ஒவ்வொரு ",
    heroHighlight: "மூளைக்கும் புலனுக்கும்",
    heroLine2: " ஏற்ப கற்றல்.",
    heroDesc:
      "ilm.io v2 எந்தப் பாடத்திற்கும், எந்த வயதினருக்கும் பொருந்தும் திறந்த AI கற்றல் தளமாகும் — உங்கள் குறிப்புகளை 13 அணுகக்கூடிய வடிவங்களாக மாற்றுகிறது.",
    ctaEducator: "ஆசிரியர் அரங்கம்",
    ctaStudent: "மாணவர் அரங்கம்",
    ctaInspector: "முகவர் & சோதனை",
    ctaTutorial: "தொடக்க வழிகாட்டி",
    backgroundEyebrow: "பின்னணி · ilm.io ஏன் உருவாக்கப்பட்டது",
    backgroundTitle: "ஒரே மாதிரியான குறிப்புகள் பல திறமையான மாணவர்களைப் பின்தங்கச் செய்கின்றன.",
    goalEyebrow: "எங்கள் நோக்கம்",
    goalTitle: "ஒரு பாடத்திட்டத்திற்குள் சிக்காமல் அனைவருக்கும் அணுகக்கூடிய கல்வியை வழங்குதல்.",
    howEyebrow: "எப்படிச் செயல்படுகிறது",
    howTitle: "4-படி முகவர் செயல்முறை",
    meetSquadBtn: "16 முகவர்களையும் காண்க",
  },
  dock: {
    tab: "கட்டுப்பாடு",
    title: "அணுகல் & தீம்கள்",
    subtitle: "எழுத்துரு, வண்ணம் மற்றும் ஒலி கட்டுப்பாடு",
    fontFamily: "எழுத்துரு",
    standard: "சாதாரணம்",
    dyslexic: "டிஸ்லெக்சியா",
    fontSize: "எழுத்து அளவு",
    lineSpacing: "வரி இடைவெளி",
    wideSpacing: "அகல இடைவெளி",
    bionic: "பயோனிக் வாசிப்பு",
    autoRead: "தானாக வாசிக்க",
    reduceMotion: "அசைவைக் குறை",
    highContrast: "உயர் மாறுபாடு",
    lightThemes: "ஒளி தீம்கள் (4)",
    darkThemes: "இருள் தீம்கள் (4)",
    focusAudio: "அமைதி இசை",
    play: "இயக்கு",
    pause: "நிறுத்து",
    reset: "மீட்டமை",
    on: "ஆம்",
    off: "இல்லை",
  },
  educator: { ...EN.educator, loadSample: "மாதிரி குறிப்பு ஏற்று" },
  student: { ...EN.student, loadSample: "மாதிரி குறிப்பு ஏற்று" },
  langBar: {
    tempPrefix: "தற்காலிக பார்வை",
    tempSub: "AI பதில்கள், குறிப்புகள் & முன்னோட்டம் மொழிபெயர்க்கப்பட்டுள்ளன",
    backTo: "திரும்ப",
    setDefault: "இயல்புநிலையாக அமை",
    translating: "மொழிபெயர்க்கிறது…",
    original: "அசல்",
    preview: "முன்னோட்டம்",
    openFullPage: "முழு பக்கம் திற",
    download: "பதிவிறக்கு",
    dismiss: "மூடு",
    readAloud: "வாசிக்க",
    peekLabel: "மொழி:",
  },
  pipeline: {
    tier1: "நிலை 1 · பொதுவான உயர்-தாக்க மையம்",
    tier2: "நிலை 2 · புலன் & தொடர்பு அணுகல் (பார்வையற்றோர் / காதுகேளாதோர் / AAC)",
    tier3: "நிலை 3 · சிறப்பு ஆதார-அடிப்படையிலான முறைகள்",
    recommended: "பரிந்துரை:",
    match: "★ பொருத்தம்",
    bestFit: "★ சிறந்த பொருத்தம்",
    studioTab: "ஸ்டுடியோ",
    chatTab: "Ilm Maestro உரையாடல்",
    studyTab: "படிப்பு ஸ்டுடியோ",
    chatIlmTab: "Ilm உடன் உரையாடு",
    hoverHint: "பொருளை அறிய மேலே உள்ள எந்தக் குறியையும் ஹோவர் அல்லது தட்டவும்.",
    howHelps: "ilm.io உதவும் விதம்:",
    bestFor: "சிறந்தது:",
    evidence: "ஆதாரம்:",
  },
};

const ROJAK: UiStrings = {
  nav: {
    subtitle: "Belajar Senang Untuk Semua",
    home: "Home",
    educator: "Cikgu",
    student: "Pelajar",
    inspector: "Check Agent",
    signIn: "Masuk",
    profile: "Profil",
    tutorial: "Guide",
  },
  home: {
    badge: "AI Pandai · 3 Level Belajar · Untuk Semua Orang",
    heroLine1: "Belajar ikut cara ",
    heroHighlight: "otak & mata you",
    heroLine2: " paling selesa.",
    heroDesc:
      "ilm.io ni tempat belajar untuk semua lah — sekolah, uni, kerja, atau study sendiri. Masuk je nota apa pun, 16 AI kawan kita tolong tukar jadi 13 cara belajar yang senang faham.",
    ctaEducator: "Buka Tempat Cikgu",
    ctaStudent: "Buka Tempat Pelajar",
    ctaInspector: "Tengok Agent & Test",
    ctaTutorial: "Guide Mula-Mula",
    cardSubtitle: "Ilm Maestro + 15 Kawan AI · Senang Je",
    statRag: "Buku Rujukan",
    statRagVal: "5 Sumber Betul",
    statPrompts: "Soalan Siap",
    statPromptsVal: "6 Cikgu · 6 Pelajar",
    statTools: "Cara Belajar",
    statToolsVal: "13 Format Senang",
    statGate: "Check Dulu",
    statGateVal: "You Kena Tekan OK",
    backgroundEyebrow: "Kenapa Buat ilm.io",
    backgroundTitle: "Nota satu jenis je buat ramai orang susah nak belajar.",
    backgroundLead:
      "Banyak kelas bagi PDF panjang-panjang dengan cakap laju sangat. Bukan tak pandai lah — cuma cara ajar tu tak kena dengan kita.",
    backgroundPoints: [
      {
        title: "Nota Biasa Cepat Penat",
        desc: "Teks panjang gila buat otak cepat penat & mata blur, susah nak tangkap idea utama.",
      },
      {
        title: "Mata, Telinga & Suara Tak Sama",
        desc: "Ada orang perlu dengar suara, ada orang perlu gambar & sari kata, ada orang guna papan tekan kata — semua orang lain cara.",
      },
      {
        title: "Chatbot Biasa Suka Main Agak",
        desc: "Chatbot lain selalu reka cerita sendiri & bagi ayat panjang. ilm.io ikut nota you je & tanya dulu sebelum buat apa-apa.",
      },
    ],
    goalEyebrow: "Apa Tujuan Kita",
    goalTitle: "Bagi semua orang senang belajar — tak kisah subjek apa.",
    goalText:
      "Sama ada nak ulang kaji exam, belajar coding, atau ajar kelas ramai jenis pelajar, ilm.io tukar nota you ikut cara yang paling senang untuk mata, telinga, dan bahasa you.",
    goalHighlights: [
      {
        label: "Semua Orang Boleh Guna",
        desc: "Tak terhad satu buku teks atau satu sekolah — nota kerja, uni, semua boleh masuk.",
      },
      {
        label: "Boleh Pilih Banyak Ciri",
        desc: "Satu orang boleh ada lebih dari satu cara belajar. Pilih je semua, nanti sistem cadang mana paling kena.",
      },
      {
        label: "AI Jujur & Selamat",
        desc: "AI bagitau dia AI, bagi link sumber, tak buat kerja doktor, dan tanya you dulu sebelum simpan apa-apa.",
      },
    ],
    howEyebrow: "Macam Mana Jalan",
    howTitle: "4 Step Senang Je",
    howSteps: [
      {
        step: "01",
        agent: "Qari",
        title: "Masuk Nota Apa Pun",
        desc: "Upload PDF, Word, gambar, suara, atau TXT (takde fail pun boleh try nota contoh). Qari potong jadi bahagian pendek.",
      },
      {
        step: "02",
        agent: "Hikmah & Compass",
        title: "Cari Rujukan & Cadang",
        desc: "Hikmah check 5 sumber betul, pastu Compass pilih cara belajar paling kena dengan you.",
      },
      {
        step: "03",
        agent: "Ilm Maestro",
        title: "Tanya & Plan Dulu",
        desc: "Ketua AI check apa yang tak cukup (fail, cara belajar, bahasa) dan jawab ikut nota you.",
      },
      {
        step: "04",
        agent: "15 Kawan AI",
        title: "Tekan OK & Buat",
        desc: "Lepas you tekan Confirm & Buat, diorang siapkan slide, audio, flashcard, papan AAC, atau laporan.",
      },
    ],
    meetSquadBtn: "Tengok 16 Agent",
    pillars: [
      {
        title: "5 Sumber Betul",
        desc: "Cari jawapan dari panduan belajar, cara bantu semua pelajar, dan nota yang you upload sendiri.",
      },
      {
        title: "Tanya Dulu, Tak Agak",
        desc: "Kalau maklumat tak cukup, AI tanya balik pendek-pendek — tak main buat ikut suka.",
      },
      {
        title: "13 Cara Belajar",
        desc: "Dari slide & kuiz biasa sampai pek orang buta/pekak, papan AAC, dan jadual rehat.",
      },
      {
        title: "Selamat & Jelas",
        desc: "Tunjuk mana sumber jawapan, tak berlagak jadi doktor, dan kena tekan OK dulu baru jalan.",
      },
    ],
    educatorCardBadge: "Untuk Cikgu & Pengajar",
    educatorCardTitle: "Tempat Cikgu",
    educatorCardDesc:
      "Tambah pelajar, tengok siapa perlukan bantuan, buat 13 jenis bahan belajar, dan simpan laporan mingguan.",
    studentCardBadge: "Untuk Semua Pelajar",
    studentCardTitle: "Tempat Pelajar",
    studentCardDesc:
      "Pilih mood, besar tulisan, warna tema, bacaan tebal, suara lembut, flashcard, dan sembang santai dengan Ilm.",
    footer:
      "ilm.io v2 — Tempat Belajar Untuk Semua · Guna untuk belajar je (bukan doktor atau nasihat kesihatan).",
  },
  dock: {
    tab: "Controls",
    title: "Adjust Mata & Bunyi",
    subtitle: "Bagi selesa dulu sebelum baca lah",
    fontFamily: "Jenis Tulisan",
    standard: "Biasa",
    dyslexic: "Dyslexic",
    fontSize: "Saiz Tulisan",
    lineSpacing: "Jarak Baris",
    wideSpacing: "Jarak Huruf Luas",
    bionic: "Tebal Depan",
    autoRead: "Baca Automatik",
    reduceMotion: "Kurang Gerak",
    highContrast: "Terang Jelas",
    lightThemes: "Tema Cerah (4)",
    darkThemes: "Tema Gelap (4)",
    focusAudio: "Bunyi Tenang",
    play: "Main",
    pause: "Pause",
    reset: "Reset",
    on: "On",
    off: "Off",
  },
  chat: {
    educatorTitle: "Ilm Maestro (Cikgu)",
    studentTitle: "Kawan Belajar Ilm",
    subtitle: "AI Bantu · 5 Sumber + Tools",
    suggestedPrompts: "Soalan Siap",
    notesLoaded: "Nota Dah Masuk ✓",
    thinking: "Fikir jap…",
    placeholderEducator: "Tanya apa je pasal mengajar atau nota…",
    placeholderStudent: "Tak faham? Tanya je kat sini…",
    confirmRequired: "Check Dulu Sebelum Buat",
    confirmedDone: "Siap & Simpan ✓",
    cancelled: "Dah Batal",
    failed: "Alamak, tak jadi",
    confirmBtn: "OK & Buat",
    cancelBtn: "Batal",
    downloadBtn: "Download",
    welcomeEducatorNoFile:
      "Hi cikgu! Saya **Ilm Maestro**, kawan AI cikgu. Belum upload nota pun takpe — tekan je mana-mana soalan kat bawah ni untuk tengok data kelas atau tanya tips!",
    welcomeEducatorFile:
      "Hi cikgu! Nota dah ready lah. Tanya je nak explain, banding idea, atau buat slide, kuiz, suara audio, dengan laporan mingguan!",
    welcomeStudentNoFile:
      "Eh hi! Saya **Ilm**, kawan study you. Belum ada nota pun takpe — tekan soalan bawah ni, atau tekan **Try Nota Contoh**!",
    welcomeStudentFile:
      "Hi! Nota you dah masuk. Kalau ada part tak faham, tanya je senang-senang, tekan pill bahasa bawah jawapan nak tukar kejap, atau tekan Baca Kuat!",
  },
  educator: {
    eyebrow: "Tempat Cikgu · Subjek Apa Pun Boleh",
    title: "Tukar nota jadi 13 cara belajar — cepat & senang.",
    subtitle: "Upload sekali, pilih keperluan pelajar, tengok dulu, dan tekan OK baru buat.",
    loadSample: "Try Nota Contoh",
    draftReport: "Buat Laporan Minggu",
    uploadTitle: "1. Nota Mengajar (Apa Pun Boleh)",
    dropHint: "Tekan atau letak PDF, Word, gambar, suara, atau TXT kat sini",
    dropSub: "Qari baca terus dari fail & buat nota pendek",
    pipelineTitle: "2. Pilih Cara Belajar (13 Format)",
    pipelineSub: "Hover atau tap pill kalau tak sure maksud dia, pastu pilih format.",
    rosterTitle: "3. Senarai Pelajar & Kemajuan",
    reportsTitle: "4. Laporan Minggu Dah Simpan",
    generatedTitle: "Fail Siap & Preview",
    needAttention: "Perlu Bantu",
  },
  student: {
    eyebrow: "Tempat Pelajar · Study Santai",
    title: "Study ikut cara you — tenang, jelas, tak stress.",
    moodLabel: "Rasa macam mana hari ni?",
    moods: { good: "Best!", okay: "Okay je", tired: "Penat", stressed: "Stress" },
    focusMode: "Full Screen",
    exitFocus: "Keluar Full Screen",
    loadSample: "Try Nota Contoh",
    notesTitle: "Nota Belajar You",
    dropHint: "Tekan untuk masuk fail PDF, gambar, suara, atau TXT",
    dropSub: "Kita potong nota panjang jadi pendek-pendek senang baca",
    pocketsTitle: "Nota Pendek-Pendek",
    readAloud: "Baca kuat",
    stopRead: "Stop suara",
    pipelineTitle: "Pilih Cara Belajar (Ikut You)",
    pipelineSub: "Tak sure maksud pill tu? Hover atau tap je nanti keluar penerangan.",
    readyPacks: "Bahan Dah Siap & Preview",
  },
  auth: {
    loginTab: "Masuk",
    signupTab: "Daftar",
    profileTitle: "Profil Saya",
    demoHeading: "Akaun Contoh (Tekan Terus Masuk)",
    email: "Emel",
    password: "Kata Laluan",
    fullName: "Nama Penuh",
    role: "Saya Seorang…",
    roleEducator: "Cikgu",
    roleStudent: "Pelajar",
    needsLabel: "Cara Belajar Pilihan",
    loginBtn: "Masuk",
    signupBtn: "Buat Akaun",
    saveProfile: "Simpan",
    signOut: "Keluar",
    studentCode: "Kod Pelajar",
  },
  roster: {
    enrollTab: "Masuk Akaun",
    manualTab: "Taip Sendiri",
    enrollHeading: "Tambah Akaun Pelajar Dah Ada",
    enrollByCode: "Emel atau kod pelajar (contoh ILM-05)",
    enrollBtn: "Tambah Pelajar",
    manualHeading: "Taip Rekod Pelajar Sendiri",
    addBtn: "Tambah Rekod",
    editBtn: "Edit",
    removeBtn: "Buang",
    saveBtn: "Simpan",
    nameLabel: "Nama Pelajar",
    formLabel: "Kelas / Level / Kursus",
    progressLabel: "Progress Minggu (%)",
    completionLabel: "Siap (%)",
    attentionLabel: "Tahan Fokus (min)",
    trendLabel: "Trend",
    notesLabel: "Nota Cikgu",
    enrolledBadge: "Akaun",
    manualBadge: "Manual",
  },
  langBar: {
    tempPrefix: "Tukar bahasa kejap",
    tempSub: "Jawapan AI, nota pendek & preview dah tukar untuk you",
    backTo: "Balik ke",
    setDefault: "Set jadi default",
    translating: "Tukar bahasa jap…",
    original: "Asal",
    preview: "Tengok",
    openFullPage: "Buka Penuh",
    download: "Download",
    dismiss: "Tutup",
    readAloud: "Baca kuat",
    peekLabel: "Bahasa:",
  },
  pipeline: {
    tier1: "Tier 1 · Cara Asas (Untuk Ramai Orang)",
    tier2: "Tier 2 · Buta / Pekak / Papan AAC",
    tier3: "Tier 3 · Cara Khas Tambahan",
    recommended: "Paling kena:",
    match: "★ Kena",
    bestFit: "★ Best",
    studioTab: "Nota & Format",
    chatTab: "Chat Cikgu AI",
    studyTab: "Nota & Cara",
    chatIlmTab: "Chat Ilm",
    hoverHint: "Hover atau tap pill atas ni kalau tak sure apa maksud dia.",
    howHelps: "Macam mana ilm.io bantu:",
    bestFor: "Best untuk:",
    evidence: "Bukti:",
  },
};

const MAP: Record<Language, UiStrings> = {
  en: EN,
  ms: MS,
  zh: ZH,
  ta: TA,
  rojak: ROJAK,
};

export function getUiStrings(lang: Language): UiStrings {
  return MAP[lang] ?? EN;
}
