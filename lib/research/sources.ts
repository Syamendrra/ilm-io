import type { LearningMethodId } from "@/lib/pipeline/recommender";
import type { AccessibilityNeed } from "@/lib/store/types";

export interface ResearchLink {
  label: string;
  organization: string;
  url: string;
}

export interface TraitResearchEntry {
  needId: AccessibilityNeed;
  kbAnchor: string;
  researchSummary: string;
  designApplication: string;
  formatIds: LearningMethodId[];
  sources: ResearchLink[];
}

export interface FormatResearchEntry {
  methodId: LearningMethodId;
  kbAnchor: string;
  evidencePrinciple: string;
  researchSummary: string;
  sources: ResearchLink[];
}

const LINKS = {
  w3cCoga: {
    label: "Making Content Usable for People with Cognitive & Learning Disabilities",
    organization: "W3C COGA",
    url: "https://www.w3.org/TR/coga-usable/",
  },
  wcag22: {
    label: "Web Content Accessibility Guidelines (WCAG) 2.2",
    organization: "W3C WAI",
    url: "https://www.w3.org/TR/WCAG22/",
  },
  waiAudioDesc: {
    label: "Description of Visual Information (Audio Descriptions)",
    organization: "W3C WAI",
    url: "https://www.w3.org/WAI/media/av/description/",
  },
  waiCaptions: {
    label: "Captions / Subtitles Accessibility Guide",
    organization: "W3C WAI",
    url: "https://www.w3.org/WAI/media/av/captions/",
  },
  castUdl: {
    label: "Universal Design for Learning (UDL) Guidelines 3.0",
    organization: "CAST",
    url: "https://udlguidelines.cast.org/",
  },
  bdaStyle: {
    label: "Dyslexia Friendly Style Guide",
    organization: "British Dyslexia Association",
    url: "https://www.bdadyslexia.org.uk/advice/employers/creating-a-dyslexia-friendly-workplace/dyslexia-friendly-style-guide",
  },
  idaStructured: {
    label: "Structured Literacy: Effective Instruction for Dyslexia",
    organization: "International Dyslexia Association",
    url: "https://dyslexiaida.org/structured-literacy-effective-instruction-for-students-with-dyslexia-and-related-reading-difficulties/",
  },
  retrievalPractice: {
    label: "Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention",
    organization: "Roediger & Karpicke (2006)",
    url: "https://doi.org/10.1111/j.1467-9280.2006.01693.x",
  },
  mayerMultimedia: {
    label: "Multimedia Learning (Dual Coding & Cognitive Load)",
    organization: "Richard E. Mayer (Cambridge)",
    url: "https://doi.org/10.1017/9781316941355",
  },
  chaddClassroom: {
    label: "Classroom Accommodations for ADHD",
    organization: "CHADD",
    url: "https://chadd.org/for-educators/classroom-accommodations/",
  },
  nasCommunication: {
    label: "Communication & Predictable Structure Guidance",
    organization: "National Autistic Society",
    url: "https://www.autism.org.uk/advice-and-guidance/topics/communication",
  },
  iesCra: {
    label: "Assisting Students Struggling with Mathematics (CRA Practice Guide)",
    organization: "IES / What Works Clearinghouse",
    url: "https://ies.ed.gov/ncee/wwc/PracticeGuide/26",
  },
  understoodDysgraphia: {
    label: "Classroom Accommodations for Dysgraphia",
    organization: "Understood.org",
    url: "https://www.understood.org/en/articles/classroom-accommodations-for-dysgraphia",
  },
  ashaApd: {
    label: "Central Auditory Processing Disorder (CAPD) Practice Portal",
    organization: "ASHA",
    url: "https://www.asha.org/practice-portal/clinical-topics/central-auditory-processing-disorder/",
  },
  ashaAac: {
    label: "Augmentative and Alternative Communication (AAC) Practice Portal",
    organization: "ASHA",
    url: "https://www.asha.org/practice-portal/clinical-topics/augmentative-and-alternative-communication/",
  },
  mfdBim: {
    label: "Bahasa Isyarat Malaysia (BIM) & Deaf Education Resources",
    organization: "Malaysian Federation of the Deaf",
    url: "https://www.mfd.org.my/",
  },
  moeInclusive: {
    label: "Inclusive Education Program (PPI) & Policy Portal",
    organization: "Ministry of Education Malaysia",
    url: "https://www.moe.gov.my/",
  },
} satisfies Record<string, ResearchLink>;

export const TRAIT_RESEARCH: TraitResearchEntry[] = [
  {
    needId: "adhd",
    kbAnchor: "KB-COGA §2, §4",
    researchSummary:
      "Breaking assignments into shorter, clearly timed steps with active check-ins reduces sustained-attention drift and working-memory overload compared to long undifferentiated reading blocks.",
    designApplication:
      "One concept per slide, max 3 short bullets, 2–5 minute focus timers, checkable visual schedules, and low-stress retrieval prompts.",
    formatIds: ["adhd_slides", "visual_schedule", "quiz", "audio_lesson"],
    sources: [LINKS.chaddClassroom, LINKS.w3cCoga, LINKS.castUdl],
  },
  {
    needId: "dyslexia",
    kbAnchor: "KB-PEDAGOGY §2",
    researchSummary:
      "Explicit, systematic instruction in phonology, syllable patterns, and morphology — paired with generous line/letter spacing, low-glare backgrounds, and audio narration — separates decoding effort from comprehension.",
    designApplication:
      "BDA-inspired spacing, warm low-glare cream themes, OpenDyslexic toggle, syllable/root decoder, Bionic Reading, and natural Neural TTS playback.",
    formatIds: ["dyslexia_slides", "literacy_decoder", "audio_lesson", "worksheet"],
    sources: [LINKS.bdaStyle, LINKS.idaStructured, LINKS.w3cCoga],
  },
  {
    needId: "autism",
    kbAnchor: "KB-PEDAGOGY §3",
    researchSummary:
      "Clear, literal language free of confusing idioms — combined with consistent layouts and predictable visual schedules — lowers cognitive friction and transition anxiety for many autistic learners.",
    designApplication:
      "Identical What → Details → Why It Matters slide structure, explicit step checklists with breaks, literal phrasing, and optional AAC communication tiles.",
    formatIds: ["autism_slides", "visual_schedule", "aac_board", "worksheet"],
    sources: [LINKS.nasCommunication, LINKS.w3cCoga, LINKS.castUdl],
  },
  {
    needId: "dyscalculia",
    kbAnchor: "KB-UNIVERSAL §5",
    researchSummary:
      "Systematic math intervention reviews recommend grounding abstract formulas in Concrete real-world representations first, then visual diagrams, before introducing formal symbols (CRA progression).",
    designApplication:
      "3-stage interactive CRA stepper connecting everyday objects → visual representations → worked symbolic steps.",
    formatIds: ["cra_breakdown", "visual_schedule", "quiz"],
    sources: [LINKS.iesCra, LINKS.castUdl, LINKS.w3cCoga],
  },
  {
    needId: "dysgraphia",
    kbAnchor: "KB-UNIVERSAL §4",
    researchSummary:
      "When learners can demonstrate recall orally, by selecting options, or with visual organizers instead of handwriting long notes, assessment reflects true subject mastery rather than graphomotor fatigue.",
    designApplication:
      "Zero-writing flip flashcards with confidence tags, tap-to-answer quizzes, audio lessons, and checkable visual study schedules.",
    formatIds: ["dual_coded_flashcards", "quiz", "visual_schedule"],
    sources: [LINKS.understoodDysgraphia, LINKS.retrievalPractice, LINKS.castUdl],
  },
  {
    needId: "apd",
    kbAnchor: "KB-UNIVERSAL §2",
    researchSummary:
      "Classroom guidance for Auditory Processing Disorder emphasizes pairing spoken explanations with clear visual supports, written captions, slower pacing, and structured pauses so learners do not miss rapid speech.",
    designApplication:
      "Zero-audio visual lesson cards, enhanced captions, dual-coded flashcards, and paced audio scripts with explicit [PAUSE] cues.",
    formatIds: ["deaf_visual_pack", "dual_coded_flashcards", "audio_lesson"],
    sources: [LINKS.ashaApd, LINKS.waiCaptions, LINKS.mayerMultimedia],
  },
  {
    needId: "blind_vi",
    kbAnchor: "KB-UNIVERSAL §1",
    researchSummary:
      "Accessible digital content for blind and low-vision learners relies on clean linear heading hierarchy, explicit audio descriptions of visual diagrams, tactile analogies, and Braille-ready plain text.",
    designApplication:
      "WCAG AAA high-contrast theme, semantic screen-reader pack, verbose visual Audio Descriptions, natural multilingual Neural TTS, and copyable Braille text.",
    formatIds: ["screen_reader_pack", "audio_lesson", "quiz"],
    sources: [LINKS.wcag22, LINKS.waiAudioDesc, LINKS.castUdl],
  },
  {
    needId: "deaf_dhh",
    kbAnchor: "KB-UNIVERSAL §2",
    researchSummary:
      "Visual-first instructional materials with accurate captions, paralinguistic tone cues, reduced visual dispersion, and sign-language vocabulary glossing improve access for Deaf and hard-of-hearing learners.",
    designApplication:
      "100% zero-audio visual step cards, tone badges, syllable breakdowns, and BIM/fingerspell concept hints (complements live interpreters).",
    formatIds: ["deaf_visual_pack", "literacy_decoder", "dyslexia_slides"],
    sources: [LINKS.waiCaptions, LINKS.mfdBim, LINKS.moeInclusive],
  },
  {
    needId: "nonspeaking_aac",
    kbAnchor: "KB-UNIVERSAL §3",
    researchSummary:
      "AAC research highlights combining high-frequency core words with lesson-specific fringe vocabulary so non-speaking learners can express full academic thoughts rather than passive yes/no replies.",
    designApplication:
      "Color-coded Fitzgerald Key Core + Academic Fringe interactive board with natural speech output and one-tap send straight into Ilm Chat.",
    formatIds: ["aac_board", "autism_slides", "visual_schedule"],
    sources: [LINKS.ashaAac, LINKS.castUdl, LINKS.w3cCoga],
  },
];

export const FORMAT_RESEARCH: FormatResearchEntry[] = [
  {
    methodId: "adhd_slides",
    kbAnchor: "KB-PEDAGOGY §1",
    evidencePrinciple: "Micro-Chunking & Timed Recall",
    researchSummary:
      "Chunking information into one focused idea per slide with short action bullets and built-in timers aligns with classroom ADHD guidance and reduces cognitive overload.",
    sources: [LINKS.chaddClassroom, LINKS.w3cCoga],
  },
  {
    methodId: "dyslexia_slides",
    kbAnchor: "KB-PEDAGOGY §2",
    evidencePrinciple: "BDA Readability & Low Glare",
    researchSummary:
      "Using sans-serif spacing, short left-aligned lines, warm tinted backgrounds, and clear key phrases follows British Dyslexia Association readability recommendations.",
    sources: [LINKS.bdaStyle, LINKS.w3cCoga],
  },
  {
    methodId: "autism_slides",
    kbAnchor: "KB-PEDAGOGY §3",
    evidencePrinciple: "Predictable Structure & Literal Text",
    researchSummary:
      "Repeating the exact same layout and avoiding figurative idioms helps learners know what to expect on every slide and lowers sensory clutter.",
    sources: [LINKS.nasCommunication, LINKS.w3cCoga],
  },
  {
    methodId: "audio_lesson",
    kbAnchor: "KB-COGA §6",
    evidencePrinciple: "Multimodal Audio & Paced Pauses",
    researchSummary:
      "Pairing spoken narratives with structured pauses supports eyes-free revision, auditory learners, blind/low-vision users, and learners with decoding fatigue.",
    sources: [LINKS.castUdl, LINKS.mayerMultimedia],
  },
  {
    methodId: "quiz",
    kbAnchor: "KB-UNIVERSAL §4",
    evidencePrinciple: "Low-Stakes Retrieval Practice",
    researchSummary:
      "Frequent, low-pressure memory checks with explanatory feedback produce stronger long-term retention than passive re-reading alone.",
    sources: [LINKS.retrievalPractice, LINKS.castUdl],
  },
  {
    methodId: "worksheet",
    kbAnchor: "KB-KSSM-OKU §3",
    evidencePrinciple: "Scaffolded Practice & Word Banks",
    researchSummary:
      "Providing word banks, clear prompts, and structured fill-in blanks lowers working-memory demand so students focus on core concepts during guided practice.",
    sources: [LINKS.moeInclusive, LINKS.castUdl],
  },
  {
    methodId: "screen_reader_pack",
    kbAnchor: "KB-UNIVERSAL §1",
    evidencePrinciple: "WCAG Semantic HTML + Audio Descriptions",
    researchSummary:
      "Linear heading structures, descriptive narration of visual concepts, and Braille-ready plain text make study materials accessible to assistive screen readers.",
    sources: [LINKS.wcag22, LINKS.waiAudioDesc],
  },
  {
    methodId: "deaf_visual_pack",
    kbAnchor: "KB-UNIVERSAL §2",
    evidencePrinciple: "Zero-Audio Visual Access & Enhanced Captions",
    researchSummary:
      "Self-contained visual cards with contextual tone labels and sign/fingerspell cues support Deaf, hard-of-hearing, and APD learners without audio dependency.",
    sources: [LINKS.waiCaptions, LINKS.mfdBim, LINKS.ashaApd],
  },
  {
    methodId: "aac_board",
    kbAnchor: "KB-UNIVERSAL §3",
    evidencePrinciple: "Core + Fringe AAC Vocabulary Modeling",
    researchSummary:
      "Grouping core words alongside subject-specific academic fringe tiles lets AAC users build meaningful sentences and actively participate in learning dialogues.",
    sources: [LINKS.ashaAac, LINKS.castUdl],
  },
  {
    methodId: "cra_breakdown",
    kbAnchor: "KB-UNIVERSAL §5",
    evidencePrinciple: "Concrete → Representational → Abstract",
    researchSummary:
      "Sequencing instruction from tangible real-world analogies to visual models and finally abstract notation is strongly supported for struggling math learners.",
    sources: [LINKS.iesCra, LINKS.mayerMultimedia],
  },
  {
    methodId: "dual_coded_flashcards",
    kbAnchor: "KB-UNIVERSAL §4",
    evidencePrinciple: "Dual Coding + Active Recall",
    researchSummary:
      "Combining concise verbal cues with visual anchors builds two memory pathways while eliminating handwriting barriers for dysgraphia and executive-function fatigue.",
    sources: [LINKS.mayerMultimedia, LINKS.retrievalPractice, LINKS.understoodDysgraphia],
  },
  {
    methodId: "literacy_decoder",
    kbAnchor: "KB-KSSM-OKU §2",
    evidencePrinciple: "Structured Literacy (Phonics & Morphology)",
    researchSummary:
      "Explicitly unpacking syllables, pronunciation patterns, and word roots accelerates decoding and academic vocabulary mastery for dyslexic and multilingual learners.",
    sources: [LINKS.idaStructured, LINKS.bdaStyle],
  },
  {
    methodId: "visual_schedule",
    kbAnchor: "KB-COGA §4",
    evidencePrinciple: "Executive Function & Visual Timetables",
    researchSummary:
      "Visible, checkable step sequences with planned break blocks reduce task-initiation overwhelm and support independent self-regulation.",
    sources: [LINKS.w3cCoga, LINKS.nasCommunication],
  },
];
