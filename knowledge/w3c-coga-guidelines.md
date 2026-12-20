# W3C Cognitive Accessibility (COGA) Design Guidelines Reference

Source ID: `KB-COGA`
Reference: W3C WAI "Making Content Usable for People with Cognitive and Learning Disabilities" (COGA Design Patterns).

## §1 Clear Language and Everyday Words
- Use clear, common words and short active-voice sentences (target 10–15 words per sentence for instructional content).
- Avoid idioms, sarcasm, implied meanings, double negatives, and unexplained jargon.
- When a technical or syllabus term must appear (e.g., *photolysis* or *RuBisCO*), immediately define it in plain language right beside the term.
- Address the learner directly using consistent terms for the same action or concept throughout a lesson.

## §2 Chunking and Reducing Cognitive Load
- Break complex topics into small, focused "chunks" or concept pockets — ideally one core idea per slide or card.
- Use clear headings, numbered steps for procedures, and generous white space so learners can scan without feeling overwhelmed.
- Keep bullet lists tight (3 to 5 items per group). Split denser concepts across multiple screens rather than shrinking font size.
- Pair written explanations with concrete examples or relatable everyday analogies.

## §3 Predictable Layouts and Consistent Structure
- Place navigation, headings, key takeaways, and action buttons in the exact same position on every page or slide.
- For learners with autism spectrum traits or executive-function challenges, identical slide templates ("What it is → Details → Why it matters") lower anxiety and reduce extraneous processing load.
- Clearly signal what happens next with step indicators (e.g., Step 1 of 3, Overview, Review).

## §4 Supporting Memory and Executive Function
- Do not rely on learners remembering details from an earlier screen; repeat essential context or keep a concise vocabulary/key-phrase box visible.
- Provide visual timers or realistic time estimates (e.g., 3–5 minute micro-blocks) to help learners pace study sessions.
- Offer structured study plans with scheduled breaks rather than long uninterrupted reading blocks.

## §5 Minimizing Distractions and Sensory Overload
- Avoid auto-playing audio, flashing elements, excessive animations, or competing pop-ups during study tasks.
- Always provide user-controlled toggles for **Reduce Motion**, **High Contrast**, **Focus Mode**, and **Ambient Sound pause/off**.
- Limit saturated accent colors to intentional highlights (such as one key phrase or timer badge) against calm neutral backgrounds.

## §6 Accessible Media, Typography, and Multimodal Delivery
- Provide alternatives to dense text: paced audio narrative scripts, visual concept maps, and printable worksheets.
- Support left-aligned text (never justified text for dyslexic readers), minimum 1.5x line spacing, readable sans-serif or OpenDyslexic fonts, and soft off-white backgrounds to reduce glare.
- Audio scripts should use short sentences, natural transitions, and explicit `[PAUSE]` cues between key ideas.

## §7 Error Prevention, Gentle Feedback, and Recovery
- Frame errors kindly and constructively — never shame or overwhelm learners when they answer incorrectly or upload an unreadable file.
- State clearly what went wrong in plain language and offer 1–2 concrete recovery actions (e.g., retry with clearer text, choose a smaller section, or check the sample file).
- Preserve user progress when recovering from an error whenever possible.

## §8 Explicit Confirmation Before Consequential Actions
- Before performing irreversible, externally visible, resource-consuming, or cost-incurring actions (such as publishing an official educator report, overwriting stored records, or triggering paid/heavy audio or artifact generation), clearly explain **what will happen**, **which parameters will be used**, and request explicit user confirmation (**Confirm** vs **Cancel**).
- Never assume implicit consent from vague requests. Give users an easy way to inspect and adjust parameters before confirming.
