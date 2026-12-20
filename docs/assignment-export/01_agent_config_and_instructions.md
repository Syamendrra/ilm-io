# 01 — Agent Configuration & System Instructions

Copy this directly into **Report §6.0 (Agent Design & Development)** and **§7.0 (Agent Instructions & Prompt Engineering)** — or paste it straight into Microsoft Copilot Studio's *Instructions* box if demonstrating a companion Copilot Studio agent.

## Agent Configuration

| Field | Value |
|---|---|
| **Main / Head Agent** | **Ilm Maestro** (`ilm-maestro-v2`) — Hub-and-Spoke Orchestrator |
| **Version** | 3.0.0 |
| **Description** | Led by **Ilm Maestro**, coordinates **15 named specialist agents** across 5 Hybrid RAG sources and 13 evidence-based accessible formats (ADHD, Dyslexia, Autism, Dyscalculia, Dysgraphia, APD, Blind/VI, Deaf/DHH/BIM, Non-Speaking AAC). |
| **Objective** | Understand educator and student goals, retrieve grounded accessibility & syllabus guidance with inline citations, detect missing parameters via clarifying questions, analyze learner needs, and execute confirmed accessible artifact generation and weekly reports. |
| **LLM & Multimodal Stack** | Tiered routing: `GEMINI_ORCHESTRATOR_MODEL` (Head) + `GEMINI_MODEL` (Workers), currently **`gemini-3.5-flash-lite`** (failover: `gemini-3.1-flash-lite` / `gemini-3.6-flash`) + **`gemini-embedding-2`** (3072-dim) |
| **Supported Languages** | English (`en`), Bahasa Melayu (`ms`), Mandarin (`zh`), Tamil (`ta`), Malaysian Rojak (`rojak`) |

## Official Named Agent Roster (1 Head + 15 Specialists)

| Agent Name | Role / Title | Tier | Confirmation Gate? | Primary Tool / Format |
|---|---|---|---|---|
| **Ilm Maestro** | Head Orchestrator & Mentor | **Main / Head** | Enforces gate | `lib/agent/orchestrator.ts` (Educator & Student personas) |
| **Hikmah** | Knowledge Librarian (RAG) | Support (Auto) | No | `search_knowledge_base` (5 Hybrid RAG sources) |
| **Qari** | Multimodal Reader & Ingestor | Support (Auto) | No | `inspect_uploaded_material` / `runReaderAgent` |
| **Muraqib** | Student Observer Analyst | Support (Auto) | No | `analyze_student_roster` |
| **Compass** | UDL Comorbidity Recommender | Support (Auto) | No | `recommendMethodsForNeeds` |
| **Slide Sorter** | Condition-Adapted Deck Builder | Tier 1 Core | **Yes** | `adhd_slides` / `autism_slides` / `dyslexia_slides` (`.pptx`) |
| **Curious Critic** | Adaptive Assessment Designer | Tier 1 Core | **Yes** | `worksheet` / `quiz` |
| **Storyteller** | Audio Narrative Transcriber | Tier 1 Core | **Yes** | `audio_lesson` (script + Web Speech player) |
| **Braille & Echo** | Blind / Low-Vision Specialist | Tier 2 Sensory | **Yes** | `screen_reader_pack` (WCAG AAA, AD, Braille `.txt`) |
| **Isyarat** | Deaf / DHH Visual & BIM Specialist | Tier 2 Sensory | **Yes** | `deaf_visual_pack` (zero audio, captions, BIM gloss) |
| **Suara** | Non-Speaking AAC Specialist | Tier 2 AAC | **Yes** | `aac_board` (Fitzgerald-Key tiles → TTS & Chat) |
| **Abacus** | Dyscalculia CRA Tutor | Tier 3 Specialized | **Yes** | `cra_breakdown` (Concrete → Visual → Abstract) |
| **Flash** | Dual-Coded Recall Coach | Tier 3 Specialized | **Yes** | `dual_coded_flashcards` (zero-writing flip cards) |
| **Phoniq** | Structured Literacy Decoder | Tier 3 Specialized | **Yes** | `literacy_decoder` (syllables, phonics, roots) |
| **Tempo** | Visual Schedule Planner | Tier 3 Specialized | **Yes** | `visual_schedule` (checkable steps + breaks) |
| **Scribe** | Weekly Educator Report Publisher | Reporting | **Yes** | `publish_weekly_educator_report` |

## Key Responsible AI Upgrades Over Legacy `ilm-io` (Early 2026)

1. **Removed deceptive instruction:** Deleted `"Never say you're an AI or language model"` and replaced it with **Transparent AI Identity**.
2. **Added strict grounding & anti-hallucination rules:** Must invoke `search_knowledge_base` or `inspect_uploaded_material` before answering pedagogy, KSSM/PPI, or document questions and cite `[KB-... §...]`.
3. **Added explicit uncertainty & scope handling:** Explicitly declares when information is absent from uploaded notes; politely declines irrelevant tasks and refuses clinical diagnosis (refers to KKM / PPD / 3PK).
4. **Added server-enforced Human-in-the-Loop Confirmation Gate:** Consequential backend actions (`generate_accessible_artifact`, `generate_audio_lesson`, `publish_weekly_educator_report`) pause execution and display an interactive Confirmation Card until explicitly approved.

## Suggested User Prompts (≥5 — 6 Per Role, Always Visible Pre- & Post-Upload)

### Educator View (6 Starter Chips)
1. *What do W3C COGA and Malaysia's KPM PPI guidelines recommend for teaching autistic and dyslexic Form 4 learners?*
2. *Analyze my class roster right now and tell me which students need attention and which format fits each learner.*
3. *Create accessible slides for my class.* (Demonstrates clarifying questions when missing file/condition/language)
4. *Analyze which students need help and draft then publish this week's inclusive educator report.* (Multi-step + confirmation gate)
5. *Which slide and assessment format best fits a mixed ADHD and dyslexia KSSM classroom?*
6. *Generate a paced audio lesson from my uploaded material for my dyslexic learner.*

### Student View (6 Starter Chips)
1. *Help me plan a calm 20-minute study session for tonight.*
2. *Explain a key concept from my uploaded notes in simple steps.*
3. *Quiz me with 3 gentle low-stress questions from my notes.*
4. *Can you create dyslexia-friendly slides or an audio lesson from my notes?*
5. *Give me ADHD-friendly focus tips backed by the accessibility knowledge sources.*
6. *Explain photosynthesis stage 1 using a simple Malaysian everyday analogy.*

## Backend Tools & Confirmation Policy

| Tool Name | Kind | Confirmation Required? | Purpose |
|---|---|---|---|
| `search_knowledge_base` | Read / Safe | No | Hybrid RAG search across 4 knowledge sources with inline citations |
| `inspect_uploaded_material` | Read / Safe | No | Inspects active upload pockets, objectives, vocab & raw excerpt |
| `analyze_student_roster` | Read / Safe | No | Student Observer analytics across 4 seeded Form 4 PPI learners |
| `generate_accessible_artifact` | Mutating / Heavy | **Yes (Server Gate)** | Builds real downloadable `.pptx` decks, printable worksheets, or quizzes |
| `generate_audio_lesson` | Mutating / Resource | **Yes (Server Gate)** | Generates paced narrative audio script + Web Speech player |
| `publish_weekly_educator_report` | Persistent Write | **Yes (Server Gate)** | Compiles, persists, and publishes downloadable weekly educator report |

## Complete Prompt Contract Structure

See live copy-ready Educator & Student prompts inside the app via **Agent Inspector → Config & Prompts**, generated dynamically by `lib/agent/instructions.ts`:
- `## 1. Role & Transparent AI Identity`
- `## 2. Context & Session State`
- `## 3. Core Tasks & Multi-Step Workflows`
- `## 4. Grounding & Anti-Hallucination Constraints`
- `## 5. Uncertainty, Scope & Safety Boundaries`
- `## 6. Decision-Making & Clarification Protocol`
- `## 7. Consequential Actions & Human Confirmation Protocol`
- `## 8. Output Format & Error Handling`
