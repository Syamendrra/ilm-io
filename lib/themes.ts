export type ThemeId =
  | "parchment"
  | "dyslexia-cream"
  | "ocean-mist"
  | "botanical-mint"
  | "espresso"
  | "midnight-calm"
  | "forest-night"
  | "high-contrast-obsidian";

export interface ThemeDef {
  id: ThemeId;
  label: string;
  shortDesc: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const THEMES: ThemeDef[] = [
  // 4 Light Themes
  {
    id: "parchment",
    label: "Warm Parchment",
    shortDesc: "Classic calm cream & sage",
    isDark: false,
    swatches: ["#F7F3EC", "#7E9A7D", "#C27D6E"],
  },
  {
    id: "dyslexia-cream",
    label: "Dyslexia Soft Cream",
    shortDesc: "Low-glare warm tint (BDA)",
    isDark: false,
    swatches: ["#FAF3DD", "#2E6F95", "#C48A28"],
  },
  {
    id: "ocean-mist",
    label: "Calm Ocean Mist",
    shortDesc: "Cool soothing blue-grey",
    isDark: false,
    swatches: ["#EEF4F7", "#3D7A99", "#5C9A8B"],
  },
  {
    id: "botanical-mint",
    label: "Botanical Mint",
    shortDesc: "Fresh low-saturation green",
    isDark: false,
    swatches: ["#EFF5F0", "#4A7C59", "#B87A62"],
  },
  // 4 Dark Themes
  {
    id: "espresso",
    label: "Warm Espresso",
    shortDesc: "Cozy low-blue-light dark",
    isDark: true,
    swatches: ["#1C1915", "#6A8869", "#B57364"],
  },
  {
    id: "midnight-calm",
    label: "Midnight Calm",
    shortDesc: "Soft slate-navy night mode",
    isDark: true,
    swatches: ["#121822", "#5D9BB8", "#7FB08E"],
  },
  {
    id: "forest-night",
    label: "Forest Night",
    shortDesc: "Deep restful woodland green",
    isDark: true,
    swatches: ["#121A16", "#6DA87F", "#C49A5A"],
  },
  {
    id: "high-contrast-obsidian",
    label: "Obsidian AAA",
    shortDesc: "Max WCAG AAA contrast",
    isDark: true,
    swatches: ["#000000", "#00FF99", "#FFDD00"],
  },
];

export const THEME_MAP: Record<ThemeId, ThemeDef> = THEMES.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<ThemeId, ThemeDef>
);

export function isValidThemeId(value: string): value is ThemeId {
  return value in THEME_MAP;
}

export function isDarkTheme(id: ThemeId): boolean {
  return THEME_MAP[id]?.isDark ?? false;
}
