# 02 — Knowledge Sources Summary (4 Retrievable RAG Sources)

Use this file directly for **Report §8.0 (Knowledge Sources)**. All 4 sources are indexed via **Hybrid RAG** (3072-dim `gemini-embedding-2` semantic vectors blended with BM25 + heading boost + exact phrase matching, with automatic BM25 fallback if offline).

| # | Source ID | Title | Type | Location |
|---|---|---|---|---|
| 1 | `KB-COGA` | W3C Cognitive Accessibility (COGA) Design Guidelines | Static Reference KB | `knowledge/w3c-coga-guidelines.md` (8 sections) |
| 2 | `KB-KSSM-OKU` | Malaysia MOE (KPM) KSSM & OKU Inclusion Guide | Static Reference KB | `knowledge/malaysia-kssm-oku-inclusion.md` (7 sections) |
| 3 | `KB-PEDAGOGY` | Neurodivergent Pedagogy Playbook (BDA & UDL) | Static Reference KB | `knowledge/neurodivergent-pedagogy-playbook.md` (6 sections) |
| 4 | `KB-UPLOADED` | Uploaded Course Materials (PDF/DOCX/Image/Audio/TXT + Sample KSSM Notes) | Dynamic User RAG | Indexed at upload via `lib/pipeline/ingest.ts` + Gemini Multimodal |

## Why This Replaces Static Prompt Bullets
- **Legacy early-2026 `ilm-io`**: Hardcoded 3-line strings in `_CONDITION_GUIDE` with zero citation support and blind truncation (`text[:2000]`).
- **Re-engineered `ilm.io` v2**: Chunks all 4 sources into addressable section units (`[KB-COGA §2]`, `[KB-KSSM-OKU §7]`, `[KB-PEDAGOGY §1]`, `[KB-UPLOADED]`), retrieves top relevant excerpts at runtime via `search_knowledge_base`, displays clickable citation cards in chat, and lets markers test retrieval live inside **Agent Inspector → 4 Knowledge Sources**.

## Primary External References (For Report §14.0)
- W3C WAI (2021). *Making Content Usable for People with Cognitive and Learning Disabilities (COGA)*. https://www.w3.org/TR/coga-usable/
- Kementerian Pendidikan Malaysia (KPM). *Garis Panduan Program Pendidikan Inklusif (PPI) Murid Berkeperluan Pendidikan Khas*.
- British Dyslexia Association (BDA). *Dyslexia Friendly Style Guide*. https://www.bdadyslexia.org.uk/
- CAST. *Universal Design for Learning (UDL) Guidelines*. https://udlguidelines.cast.org/
