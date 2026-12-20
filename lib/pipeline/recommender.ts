import type { AccessibilityNeed, ArtifactKind, Language } from "@/lib/store/types";

export interface NeedMeta {
  id: AccessibilityNeed;
  label: string;
  shortLabel: string;
  group: "neurodivergent" | "sensory" | "communication" | "learning";
  plainMeaning: string;
  description: string;
}

export const ACCESSIBILITY_NEEDS: NeedMeta[] = [
  {
    id: "adhd",
    label: "ADHD (Attention Deficit Hyperactivity Disorder)",
    shortLabel: "ADHD",
    group: "neurodivergent",
    plainMeaning: "A brain style where focus comes in bursts and long walls of text feel draining.",
    description: "Short chunks, active verbs, visual timers, and one focus idea per slide help keep momentum.",
  },
  {
    id: "dyslexia",
    label: "Dyslexia",
    shortLabel: "Dyslexia",
    group: "neurodivergent",
    plainMeaning: "A reading difference where letters can feel crowded, swapped, or slow to decode.",
    description: "Wider BDA spacing, warm tint backgrounds, phonics splits, and audio support ease reading load.",
  },
  {
    id: "autism",
    label: "Autism Spectrum (ASD)",
    shortLabel: "Autism",
    group: "neurodivergent",
    plainMeaning: "A neurotype that often prefers clear, literal language and predictable routines.",
    description: "Consistent slide layouts, explicit steps, zero idioms, and low visual clutter reduce stress.",
  },
  {
    id: "dyscalculia",
    label: "Dyscalculia",
    shortLabel: "Dyscalculia",
    group: "learning",
    plainMeaning: "A math/number difference that makes raw symbols, formulas, and mental arithmetic tricky.",
    description: "Concrete → Visual → Abstract (CRA) steps tie formulas back to everyday objects first.",
  },
  {
    id: "dysgraphia",
    label: "Dysgraphia / Executive Function",
    shortLabel: "Dysgraphia",
    group: "learning",
    plainMeaning: "Difficulty with handwriting fatigue, note-taking speed, or organizing thoughts on paper.",
    description: "Zero-writing flip flashcards, visual schedules, and tap-to-answer checks save energy.",
  },
  {
    id: "apd",
    label: "Auditory Processing Disorder (APD)",
    shortLabel: "APD",
    group: "sensory",
    plainMeaning: "Normal hearing, but fast spoken words are hard for the brain to sort in real time.",
    description: "Dual-coded captions, visual cues, and paced text alongside audio make lessons crystal clear.",
  },
  {
    id: "blind_vi",
    label: "Blind / Low-Vision (VI)",
    shortLabel: "Blind / VI",
    group: "sensory",
    plainMeaning: "Partial sight or total blindness; relies on sound, screen readers, or tactile/Braille formats.",
    description: "Semantic WCAG AAA HTML, spoken audio descriptions, and copyable Braille-ready text.",
  },
  {
    id: "deaf_dhh",
    label: "Deaf / Hard-of-Hearing (DHH)",
    shortLabel: "Deaf / DHH",
    group: "sensory",
    plainMeaning: "Limited or no hearing; relies on visual reading, captions, and sign language (BIM/ASL).",
    description: "Zero-audio visual lesson cards, enhanced tone captions, and sign/fingerspell gloss hints.",
  },
  {
    id: "nonspeaking_aac",
    label: "Non-Speaking / AAC User",
    shortLabel: "AAC",
    group: "communication",
    plainMeaning: "AAC means Augmentative & Alternative Communication — using picture/word boards instead of speech.",
    description: "Color-coded Fitzgerald Key Core + Fringe tiles let learners tap sentences to speak or chat.",
  },
];

export type LearningMethodId = Exclude<ArtifactKind, "weekly_report">;

export interface LearningMethodDef {
  id: LearningMethodId;
  title: string;
  subtitle: string;
  context: string;
  bestFor: string;
  tier: 1 | 2 | 3;
  tierLabel: string;
  targetNeeds: AccessibilityNeed[];
  evidenceTag: string;
  citation: string;
  interactiveWidget: boolean;
  outputFormat: string;
}

export const LEARNING_METHODS: LearningMethodDef[] = [
  // ── Tier 1: Universal High-Impact Core ─────────────────────────────────
  {
    id: "adhd_slides",
    title: "ADHD Focus Slides",
    subtitle: "1 idea/slide, timers & focus checks",
    context: "Splits your notes into crisp, color-coded slides with max 3 short bullets, a mini timer, and a quick focus question.",
    bestFor: "Short attention spans, exam cramming, or visual learners.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["adhd"],
    evidenceTag: "Micro-Chunking",
    citation: "KB-PEDAGOGY §1",
    interactiveWidget: true,
    outputFormat: ".pptx",
  },
  {
    id: "dyslexia_slides",
    title: "Dyslexia Easy-Read",
    subtitle: "BDA spacing, warm cream & key phrase",
    context: "Generates low-glare slides with generous spacing, short lines, a highlighted key phrase, and reading notes on each page.",
    bestFor: "Dense reading chapters and learners who get visually fatigued.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["dyslexia"],
    evidenceTag: "BDA Style Guide",
    citation: "KB-PEDAGOGY §2",
    interactiveWidget: true,
    outputFormat: ".pptx",
  },
  {
    id: "autism_slides",
    title: "Autism Calm Slides",
    subtitle: "Identical template, literal language",
    context: "Uses the exact same What → Details → Why It Matters layout on every slide with zero metaphors or sudden surprises.",
    bestFor: "Learners who thrive on predictable structure and direct phrasing.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["autism"],
    evidenceTag: "Predictable UDL",
    citation: "KB-PEDAGOGY §3",
    interactiveWidget: true,
    outputFormat: ".pptx",
  },
  {
    id: "audio_lesson",
    title: "Paced Audio Lesson",
    subtitle: "Story script with [PAUSE] cues + player",
    context: "Turns notes into a calm, conversational audio script with breathing pauses and a built-in browser speech player.",
    bestFor: "Eyes-free revision, auditory learners, and dyslexic readers.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["dyslexia", "blind_vi", "adhd"],
    evidenceTag: "Multimodal Audio",
    citation: "KB-COGA §6",
    interactiveWidget: true,
    outputFormat: ".html player",
  },
  {
    id: "quiz",
    title: "Low-Stress Quiz",
    subtitle: "Easy→hard with hints & kind feedback",
    context: "Builds 5 gentle practice questions ordered easy to hard, with optional hints and encouraging explanations after every pick.",
    bestFor: "Confidence-building self-checks without harsh scoring.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["adhd", "dyslexia", "autism", "dysgraphia"],
    evidenceTag: "Retrieval Practice",
    citation: "KB-UNIVERSAL §4",
    interactiveWidget: true,
    outputFormat: ".html",
  },
  {
    id: "worksheet",
    title: "Adaptive Worksheet",
    subtitle: "Word banks & printable scaffolds",
    context: "Creates a printable fill-in-the-blank & short-check worksheet with a helpful Word Bank and a toggleable Answer Key.",
    bestFor: "Classroom handouts, guided practice, and homework.",
    tier: 1,
    tierLabel: "Tier 1 · Universal Core",
    targetNeeds: ["dyslexia", "adhd", "autism"],
    evidenceTag: "UDL Scaffold",
    citation: "KB-KSSM-OKU §3",
    interactiveWidget: true,
    outputFormat: ".html / PDF",
  },

  // ── Tier 2: Sensory & Communication Access ─────────────────────────────
  {
    id: "screen_reader_pack",
    title: "Blind / Low-Vision Pack",
    subtitle: "WCAG AAA, Audio Descriptions & Braille text",
    context: "Formats every idea with clean headings, spoken audio descriptions of visuals, tactile analogies, and Braille-ready text.",
    bestFor: "Blind/low-vision learners using NVDA, VoiceOver, or Braille displays.",
    tier: 2,
    tierLabel: "Tier 2 · Sensory & AAC",
    targetNeeds: ["blind_vi"],
    evidenceTag: "ARIA + AD + Tactile",
    citation: "KB-UNIVERSAL §1",
    interactiveWidget: true,
    outputFormat: ".html / .txt",
  },
  {
    id: "deaf_visual_pack",
    title: "Deaf / DHH Visual Pack",
    subtitle: "Zero audio, enhanced captions & BIM gloss",
    context: "Delivers 100% visual step cards with tone badges, clear captions, syllable splits, and sign/fingerspell concept cues.",
    bestFor: "Deaf, hard-of-hearing, and Auditory Processing (APD) learners.",
    tier: 2,
    tierLabel: "Tier 2 · Sensory & AAC",
    targetNeeds: ["deaf_dhh", "apd"],
    evidenceTag: "BiBi / BIM + Captions",
    citation: "KB-UNIVERSAL §2",
    interactiveWidget: true,
    outputFormat: ".html",
  },
  {
    id: "aac_board",
    title: "Interactive AAC Board",
    subtitle: "Fitzgerald Core+Fringe tiles → Speech/Chat",
    context: "Builds a tap-to-speak communication board with color-coded core words and lesson terms that send straight into Ilm Chat.",
    bestFor: "Non-speaking learners or anyone who prefers tapping tiles over typing.",
    tier: 2,
    tierLabel: "Tier 2 · Sensory & AAC",
    targetNeeds: ["nonspeaking_aac", "autism"],
    evidenceTag: "Aided Lang. Stim.",
    citation: "KB-UNIVERSAL §3",
    interactiveWidget: true,
    outputFormat: "Interactive + .html",
  },

  // ── Tier 3: Specialized / Nicher Research Options ──────────────────────
  {
    id: "cra_breakdown",
    title: "CRA Step Breakdown",
    subtitle: "Concrete → Visual → Abstract formulas",
    context: "Walks through tough rules in 3 stages: real-world objects first, then simple visual diagrams, and finally the formula.",
    bestFor: "Math, science, coding, and dyscalculia/abstract-rule barriers.",
    tier: 3,
    tierLabel: "Tier 3 · Specialized",
    targetNeeds: ["dyscalculia", "adhd"],
    evidenceTag: "CRA Numeracy",
    citation: "KB-UNIVERSAL §5",
    interactiveWidget: true,
    outputFormat: "Interactive + .html",
  },
  {
    id: "dual_coded_flashcards",
    title: "Dual-Coded Flashcards",
    subtitle: "Zero-writing flip cards + confidence bins",
    context: "Creates interactive flip cards pairing an emoji/visual anchor with a short memory hook plus Got It / Review Soon tags.",
    bestFor: "Active recall without handwriting fatigue (dysgraphia/ADHD).",
    tier: 3,
    tierLabel: "Tier 3 · Specialized",
    targetNeeds: ["dysgraphia", "apd", "adhd", "dyslexia"],
    evidenceTag: "Dual Coding",
    citation: "KB-UNIVERSAL §4",
    interactiveWidget: true,
    outputFormat: "Interactive + .html",
  },
  {
    id: "literacy_decoder",
    title: "Structured Literacy Decoder",
    subtitle: "Syllable splits, phonics & root words",
    context: "Breaks hard academic jargon into clickable syllables, pronunciation guides, root meanings, and plain-language definitions.",
    bestFor: "Technical vocabulary, ESL/multilingual learners, and dyslexia.",
    tier: 3,
    tierLabel: "Tier 3 · Specialized",
    targetNeeds: ["dyslexia", "deaf_dhh"],
    evidenceTag: "Structured Literacy",
    citation: "KB-KSSM-OKU §2",
    interactiveWidget: true,
    outputFormat: "Interactive + .html",
  },
  {
    id: "visual_schedule",
    title: "Visual Study Schedule",
    subtitle: "Predictable checkable steps & break timers",
    context: "Turns your chapter into a calm, timed checklist with built-in break blocks so you always know what comes next.",
    bestFor: "Starting overwhelm, time blindness, autism, and ADHD.",
    tier: 3,
    tierLabel: "Tier 3 · Specialized",
    targetNeeds: ["autism", "adhd", "dysgraphia"],
    evidenceTag: "Exec. Function Aid",
    citation: "KB-COGA §4",
    interactiveWidget: true,
    outputFormat: "Interactive + .html",
  },
];

type NeedTranslation = Partial<
  Pick<NeedMeta, "label" | "shortLabel" | "plainMeaning" | "description">
>;

const NEED_TRANSLATIONS: Partial<
  Record<Language, Partial<Record<AccessibilityNeed, NeedTranslation>>>
> = {
  ms: {
    adhd: {
      label: "ADHD (Kecelaruan Kurang Daya Tumpuan & Hiperaktif)",
      shortLabel: "ADHD",
      plainMeaning: "Gaya otak di mana fokus datang secara berperingkat dan teks panjang mudah memenatkan.",
      description: "Pecahan ringkas, pemasa visual & satu idea setiap slaid membantu kekalkan momentum.",
    },
    dyslexia: {
      label: "Disleksia",
      shortLabel: "Disleksia",
      plainMeaning: "Perbezaan membaca di mana huruf terasa rapat, bertukar atau lambat dinyahkod.",
      description: "Jarak BDA luas, latar lembut, pecahan suku kata & audio mengurangkan beban bacaan.",
    },
    autism: {
      label: "Spektrum Autisme (ASD)",
      shortLabel: "Autisme",
      plainMeaning: "Lebih selesa dengan bahasa terus-terang tanpa kiasan dan rutin yang konsisten.",
      description: "Susun atur seragam, langkah jelas & visual tenang membantu mengurangkan tekanan.",
    },
    dyscalculia: {
      label: "Diskalkulia",
      shortLabel: "Diskalkulia",
      plainMeaning: "Kesukaran memproses nombor, simbol matematik dan formula abstrak.",
      description: "Pendekatan CRA (Konkrit → Visual → Abstrak) mengaitkan formula dengan objek harian.",
    },
    dysgraphia: {
      label: "Disgrafia / Fungsi Eksekutif",
      shortLabel: "Disgrafia",
      plainMeaning: "Letih menulis tangan, lambat menyalin nota atau sukar menyusun idea di kertas.",
      description: "Kad imbas tanpa menulis, jadual visual & klik jawapan menjimatkan tenaga.",
    },
    apd: {
      label: "Gangguan Pemprosesan Auditori (APD)",
      shortLabel: "APD",
      plainMeaning: "Pendengaran normal, tetapi sukar memahami pertuturan laju secara spontan.",
      description: "Sari kata visual, petunjuk warna & teks berjeda melengkapkan audio.",
    },
    blind_vi: {
      label: "Buta / Rabun Teruk (VI)",
      shortLabel: "Buta / Rabun",
      plainMeaning: "Penglihatan terhad atau tiada; bergantung pada bunyi, pembaca skrin atau Braille.",
      description: "HTML semantik WCAG AAA, deskripsi audio & teks sedia-Braille yang boleh disalin.",
    },
    deaf_dhh: {
      label: "Pekak / Kurang Pendengaran (DHH)",
      shortLabel: "Pekak / DHH",
      plainMeaning: "Pendengaran terhad atau tiada; belajar melalui visual, sari kata & bahasa isyarat (BIM).",
      description: "Kad visual 100% tanpa audio, lencana nada & petunjuk ejaan jari/isyarat.",
    },
    nonspeaking_aac: {
      label: "Tanpa Pertuturan / Pengguna AAC",
      shortLabel: "AAC",
      plainMeaning: "AAC ialah Komunikasi Augmentatif & Alternatif — menggunakan papan gambar/perkataan.",
      description: "Jubin berkod warna Fitzgerald membolehkan pelajar membina ayat & menghantar ke sembang.",
    },
  },
  zh: {
    adhd: {
      label: "多动症 / 注意力缺陷 (ADHD)",
      shortLabel: "多动症 ADHD",
      plainMeaning: "注意力呈爆发式出现，面对大段文字很容易感到疲惫或走神。",
      description: "短小分块、视觉计时器和每页一个重点能有效保持专注动力。",
    },
    dyslexia: {
      label: "阅读障碍 (Dyslexia)",
      shortLabel: "阅读障碍",
      plainMeaning: "文字容易显得拥挤、跳行或拼读较慢。",
      description: "BDA 宽间距、柔和底色、音节拆分与语音朗读可显著减轻阅读负担。",
    },
    autism: {
      label: "自闭症谱系 (ASD)",
      shortLabel: "自闭症",
      plainMeaning: "偏好直白无隐喻的语言以及可预测的固定结构。",
      description: "统一的页面模板、明确步骤与低干扰视觉设计能降低焦虑。",
    },
    dyscalculia: {
      label: "计算障碍 (Dyscalculia)",
      shortLabel: "计算障碍",
      plainMeaning: "面对抽象数字、公式符号与心算容易产生理解困难。",
      description: "CRA 分步法（具象 → 图示 → 抽象）先用生活物品解释公式。",
    },
    dysgraphia: {
      label: "书写障碍 / 执行功能 (Dysgraphia)",
      shortLabel: "书写障碍",
      plainMeaning: "手写疲劳、记笔记吃力，或难以把思路整理到纸上。",
      description: "免书写翻转闪卡、可视化日程表与点选测验更省力。",
    },
    apd: {
      label: "听觉处理障碍 (APD)",
      shortLabel: "听觉处理 APD",
      plainMeaning: "听力正常，但大脑难以实时分辨和消化快速口语。",
      description: "双编码字幕、视觉提示与分步文字让讲解更清晰。",
    },
    blind_vi: {
      label: "盲人 / 低视力 (VI)",
      shortLabel: "视障 / 盲人",
      plainMeaning: "视力受限或完全看不见，依赖语音、读屏软件或盲文。",
      description: "符合 WCAG AAA 的语义化 HTML、图像语音描述与可复制盲文纯文本。",
    },
    deaf_dhh: {
      label: "聋人 / 听力障碍 (DHH)",
      shortLabel: "听障 / 聋人",
      plainMeaning: "听力受限或无听力，主要依靠视觉、字幕与手语理解。",
      description: "零音频纯视觉卡片、语气提示标签与手语/指拼概念提示。",
    },
    nonspeaking_aac: {
      label: "无口语 / AAC 沟通板使用者",
      shortLabel: "AAC 沟通板",
      plainMeaning: "AAC 指辅助与替代沟通——通过点选图词卡片代替说话。",
      description: "按 Fitzgerald 色彩编码的核心词与课程词卡片，一键发声或发送到聊天。",
    },
  },
  ta: {
    adhd: {
      label: "ADHD (கவனக் குறைபாடு)",
      shortLabel: "ADHD",
      plainMeaning: "கவனம் சிறிய இடைவெளிகளில் வரும்; நீண்ட உரைகள் சோர்வாக இருக்கும்.",
      description: "சிறிய பகுதிகள், டைமர் & ஒரு ஸ்லைடில் ஒரு கருத்து உதவும்.",
    },
    dyslexia: {
      label: "டிஸ்லெக்சியா (வாசிப்பு சிரமம்)",
      shortLabel: "டிஸ்லெக்சியா",
      plainMeaning: "எழுத்துகள் நெருக்கமாகத் தோன்றுவது அல்லது வாசிக்கத் தாமதம் ஆவது.",
      description: "அகல இடைவெளி, மென்மையான நிறம், அசைப் பிரிப்பு & ஆடியோ உதவும்.",
    },
    autism: {
      label: "ஆட்டிசம் (ASD)",
      shortLabel: "ஆட்டிசம்",
      plainMeaning: "நேரடியான மொழியும் கணிக்கக்கூடிய அமைப்பும் வசதியாக இருக்கும்.",
      description: "ஒரே மாதிரியான அமைப்பு, தெளிவான படிகள் மன அழுத்தத்தைக் குறைக்கும்.",
    },
    dyscalculia: {
      label: "கணக்கு சிரமம் (Dyscalculia)",
      shortLabel: "கணக்கு சிரமம்",
      plainMeaning: "எண்கள் மற்றும் சூத்திரங்களைப் புரிந்துகொள்வதில் சிரமம்.",
      description: "CRA முறை (உருவ → படம் → சூத்திரம்) அன்றாட பொருட்களுடன் கற்பிக்கிறது.",
    },
    dysgraphia: {
      label: "எழுத்து சிரமம் (Dysgraphia)",
      shortLabel: "எழுத்து சிரமம்",
      plainMeaning: "கையெழுத்து சோர்வு அல்லது குறிப்புகளை ஒழுங்குபடுத்துவதில் சிரமம்.",
      description: "எழுதாமல் கற்கும் ஃப்ளாஷ்கார்டுகள் மற்றும் காட்சி அட்டவணை உதவும்.",
    },
    apd: {
      label: "கேட்டல் செயலாக்க சிரமம் (APD)",
      shortLabel: "APD",
      plainMeaning: "கேட்கும் திறன் சரியாக இருந்தாலும் வேகமான பேச்சைப் பிரித்துப் புரியக் கடினம்.",
      description: "தலைப்புகள், காட்சி குறிப்புகள் & மெதுவான உரை தெளிவு தரும்.",
    },
    blind_vi: {
      label: "பார்வையற்றோர் / குறைந்த பார்வை (VI)",
      shortLabel: "பார்வையற்றோர்",
      plainMeaning: "குறைந்த பார்வை அல்லது பார்வையற்ற நிலை; ஒலி மற்றும் பிரெயில் உதவியுடன் கற்றல்.",
      description: "WCAG AAA HTML, ஆடியோ விவரம் & பிரெயில் தயார் உரை.",
    },
    deaf_dhh: {
      label: "காதுகேளாதோர் (DHH)",
      shortLabel: "காதுகேளாதோர்",
      plainMeaning: "கேட்கும் திறன் குறைவு; காட்சி, தலைப்பு & சைகை மொழி மூலம் கற்றல்.",
      description: "ஆடியோ இல்லாத காட்சி அட்டைகள் & சைகை மொழி குறிப்புகள்.",
    },
    nonspeaking_aac: {
      label: "பேசாதோர் / AAC பயனர்",
      shortLabel: "AAC",
      plainMeaning: "AAC என்பது பேச்சுக்குப் பதிலாக படங்கள்/சொல் பலகைகளைப் பயன்படுத்தி தொடர்பு கொள்வது.",
      description: "நிறக் குறியீடு உள்ள சொல் அட்டைகளைத் தட்டி குரல் அல்லது உரையாடலில் அனுப்பலாம்.",
    },
  },
  rojak: {
    adhd: {
      plainMeaning: "Fokus sekejap-sekejap je — baca teks panjang memang cepat penat.",
      description: "Nota pendek, timer & 1 idea satu page senang sikit nak ikut.",
    },
    dyslexia: {
      plainMeaning: "Huruf kadang nampak rapat, terbalik, atau lambat nak baca.",
      description: "Jarak luas, warna lembut, pecah suku kata & suara bantu senang baca.",
    },
    autism: {
      plainMeaning: "Lebih suka ayat terus-terang & susunan sama — tak suka tukar tiba-tiba.",
      description: "Page sama je setiap slide, step jelas & warna tenang.",
    },
    dyscalculia: {
      plainMeaning: "Nombor & formula rasa susah sikit nak tangkap dalam kepala.",
      description: "Mula dengan barang harian dulu, pastu gambar, baru formula.",
    },
    dysgraphia: {
      plainMeaning: "Tangan cepat lenguh menulis atau susah nak susun nota atas kertas.",
      description: "Flashcard tak payah tulis, checklist & tekan jawapan je.",
    },
    apd: {
      plainMeaning: "Telinga okay je, cuma bila orang cakap laju otak susah nak tangkap.",
      description: "Letak sari kata, gambar & suara perlahan bagi senang faham.",
    },
    blind_vi: {
      plainMeaning: "Kurang nampak atau buta; belajar guna suara, pembaca skrin atau Braille.",
      description: "Suara bacaan jelas, penerangan gambar & teks siap untuk Braille.",
    },
    deaf_dhh: {
      plainMeaning: "Kurang dengar atau pekak; belajar guna gambar, sari kata & bahasa isyarat.",
      description: "Kad gambar 100% tak payah bunyi, sari kata & hint isyarat BIM.",
    },
    nonspeaking_aac: {
      plainMeaning: "AAC = tekan kotak gambar/kata kalau tak cakap atau tak taip.",
      description: "Kotak warna senang tekan untuk buat ayat, baca kuat atau hantar kat chat.",
    },
  },
};

type MethodTranslation = Partial<
  Pick<LearningMethodDef, "title" | "subtitle" | "context" | "bestFor">
>;

const METHOD_TRANSLATIONS: Partial<
  Record<Language, Partial<Record<LearningMethodId, MethodTranslation>>>
> = {
  ms: {
    adhd_slides: {
      title: "Slaid Fokus ADHD",
      subtitle: "1 idea/slaid, pemasa & soalan fokus",
      context: "Memecahkan nota kepada slaid berwarna dengan maksimum 3 poin pendek, pemasa mini & soalan fokus.",
      bestFor: "Tempoh fokus singkat, ulang kaji pantas & pelajar visual.",
    },
    dyslexia_slides: {
      title: "Slaid Mudah-Baca Disleksia",
      subtitle: "Jarak BDA, warna lembut & frasa kunci",
      context: "Slaid silau rendah dengan jarak luas, ayat pendek, frasa kunci & nota bacaan di setiap halaman.",
      bestFor: "Bab teks padat & mata yang cepat letih membaca.",
    },
    autism_slides: {
      title: "Slaid Tenang Autisme",
      subtitle: "Templat konsisten & bahasa terus-terang",
      context: "Menggunakan susunan Apa → Butiran → Mengapa Penting yang sama di setiap slaid tanpa kiasan.",
      bestFor: "Pelajar yang perlukan struktur boleh jangka & bahasa literal.",
    },
    audio_lesson: {
      title: "Pelajaran Audio Berjeda",
      subtitle: "Skrip cerita dengan [PAUSE] + pemain",
      context: "Menukar nota kepada skrip audio tenang dengan jeda bernafas & pemain suara terbina dalam.",
      bestFor: "Ulang kaji tanpa melihat skrin, pelajar auditori & disleksia.",
    },
    quiz: {
      title: "Kuiz Tanpa Tekanan",
      subtitle: "Mudah→sukar dengan petunjuk mesra",
      context: "5 soalan latihan lembut dari mudah ke sukar dengan petunjuk pilihan & penerangan menggalakkan.",
      bestFor: "Semakan kendiri bina keyakinan tanpa markah menekan.",
    },
    worksheet: {
      title: "Lembaran Kerja Adaptif",
      subtitle: "Bank perkataan & bimbingan cetak",
      context: "Lembaran isi tempat kosong sedia cetak lengkap dengan Bank Perkataan & Kunci Jawapan boleh sorok.",
      bestFor: "Latihan kelas, bimbingan langkah demi langkah & kerja rumah.",
    },
    screen_reader_pack: {
      title: "Pek Buta / Rabun",
      subtitle: "WCAG AAA, deskripsi audio & teks Braille",
      context: "Menyusun nota dengan tajuk semantik, deskripsi audio visual, analogi sentuhan & teks Braille.",
      bestFor: "Pengguna pembaca skrin (NVDA/VoiceOver) & paparan Braille.",
    },
    deaf_visual_pack: {
      title: "Pek Visual Pekak / DHH",
      subtitle: "Tanpa audio, sari kata & glos BIM",
      context: "Kad visual 100% tanpa bunyi lengkap dengan lencana nada, sari kata, suku kata & petunjuk isyarat BIM.",
      bestFor: "Pelajar pekak, kurang pendengaran & APD.",
    },
    aac_board: {
      title: "Papan AAC Interaktif",
      subtitle: "Jubin Teras+Pinggir → Suara/Sembang",
      context: "Papan komunikasi sentuh berkod warna yang membina ayat untuk disebut atau dihantar terus ke sembang.",
      bestFor: "Pelajar tanpa pertuturan atau yang lebih selesa menekan jubin.",
    },
    cra_breakdown: {
      title: "Pecahan Langkah CRA",
      subtitle: "Konkrit → Visual → Formula Abstrak",
      context: "Menerangkan konsep sukar dalam 3 tahap: objek harian → rajah visual → formula sebenar.",
      bestFor: "Matematik, sains, pengaturcaraan & diskalkulia.",
    },
    dual_coded_flashcards: {
      title: "Kad Imbas Dwi-Kod",
      subtitle: "Kad pusing tanpa menulis + tahap yakin",
      context: "Kad pusing interaktif dengan ikon visual, petua ingatan & penanda Faham / Ulang Semula.",
      bestFor: "Ulang kaji aktif tanpa keletihan menulis (disgrafia/ADHD).",
    },
    literacy_decoder: {
      title: "Penyahkod Literasi Berstruktur",
      subtitle: "Suku kata, fonik & kata dasar",
      context: "Memecahkan istilah sukar kepada suku kata, panduan sebutan, kata dasar & maksud mudah.",
      bestFor: "Kosa kata teknikal, bahasa kedua & disleksia.",
    },
    visual_schedule: {
      title: "Jadual Belajar Visual",
      subtitle: "Langkah teratur & masa rehat boleh tanda",
      context: "Menjadikan bab kepada senarai semak bermasa lengkap dengan blok rehat supaya tidak keliru.",
      bestFor: "Sukar memulakan belajar, autisme & ADHD.",
    },
  },
  zh: {
    adhd_slides: {
      title: "ADHD 专注幻灯片",
      subtitle: "每页 1 个重点、计时器与专注提问",
      context: "将笔记拆分为彩色分块幻灯片，每页最多 3 条短要点、迷你计时器和专注问题。",
      bestFor: "注意力易分散、复习冲刺与视觉型学习者。",
    },
    dyslexia_slides: {
      title: "阅读障碍易读幻灯片",
      subtitle: "BDA 宽间距、柔和底色与关键词",
      context: "柔和低眩光排版、大行距、短句、高亮关键词与每页阅读提示。",
      bestFor: "文字密集的章节与容易视觉疲劳的读者。",
    },
    autism_slides: {
      title: "自闭症结构化幻灯片",
      subtitle: "统一模板、直白无歧义表达",
      context: "每页固定使用“是什么 → 细节 → 为什么重要”结构，零比喻零突兀变化。",
      bestFor: "需要高度可预测结构与直白表达的学习者。",
    },
    audio_lesson: {
      title: "分段停顿音频课",
      subtitle: "带 [PAUSE] 提示的故事脚本与播放器",
      context: "将笔记改写为带呼吸停顿的温和口语脚本，并内置浏览器语音播放器。",
      bestFor: "不看屏幕听学、听觉型与阅读障碍学习者。",
    },
    quiz: {
      title: "低压力小测验",
      subtitle: "由易到难、附提示与鼓励反馈",
      context: "生成 5 道由易到难的温和练习题，附可选提示与鼓励性解析。",
      bestFor: "无焦虑自我检测与建立学习信心。",
    },
    worksheet: {
      title: "自适应练习单",
      subtitle: "词库提示与可打印支架",
      context: "可打印的填空与简答练习单，配词库提示与可折叠参考答案。",
      bestFor: "课堂讲义、分步练习与课后作业。",
    },
    screen_reader_pack: {
      title: "盲人 / 视障读屏包",
      subtitle: "WCAG AAA、语音描述与盲文纯文本",
      context: "包含语义化标题、视觉语音描述、触觉类比与可复制盲文纯文本。",
      bestFor: "使用 NVDA / VoiceOver 或盲文点显器的学习者。",
    },
    deaf_visual_pack: {
      title: "聋人 / 听障视觉包",
      subtitle: "零音频、增强字幕与手语词汇提示",
      context: "100% 无需音频的视觉卡片，附语气标签、音节拆分与手语/指拼提示。",
      bestFor: "聋人、听障与听觉处理障碍（APD）学习者。",
    },
    aac_board: {
      title: "交互式 AAC 沟通板",
      subtitle: "核心词+课程词贴片 → 朗读/发消息",
      context: "色彩编码的点选沟通板，点按词块即可拼句朗读或直接发送到 Ilm 聊天。",
      bestFor: "无口语学习者或偏好点击交流的使用者。",
    },
    cra_breakdown: {
      title: "CRA 数学分步拆解",
      subtitle: "具象 → 图示 → 抽象公式",
      context: "分三步理解难点：生活实物 → 简洁图示 → 正式公式与例题。",
      bestFor: "数学、理科、编程与计算障碍学习者。",
    },
    dual_coded_flashcards: {
      title: "双编码免书写闪卡",
      subtitle: "翻转卡片 + 掌握度自评",
      context: "配表情符号与视觉锚点的翻转卡片，可标记“已掌握 / 待复习”。",
      bestFor: "免手写高效回忆（书写障碍 / ADHD）。",
    },
    literacy_decoder: {
      title: "结构化识字解码器",
      subtitle: "音节拆分、拼读与词根",
      context: "将复杂术语拆解为音节、发音提示、词根解析与通俗定义。",
      bestFor: "专业术语、多语言学习者与阅读障碍。",
    },
    visual_schedule: {
      title: "可视化学习日程表",
      subtitle: "可勾选步骤与休息计时",
      context: "把整章拆成带休息区块的可勾选定时清单，随时知道下一步做什么。",
      bestFor: "启动困难、时间盲区、自闭症与 ADHD。",
    },
  },
  ta: {
    adhd_slides: {
      title: "ADHD கவன ஸ்லைடுகள்",
      subtitle: "1 கருத்து/ஸ்லைடு, டைமர் & கேள்வி",
      context: "குறிப்புகளை சிறிய ஸ்லைடுகளாகப் பிரித்து டைமர் & கவனக் கேள்வி சேர்க்கிறது.",
      bestFor: "குறைந்த கவன நேரம் & காட்சி கற்பவர்கள்.",
    },
    dyslexia_slides: {
      title: "டிஸ்லெக்சியா எளிய ஸ்லைடுகள்",
      subtitle: "BDA இடைவெளி & முக்கிய சொல்",
      context: "அகல இடைவெளி, மென்மையான நிறம் & முக்கிய சொல் குறிப்புகளுடன்.",
      bestFor: "அதிக உரை கொண்ட பாடங்கள்.",
    },
    autism_slides: {
      title: "ஆட்டிசம் அமைதி ஸ்லைடுகள்",
      subtitle: "ஒரே அமைப்பு, நேரடி மொழி",
      context: "ஒவ்வொரு ஸ்லைடிலும் ஒரே எளிய அமைப்பும் நேரடி விளக்கமும்.",
      bestFor: "கணிக்கக்கூடிய அமைப்பை விரும்புபவர்கள்.",
    },
    audio_lesson: {
      title: "இடைநிறுத்த ஆடியோ பாடம்",
      subtitle: "[PAUSE] குறிப்புடன் கதை + பிளேயர்",
      context: "இடைவெளியுடன் அமைதியான ஆடியோ உரையும் உலாவி பிளேயரும்.",
      bestFor: "கேட்டுக் கற்பவர்கள் & டிஸ்லெக்சியா.",
    },
    quiz: {
      title: "அழுத்தமில்லா வினாடி வினா",
      subtitle: "எளியது→கடினம், குறிப்புடன்",
      context: "5 எளிய பயிற்சிக் கேள்விகள் மற்றும் ஊக்கமளிக்கும் விளக்கங்கள்.",
      bestFor: "அச்சமின்றி சுய சரிபார்ப்பு.",
    },
    worksheet: {
      title: "பயிற்சித் தாள்",
      subtitle: "சொல் வங்கி & அச்சிடக்கூடிய உதவி",
      context: "சொல் வங்கி மற்றும் மறைக்கக்கூடிய விடைகளுடன் அச்சிடக்கூடிய தாள்.",
      bestFor: "வகுப்பு மற்றும் வீட்டுப் பயிற்சி.",
    },
    screen_reader_pack: {
      title: "பார்வையற்றோர் தொகுப்பு",
      subtitle: "WCAG AAA, ஆடியோ விவரம் & பிரெயில்",
      context: "ஆடியோ விவரம், தொட்டுணரும் உதாரணம் & பிரெயில் உரை.",
      bestFor: "திரை வாசிப்பான் & பிரெயில் பயனர்கள்.",
    },
    deaf_visual_pack: {
      title: "காதுகேளாதோர் காட்சித் தொகுப்பு",
      subtitle: "ஆடியோ இல்லை, தலைப்புகள் & சைகை குறிப்பு",
      context: "100% காட்சி அட்டைகள், அசைப் பிரிப்பு & சைகை குறிப்புகள்.",
      bestFor: "காதுகேளாதோர் மற்றும் APD கற்பவர்கள்.",
    },
    aac_board: {
      title: "AAC பலகை",
      subtitle: "சொல் அட்டைகள் → குரல்/உரையாடல்",
      context: "சொல் அட்டைகளைத் தட்டி குரல் அல்லது உரையாடலுக்கு அனுப்பலாம்.",
      bestFor: "பேசாதோர் அல்லது தட்டித் தொடர்பு கொள்பவர்கள்.",
    },
    cra_breakdown: {
      title: "CRA கணித படிகள்",
      subtitle: "உருவ → படம் → சூத்திரம்",
      context: "3 நிலைகளில் கடினமான சூத்திரங்களை எளிதாக்குகிறது.",
      bestFor: "கணிதம் & அறிவியல் சிரமங்கள்.",
    },
    dual_coded_flashcards: {
      title: "இரட்டை-குறியீடு ஃப்ளாஷ்கார்ட்",
      subtitle: "எழுதாமல் திருப்பும் அட்டைகள்",
      context: "படக் குறிப்பு மற்றும் நினைவாற்றல் உதவி கொண்ட திருப்பும் அட்டைகள்.",
      bestFor: "எழுத்து சோர்வின்றி மீள்பார்வை.",
    },
    literacy_decoder: {
      title: "எழுத்துப் பிரிப்பு உதவியாளர்",
      subtitle: "அசைப் பிரிப்பு & வேர்ச்சொல்",
      context: "கடின சொற்களை அசைகள், உச்சரிப்பு & எளிய அர்த்தமாகப் பிரிக்கிறது.",
      bestFor: "புதிய கலைச்சொற்கள் & டிஸ்லெக்சியா.",
    },
    visual_schedule: {
      title: "காட்சிப் படிப்பு அட்டவணை",
      subtitle: "சரிபார்க்கக்கூடிய படிகள் & ஓய்வு",
      context: "நேரக் குறிப்பு மற்றும் ஓய்வு நேரத்துடன் கூடிய பட்டியல்.",
      bestFor: "தொடங்கத் தயக்கம், ஆட்டிசம் & ADHD.",
    },
  },
  rojak: {
    adhd_slides: {
      title: "Slide Fokus ADHD",
      subtitle: "1 idea satu page & timer",
      context: "Potong nota jadi slide warna-warna — 3 poin pendek je, ada timer dengan 1 soalan.",
      bestFor: "Cepat hilang fokus atau nak ulang kaji cepat.",
    },
    dyslexia_slides: {
      title: "Slide Senang Baca",
      subtitle: "Jarak luas & warna lembut",
      context: "Slide tak silau, ayat pendek-pendek & highlight kata penting kat setiap page.",
      bestFor: "Bab teks panjang & mata cepat penat.",
    },
    autism_slides: {
      title: "Slide Tenang Autisme",
      subtitle: "Susunan sama & ayat direct",
      context: "Semua slide sama je (Apa → Detail → Kenapa Penting) — takde ayat pelik-pelik.",
      bestFor: "Suka susunan tetap & ayat terus-terang.",
    },
    audio_lesson: {
      title: "Pelajaran Suara",
      subtitle: "Cerita santai + pause",
      context: "Tukar nota jadi cerita suara santai yang ada berhenti kejap bagi otak hadam.",
      bestFor: "Malas tengok skrin, suka dengar, atau mata penat.",
    },
    quiz: {
      title: "Kuiz Santai",
      subtitle: "Senang ke susah + hint",
      context: "5 soalan senang-senang ada hint & penerangan baik — tak stress langsung.",
      bestFor: "Test diri sendiri tanpa takut salah.",
    },
    worksheet: {
      title: "Lembaran Latihan",
      subtitle: "Ada pilihan kata & jawapan",
      context: "Kertas isi tempat kosong siap print, ada kotak kata & jawapan boleh sorok.",
      bestFor: "Latihan kelas & kerja rumah.",
    },
    screen_reader_pack: {
      title: "Pek Buta / Rabun",
      subtitle: "Suara jelas & teks Braille",
      context: "Tajuk teratur, cerita apa gambar tunjuk & teks siap untuk guna Braille.",
      bestFor: "Guna pembaca skrin atau Braille.",
    },
    deaf_visual_pack: {
      title: "Pek Gambar Pekak",
      subtitle: "Tak payah bunyi + hint BIM",
      context: "Kad gambar 100% tanpa audio, ada sari kata jelas & hint isyarat BIM.",
      bestFor: "Pekak, kurang dengar & APD.",
    },
    aac_board: {
      title: "Papan Tekan AAC",
      subtitle: "Tekan kotak → Cakap / Chat",
      context: "Kotak kata warna-warna — tekan je terus bunyi atau hantar masuk chat Ilm.",
      bestFor: "Tak cakap atau penat nak taip.",
    },
    cra_breakdown: {
      title: "Step Math CRA",
      subtitle: "Barang → Gambar → Formula",
      context: "Ajar benda susah 3 step: barang harian dulu, pastu gambar, baru formula.",
      bestFor: "Math, sains, coding & susah faham nombor.",
    },
    dual_coded_flashcards: {
      title: "Kad Imbas Flip",
      subtitle: "Tak payah tulis langsung",
      context: "Kad tekan-pusing ada emoji & tip ingat, boleh tanda Dah Faham / Ulang Lagi.",
      bestFor: "Ingat fakta tanpa lenguh tangan menulis.",
    },
    literacy_decoder: {
      title: "Pecah Kata Susah",
      subtitle: "Suku kata & cara sebut",
      context: "Potong perkataan panjang jadi suku kata senang, cara baca & maksud ringkas.",
      bestFor: "Istilah susah & senang baca.",
    },
    visual_schedule: {
      title: "Jadual Study",
      subtitle: "Step boleh tanda + rehat",
      context: "Jadikan satu bab jadi senarai pendek siap masa rehat — senang nak mula!",
      bestFor: "Blur nak mula mana & cepat hilang masa.",
    },
  },
};

export function getLocalizedNeeds(lang: Language): NeedMeta[] {
  const tMap = NEED_TRANSLATIONS[lang];
  if (!tMap) return ACCESSIBILITY_NEEDS;
  return ACCESSIBILITY_NEEDS.map((n) => {
    const tr = tMap[n.id];
    return tr ? { ...n, ...tr } : n;
  });
}

export function getLocalizedMethods(lang: Language): LearningMethodDef[] {
  const tMap = METHOD_TRANSLATIONS[lang];
  if (!tMap) return LEARNING_METHODS;
  return LEARNING_METHODS.map((m) => {
    const tr = tMap[m.id];
    return tr ? { ...m, ...tr } : m;
  });
}

export function recommendMethodsForNeeds(
  needs: AccessibilityNeed[],
  lang: Language = "en"
): {
  recommendedIds: LearningMethodId[];
  rationale: string;
} {
  const methods = getLocalizedMethods(lang);
  if (!needs.length) {
    const starterByLang: Record<Language, string> = {
      en: "Universal UDL starter bundle covering visual chunking, audio narration, and low-stress retrieval practice.",
      ms: "Pakej permulaan UDL merangkumi pecahan visual, narasi audio, dan latihan imbasan tanpa tekanan.",
      zh: "通用 UDL 入门组合：涵盖视觉分块、音频讲解与低压力回顾练习。",
      ta: "காட்சிப் பிரிப்பு, ஆடியோ விளக்கம் மற்றும் அழுத்தமில்லா பயிற்சியை உள்ளடக்கிய பொதுவான UDL தொகுப்பு.",
      rojak: "Pakej mula senang: ada slide ringkas, suara bacaan, dengan kuiz santai.",
    };
    return {
      recommendedIds: ["adhd_slides", "audio_lesson", "quiz"],
      rationale: starterByLang[lang] ?? starterByLang.en,
    };
  }

  const scored = methods
    .map((m) => {
      const overlap = m.targetNeeds.filter((t) => needs.includes(t)).length;
      const tierBonus = m.tier === 2 && overlap > 0 ? 1.5 : m.tier === 1 && overlap > 0 ? 0.5 : 0;
      return { id: m.id, score: overlap * 2 + tierBonus, title: m.title, citation: m.citation };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const recommendedIds = scored.slice(0, 5).map((x) => x.id);
  const topNotes = scored
    .slice(0, 3)
    .map((x) => `${x.title} [${x.citation}]`)
    .join(", ");

  const prefixByLang: Record<Language, string> = {
    en: `Best comorbidity-aware matches for selected traits: ${topNotes}.`,
    ms: `Padanan terbaik untuk keperluan yang dipilih: ${topNotes}.`,
    zh: `针对所选特征的最佳组合推荐：${topNotes}。`,
    ta: `தேர்ந்தெடுக்கப்பட்ட தேவைகளுக்கான சிறந்த பொருத்தங்கள்: ${topNotes}.`,
    rojak: `Yang paling kena dengan pilihan you: ${topNotes}.`,
  };

  return {
    recommendedIds,
    rationale: prefixByLang[lang] ?? prefixByLang.en,
  };
}
