import PptxGenJS from "pptxgenjs";

export interface AdhdSlide {
  index: number;
  title: string;
  bullets: string[];
  visual_hint?: string;
  focus_question?: string;
  timer_minutes?: number;
  color_theme?: "teal" | "amber" | "rose" | "violet";
}

export interface AutismSlide {
  index: number;
  heading: string;
  what: string;
  details: string[];
  why_it_matters: string;
  visual_description?: string;
}

export interface DyslexiaSlide {
  index: number;
  title: string;
  bullets: string[];
  key_phrase?: string;
  visual_hint?: string;
  reading_note?: string;
}

const ADHD_THEMES: Record<
  string,
  { bg: string; accent: string; text: string; lightAccent: string }
> = {
  teal: { bg: "E0F2F1", accent: "00796B", text: "004D40", lightAccent: "B2DFDB" },
  amber: { bg: "FFF8E1", accent: "E68900", text: "4E3400", lightAccent: "FFE082" },
  rose: { bg: "FFEBEE", accent: "D32F2F", text: "4A0002", lightAccent: "FFCDD2" },
  violet: { bg: "EDE7F6", accent: "6A35B3", text: "310077", lightAccent: "D1C4E9" },
};

export async function buildAdhdPptx(
  slides: AdhdSlide[],
  topic: string
): Promise<Buffer> {
  const prs = new PptxGenJS();
  prs.layout = "LAYOUT_WIDE";
  prs.title = `${topic} — ADHD Focus Slides`;
  prs.author = "ilm.io v2";

  for (const s of slides) {
    const th = ADHD_THEMES[s.color_theme ?? "teal"] ?? ADHD_THEMES.teal;
    const slide = prs.addSlide();
    slide.background = { color: th.bg };

    // Left accent bar
    slide.addShape(prs.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 0.35,
      h: 7.5,
      fill: { color: th.accent },
      line: { color: th.accent },
    });

    // Slide index
    slide.addText(`${s.index}`, {
      x: 0.55,
      y: 0.28,
      w: 0.7,
      h: 0.45,
      fontSize: 14,
      bold: true,
      color: th.accent,
      fontFace: "Arial",
    });

    // Timer badge
    if (s.timer_minutes) {
      slide.addShape(prs.ShapeType.roundRect, {
        x: 11.2,
        y: 0.24,
        w: 1.7,
        h: 0.48,
        fill: { color: th.lightAccent },
        line: { color: th.accent, width: 1 },
      });
      slide.addText(`${s.timer_minutes} min focus`, {
        x: 11.2,
        y: 0.26,
        w: 1.7,
        h: 0.44,
        fontSize: 12,
        bold: true,
        align: "center",
        valign: "middle",
        color: th.text,
        fontFace: "Arial",
      });
    }

    // Title
    slide.addText(s.title, {
      x: 0.65,
      y: 0.75,
      w: 11.9,
      h: 1.05,
      fontSize: 34,
      bold: true,
      color: th.text,
      fontFace: "Arial",
      valign: "middle",
    });

    // Max 3 punchy bullets
    const bullets = (s.bullets ?? []).slice(0, 3);
    slide.addText(
      bullets.map((b) => ({
        text: `→  ${b}\n`,
        options: { fontSize: 22, color: th.text, breakLine: true, paraSpaceAfter: 16 },
      })),
      {
        x: 0.75,
        y: 2.05,
        w: 7.9,
        h: 3.3,
        fontFace: "Arial",
        valign: "top",
      }
    );

    // Visual hint card
    if (s.visual_hint) {
      slide.addShape(prs.ShapeType.roundRect, {
        x: 9.0,
        y: 2.05,
        w: 3.8,
        h: 2.9,
        fill: { color: "FFFFFF" },
        line: { color: th.accent, width: 1 },
      });
      slide.addText("VISUAL HOOK", {
        x: 9.25,
        y: 2.25,
        w: 3.3,
        h: 0.35,
        fontSize: 11,
        bold: true,
        color: th.accent,
        fontFace: "Arial",
      });
      slide.addText(s.visual_hint, {
        x: 9.25,
        y: 2.65,
        w: 3.3,
        h: 2.1,
        fontSize: 14,
        italic: true,
        color: th.text,
        fontFace: "Arial",
        valign: "top",
      });
    }

    // Bottom focus question bar
    if (s.focus_question) {
      slide.addShape(prs.ShapeType.roundRect, {
        x: 0.65,
        y: 5.85,
        w: 12.15,
        h: 0.85,
        fill: { color: th.accent },
        line: { color: th.accent },
      });
      slide.addText(`Focus Check: ${s.focus_question}`, {
        x: 0.9,
        y: 5.88,
        w: 11.65,
        h: 0.78,
        fontSize: 16,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
        valign: "middle",
      });
    }
  }

  return (await prs.write({ outputType: "nodebuffer" })) as Buffer;
}

export async function buildAutismPptx(
  slides: AutismSlide[],
  topic: string
): Promise<Buffer> {
  const prs = new PptxGenJS();
  prs.layout = "LAYOUT_WIDE";
  prs.title = `${topic} — Autism Structured Slides`;
  prs.author = "ilm.io v2";

  const NAVY = "1A237E";
  const BODY = "1A1A1A";
  const LIGHT = "F3F4F8";
  const BORDER = "D0D5E2";

  for (const s of slides) {
    const slide = prs.addSlide();
    slide.background = { color: "FFFFFF" };

    // Consistent top navy header bar
    slide.addShape(prs.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.33,
      h: 1.25,
      fill: { color: NAVY },
      line: { color: NAVY },
    });

    // Slide number badge
    slide.addText(`${s.index}`, {
      x: 0.35,
      y: 0.25,
      w: 0.65,
      h: 0.75,
      fontSize: 20,
      bold: true,
      align: "center",
      valign: "middle",
      color: "FFFFFF",
      fontFace: "Arial",
    });

    // Predictable Heading
    slide.addText(s.heading, {
      x: 1.15,
      y: 0.2,
      w: 11.75,
      h: 0.85,
      fontSize: 26,
      bold: true,
      color: "FFFFFF",
      fontFace: "Arial",
      valign: "middle",
    });

    // "What:" row
    slide.addText("What:", {
      x: 0.55,
      y: 1.55,
      w: 1.5,
      h: 0.4,
      fontSize: 15,
      bold: true,
      color: NAVY,
      fontFace: "Arial",
    });
    slide.addText(s.what, {
      x: 2.1,
      y: 1.55,
      w: 10.65,
      h: 0.65,
      fontSize: 16,
      color: BODY,
      fontFace: "Arial",
      valign: "top",
    });

    // Divider
    slide.addShape(prs.ShapeType.rect, {
      x: 0.55,
      y: 2.32,
      w: 12.2,
      h: 0.02,
      fill: { color: BORDER },
      line: { color: BORDER },
    });

    // "Details:" row
    slide.addText("Details:", {
      x: 0.55,
      y: 2.55,
      w: 1.5,
      h: 0.4,
      fontSize: 15,
      bold: true,
      color: NAVY,
      fontFace: "Arial",
    });

    const details = (s.details ?? []).slice(0, 4);
    slide.addText(
      details.map((d, i) => ({
        text: `${i + 1}.  ${d}\n`,
        options: { fontSize: 16, color: BODY, breakLine: true, paraSpaceAfter: 10 },
      })),
      {
        x: 2.1,
        y: 2.55,
        w: 7.0,
        h: 2.55,
        fontFace: "Arial",
        valign: "top",
      }
    );

    // Visual box
    if (s.visual_description) {
      slide.addShape(prs.ShapeType.rect, {
        x: 9.35,
        y: 2.55,
        w: 3.4,
        h: 2.35,
        fill: { color: LIGHT },
        line: { color: BORDER, width: 1 },
      });
      slide.addText("Diagram Note:", {
        x: 9.55,
        y: 2.7,
        w: 3.0,
        h: 0.35,
        fontSize: 12,
        bold: true,
        color: NAVY,
        fontFace: "Arial",
      });
      slide.addText(s.visual_description, {
        x: 9.55,
        y: 3.1,
        w: 3.0,
        h: 1.65,
        fontSize: 13,
        color: BODY,
        fontFace: "Arial",
      });
    }

    // "Why it matters:" footer strip
    slide.addShape(prs.ShapeType.rect, {
      x: 0.55,
      y: 5.55,
      w: 12.2,
      h: 0.95,
      fill: { color: LIGHT },
      line: { color: NAVY, width: 1 },
    });
    slide.addText("Why it matters:", {
      x: 0.8,
      y: 5.65,
      w: 2.2,
      h: 0.72,
      fontSize: 14,
      bold: true,
      color: NAVY,
      fontFace: "Arial",
      valign: "middle",
    });
    slide.addText(s.why_it_matters, {
      x: 3.05,
      y: 5.65,
      w: 9.4,
      h: 0.72,
      fontSize: 14,
      color: BODY,
      fontFace: "Arial",
      valign: "middle",
    });
  }

  return (await prs.write({ outputType: "nodebuffer" })) as Buffer;
}

export async function buildDyslexiaPptx(
  slides: DyslexiaSlide[],
  topic: string
): Promise<Buffer> {
  const prs = new PptxGenJS();
  prs.layout = "LAYOUT_WIDE";
  prs.title = `${topic} — Dyslexia Easy-Read Slides`;
  prs.author = "ilm.io v2";

  const CREAM_BG = "FAF8F5";
  const DARK = "1C1C1C";
  const BLUE = "1A5C96";
  const HIGHLIGHT = "FFF080";
  const NOTE_BG = "E8F4FD";

  for (const s of slides) {
    const slide = prs.addSlide();
    slide.background = { color: CREAM_BG };

    // Top thin strip
    slide.addShape(prs.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.33,
      h: 0.18,
      fill: { color: BLUE },
      line: { color: BLUE },
    });

    // Slide index + Title (left-aligned, Arial)
    slide.addText(`Slide ${s.index}`, {
      x: 0.6,
      y: 0.35,
      w: 1.5,
      h: 0.35,
      fontSize: 12,
      bold: true,
      color: BLUE,
      fontFace: "Arial",
      align: "left",
    });

    slide.addText(s.title, {
      x: 0.6,
      y: 0.72,
      w: 12.1,
      h: 0.9,
      fontSize: 30,
      bold: true,
      color: BLUE,
      fontFace: "Arial",
      align: "left",
    });

    // Body bullets — 18pt Arial, left-aligned, generous spacing
    const bullets = (s.bullets ?? []).slice(0, 4);
    slide.addText(
      bullets.map((b) => ({
        text: `•  ${b}\n`,
        options: {
          fontSize: 18,
          color: DARK,
          breakLine: true,
          paraSpaceAfter: 18,
          lineSpacingMultiple: 1.4,
        },
      })),
      {
        x: 0.6,
        y: 1.85,
        w: 8.3,
        h: 3.8,
        fontFace: "Arial",
        align: "left",
        valign: "top",
      }
    );

    // Soft yellow key-phrase box
    if (s.key_phrase) {
      slide.addShape(prs.ShapeType.roundRect, {
        x: 9.25,
        y: 1.9,
        w: 3.5,
        h: 1.4,
        fill: { color: HIGHLIGHT },
        line: { color: "D9C34E", width: 1 },
      });
      slide.addText("Key Phrase", {
        x: 9.45,
        y: 2.05,
        w: 3.1,
        h: 0.35,
        fontSize: 12,
        bold: true,
        color: DARK,
        fontFace: "Arial",
      });
      slide.addText(s.key_phrase, {
        x: 9.45,
        y: 2.42,
        w: 3.1,
        h: 0.75,
        fontSize: 18,
        bold: true,
        color: DARK,
        fontFace: "Arial",
      });
    }

    if (s.visual_hint) {
      slide.addText(`Image idea: ${s.visual_hint}`, {
        x: 9.25,
        y: 3.6,
        w: 3.5,
        h: 1.5,
        fontSize: 14,
        italic: true,
        color: "4A4A4A",
        fontFace: "Arial",
        align: "left",
      });
    }

    // Bottom reading note strip
    slide.addShape(prs.ShapeType.rect, {
      x: 0,
      y: 6.45,
      w: 13.33,
      h: 0.75,
      fill: { color: NOTE_BG },
      line: { color: NOTE_BG },
    });
    slide.addText(
      `Reading tip: ${s.reading_note ?? "Take it slow — read one line at a time."}`,
      {
        x: 0.6,
        y: 6.5,
        w: 12.1,
        h: 0.65,
        fontSize: 14,
        color: BLUE,
        fontFace: "Arial",
        align: "left",
        valign: "middle",
      }
    );
  }

  return (await prs.write({ outputType: "nodebuffer" })) as Buffer;
}
