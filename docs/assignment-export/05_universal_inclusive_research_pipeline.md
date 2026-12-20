# 05 — Universal Inclusive Learning Research & 3-Tier Pipeline

## 1. Review of Legacy `ilm.io` v2.0 Learning Methods
`ilm.io` v2 successfully covered **neurodivergent text/slide/audio formats** (ADHD Focus Slides, Dyslexia Easy-Read, Autism Literal Slides, Audio Narrative, Worksheet, Quiz), **but left major accessibility gaps**:
- No support for **Blind / Low-Vision (BVI)** learners (no semantic ARIA landmark pack, no verbose diagram Audio Descriptions, no Braille-ready plain text export).
- No support for **Deaf / Hard-of-Hearing (DHH)** or **Auditory Processing Disorder (APD)** learners (no zero-audio visual-first pack, no enhanced paralinguistic captions, no BIM/ASL gloss & Visual Phonics cards).
- No support for **Non-Speaking / Minimally Speaking (AAC)** learners (no symbol communication board, forcing typing to interact with the AI chat!).
- Limited support for **Dyscalculia** (no CRA step breakdown), **Dysgraphia** (no zero-writing retrieval flashcards), **Severe Dyslexia** (no Structured Literacy syllable/phonics decoder), or **Executive Function** (no interactive visual timetable).
- UI font size started at small browser defaults with only 3 coarse buttons and only 2 themes.

## 2. Research Literature Synthesis (2024–2026)

| Learner Group | Evidence-Based Strategy | Key Mechanism | Reference Anchors |
|---|---|---|---|
| **Universal Core (All Learners)** | **UDL + Dual Coding + Retrieval Practice** | Multiple representations reduce cognitive load; active recall builds durable memory. | CAST UDL; Paivio Dual Coding; Roediger & Karpicke |
| **ADHD** | Micro-chunking (1 idea/slide), active verbs, 2–5 min timers, focus hooks | Offsets sustained-attention drift & working memory bottlenecks. | 2024–2026 ADHD digital/EF reviews; W3C COGA §2, §4 |
| **Dyslexia** | Structured Literacy (phonics, syllables, morphology), BDA spacing, warm tint, TTS | Separates decoding barrier from content comprehension. | BDA Style Guide; Structured Literacy meta-analyses |
| **Autism Spectrum (ASD)** | Identical slide layout, strictly literal phrasing, visual schedules, low clutter | Reduces sensory overload and transition anxiety. | W3C COGA §3, §5; Autism EF literature |
| **Dyscalculia** | **CRA** (Concrete → Representational → Abstract) | Grounds abstract formulas in tangible everyday models first. | 2025 Dyscalculia numeracy systematic reviews |
| **Dysgraphia / EF** | Zero-writing dual-coded flashcards, tap/audio recall, checklists | Decouples memory assessment from graphomotor handwriting pain. | Dysgraphia AT & self-regulation studies |
| **Auditory Processing (APD)** | Visual-first dual captions, slow TTS, `[PAUSE]` cues | Prevents listening fatigue from rapid spoken speech. | APD multimodal classroom research |
| **Blind / Low-Vision (BVI)** | WCAG AAA linear semantics, verbose **Audio Descriptions**, tactile analogies, Braille plain text | Makes spatial/STEM concepts non-visually navigable. | WCAG 2.2 AAA; Audio-Tactile Graphics (ATG) studies |
| **Deaf / Hard-of-Hearing (DHH)** | Zero audio dependency, reduced visual dispersion, enhanced captions `[TONE]`, **BiBi/BIM** gloss & Visual Phonics | Supports native visual language processing without split gaze overload. | BiBi / BIM / ASL education & enhanced captioning research |
| **Non-Speaking (AAC)** | **Core + Academic Fringe** board (Fitzgerald Key colors), Aided Language Stimulation, TTS + direct AI chat send | Gives active academic voice instead of passive `yes/no` isolation. | AAC Peer/Modeling & Core-Vocabulary syntheses |

## 3. Re-Engineered 3-Tier Universal Pipeline (`ilm.io` v2 — 13 Formats)

- **Tier 1 — Universal High-Impact Core (Broadest Reach):**
  1. `adhd_slides` (.pptx)
  2. `dyslexia_slides` (.pptx)
  3. `autism_slides` (.pptx)
  4. `audio_lesson` (paced script + Web Speech player)
  5. `quiz` (low-stress retrieval practice)
  6. `worksheet` (word-bank printable scaffold)
- **Tier 2 — Sensory & Communication Access:**
  7. `screen_reader_pack` (Blind/VI WCAG AAA HTML + verbose Audio Descriptions + Braille-ready plain text)
  8. `deaf_visual_pack` (Deaf/DHH/APD zero-audio visual cards + enhanced captions + BIM/ASL gloss & Visual Phonics)
  9. `aac_board` (Interactive Fitzgerald-Key Core + Academic Fringe board that speaks aloud **and** sends sentences straight to Ilm Chat)
- **Tier 3 — Specialized / Nicher Options:**
  10. `cra_breakdown` (Dyscalculia Concrete → Representational → Abstract stepper)
  11. `dual_coded_flashcards` (Dysgraphia/EF zero-writing flip cards + Leitner bins)
  12. `literacy_decoder` (Structured Literacy syllable splits, phonics & morphology)
  13. `visual_schedule` (Predictable checkable timetable with break timers)

### Multi-Trait Comorbidity Support
Because research emphasizes high overlap (e.g., **ADHD + Dyslexia**, **Autism + Non-Speaking**, **ADHD + Dyscalculia**), `lib/pipeline/recommender.ts` accepts **multiple traits simultaneously** and scores combinations across all 3 tiers rather than forcing a single rigid label.

## 4. Honest Limitations (For Report §10.0)
- **BIM/ASL Glossing:** Text glosses, Visual Phonics, and fingerspelling cues support teachers and interpreters, but do not replace a live certified BIM interpreter or native signed video corpus.
- **Tactile & Braille:** Plain-text Braille-ready exports can be loaded onto refreshable Braille displays or embossers; physical 3D/raised-line printing requires external hardware.
- **Non-Clinical Boundary:** `ilm.io` v2 remains strictly educational support and never clinically diagnoses conditions (refer to **KKM / PPD / 3PK**).
