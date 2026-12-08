export interface ThemePreset {
  id: string;
  name: string;
  bg: string;
  card: string;
  subtle: string;
  fg: string;
  muted: string;
  border: string;
  accent: string;
}

export interface FontOption {
  id: string;
  label: string;
  stack: string;
}

export interface ContrastPreferences {
  presetId: string | null;
  bgColor: string;
  fgColor: string;
  contrast: number; // 60 to 100
  fontId: string;
}

export const STORAGE_KEY = "contrastdeck_prefs_v1";

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "slate-dark",
    name: "Dark Slate",
    bg: "#121620",
    card: "#192030",
    subtle: "#1f293d",
    fg: "#e6ecf5",
    muted: "#b3c0d4",
    border: "#2c3852",
    accent: "#60a5fa",
  },
  {
    id: "warm-cream",
    name: "Warm Cream",
    bg: "#fbf9f5",
    card: "#f3efe6",
    subtle: "#e8e2d5",
    fg: "#1e293b",
    muted: "#475569",
    border: "#d6cfc2",
    accent: "#2563eb",
  },
  {
    id: "charcoal-dark",
    name: "Charcoal Dark",
    bg: "#0e0e11",
    card: "#17171c",
    subtle: "#222229",
    fg: "#ededef",
    muted: "#b0b0ba",
    border: "#2e2e38",
    accent: "#60a5fa",
  },
  {
    id: "soft-sepia",
    name: "Soft Sepia",
    bg: "#f4ecd8",
    card: "#ece1c6",
    subtle: "#e2d4b3",
    fg: "#2b2118",
    muted: "#5c4a38",
    border: "#cbb994",
    accent: "#9a3412",
  },
  {
    id: "plain-light",
    name: "Plain Light",
    bg: "#ffffff",
    card: "#f8fafc",
    subtle: "#eef2f6",
    fg: "#111827",
    muted: "#4b5563",
    border: "#d1d5db",
    accent: "#2563eb",
  },
  {
    id: "forest-night",
    name: "Forest Night",
    bg: "#0f1a17",
    card: "#162622",
    subtle: "#1e332e",
    fg: "#e2efe9",
    muted: "#a7c4b8",
    border: "#2b4740",
    accent: "#34d399",
  },
];

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "cm-serif",
    label: "Computer Modern Serif",
    stack: '"Computer Modern Serif", "Latin Modern Roman", Georgia, serif',
  },
  {
    id: "cm-sans",
    label: "Computer Modern Sans",
    stack:
      '"Computer Modern Sans", "Latin Modern Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: "classic-serif",
    label: "Classic Serif (Georgia)",
    stack: 'Georgia, "Times New Roman", serif',
  },
  {
    id: "system-sans",
    label: "System Sans-Serif",
    stack:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  },
  {
    id: "monospace",
    label: "Monospace (Typewriter)",
    stack:
      '"Computer Modern Typewriter", "SFMono-Regular", Menlo, Consolas, monospace',
  },
];

export const DEFAULT_PREFERENCES: ContrastPreferences = {
  presetId: "slate-dark",
  bgColor: "#121620",
  fgColor: "#e6ecf5",
  contrast: 100,
  fontId: "cm-serif",
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 18, g: 22, b: 32 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) =>
        Math.max(0, Math.min(255, Math.round(x)))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

/**
 * Linearly interpolates foreground toward background according to strengthRatio (0..1).
 * Lowering contrast softens text sharpness/glare without breaking legibility.
 */
export function mixWithBg(
  fgHex: string,
  bgHex: string,
  strengthRatio: number
): string {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  const t = Math.max(0, Math.min(1, strengthRatio));
  return rgbToHex(
    bg.r + (fg.r - bg.r) * t,
    bg.g + (fg.g - bg.g) * t,
    bg.b + (fg.b - bg.b) * t
  );
}

export interface ComputedThemeTokens {
  bgPage: string;
  bgCard: string;
  bgSubtle: string;
  border: string;
  textMain: string;
  textMuted: string;
  accent: string;
  fontBody: string;
  isLight: boolean;
  heroBase: string;
  heroAtmosphere: string;
  heroInk: string;
  heroInkMuted: string;
  heroCtaBg: string;
  heroCtaFg: string;
  navGlassBg: string;
  navGlassBorder: string;
  navGlassHover: string;
}

const PRESET_HERO_ATMOSPHERES: Record<
  string,
  { base: string; atmosphere: string }
> = {
  "slate-dark": {
    base: "#24384c",
    atmosphere:
      "radial-gradient(ellipse 52% 55% at 14% 18%, rgba(148, 180, 210, 0.72), transparent 68%), radial-gradient(ellipse 45% 55% at 6% 58%, rgba(210, 214, 218, 0.52), transparent 65%), radial-gradient(ellipse 48% 58% at 78% 36%, rgba(22, 49, 76, 0.88), transparent 70%), radial-gradient(ellipse 50% 52% at 88% 84%, rgba(116, 102, 42, 0.82), transparent 68%), radial-gradient(ellipse 55% 48% at 38% 88%, rgba(96, 108, 114, 0.65), transparent 70%), linear-gradient(135deg, #5d7891 0%, #3b5167 48%, #343d32 100%)",
  },
  "charcoal-dark": {
    base: "#121216",
    atmosphere:
      "radial-gradient(ellipse 55% 55% at 16% 20%, rgba(120, 128, 148, 0.38), transparent 68%), radial-gradient(ellipse 48% 55% at 82% 38%, rgba(32, 34, 44, 0.85), transparent 70%), radial-gradient(ellipse 52% 50% at 84% 82%, rgba(96, 86, 52, 0.45), transparent 68%), linear-gradient(135deg, #272730 0%, #17171c 55%, #1d1c19 100%)",
  },
  "forest-night": {
    base: "#0f1e1a",
    atmosphere:
      "radial-gradient(ellipse 55% 55% at 15% 20%, rgba(88, 168, 140, 0.44), transparent 68%), radial-gradient(ellipse 48% 55% at 80% 35%, rgba(18, 48, 40, 0.88), transparent 70%), radial-gradient(ellipse 50% 52% at 86% 82%, rgba(120, 116, 52, 0.52), transparent 68%), linear-gradient(135deg, #204539 0%, #122821 52%, #1d291c 100%)",
  },
  "warm-cream": {
    base: "#f5efe4",
    atmosphere:
      "radial-gradient(ellipse 54% 56% at 16% 20%, rgba(176, 198, 222, 0.55), transparent 68%), radial-gradient(ellipse 48% 55% at 82% 34%, rgba(228, 214, 188, 0.72), transparent 70%), radial-gradient(ellipse 52% 52% at 85% 82%, rgba(212, 188, 134, 0.52), transparent 68%), linear-gradient(135deg, #f8f4ec 0%, #efe7d8 52%, #e8dec9 100%)",
  },
  "soft-sepia": {
    base: "#ede1c7",
    atmosphere:
      "radial-gradient(ellipse 54% 56% at 16% 20%, rgba(214, 190, 148, 0.62), transparent 68%), radial-gradient(ellipse 48% 55% at 82% 35%, rgba(236, 222, 192, 0.72), transparent 70%), radial-gradient(ellipse 52% 52% at 84% 84%, rgba(184, 152, 98, 0.45), transparent 68%), linear-gradient(135deg, #f4ebd6 0%, #eadbb8 55%, #dfcca2 100%)",
  },
  "plain-light": {
    base: "#f4f7fb",
    atmosphere:
      "radial-gradient(ellipse 54% 56% at 16% 20%, rgba(170, 198, 232, 0.52), transparent 68%), radial-gradient(ellipse 48% 55% at 82% 35%, rgba(226, 234, 244, 0.75), transparent 70%), radial-gradient(ellipse 52% 52% at 85% 84%, rgba(210, 200, 168, 0.42), transparent 68%), linear-gradient(135deg, #ffffff 0%, #eef3f9 55%, #e6ecf4 100%)",
  },
};

export function computeThemeTokens(
  prefs: ContrastPreferences
): ComputedThemeTokens {
  const preset = prefs.presetId
    ? THEME_PRESETS.find((p) => p.id === prefs.presetId)
    : undefined;

  const bgRgb = hexToRgb(prefs.bgColor);
  const luminance =
    (0.299 * bgRgb.r + 0.587 * bgRgb.g + 0.114 * bgRgb.b) / 255;
  const isLight = luminance > 0.5;
  const shift = isLight ? -14 : 14;

  const bgCard = preset
    ? preset.card
    : rgbToHex(bgRgb.r + shift, bgRgb.g + shift, bgRgb.b + shift);
  const bgSubtle = preset
    ? preset.subtle
    : rgbToHex(bgRgb.r + shift * 2, bgRgb.g + shift * 2, bgRgb.b + shift * 2);
  const border = preset
    ? preset.border
    : rgbToHex(bgRgb.r + shift * 3, bgRgb.g + shift * 3, bgRgb.b + shift * 3);
  const accent = preset ? preset.accent : isLight ? "#2563eb" : "#60a5fa";

  const ratio = Math.max(0.6, Math.min(1, prefs.contrast / 100));
  const textMain = mixWithBg(prefs.fgColor, prefs.bgColor, ratio);
  const textMuted = preset
    ? mixWithBg(preset.muted, prefs.bgColor, ratio)
    : mixWithBg(prefs.fgColor, prefs.bgColor, ratio * 0.72);

  const fontOption =
    FONT_OPTIONS.find((f) => f.id === prefs.fontId) ?? FONT_OPTIONS[0];

  const presetHero = preset ? PRESET_HERO_ATMOSPHERES[preset.id] : undefined;
  const heroBase = presetHero ? presetHero.base : prefs.bgColor;
  const heroAtmosphere = presetHero
    ? presetHero.atmosphere
    : isLight
      ? `radial-gradient(ellipse 55% 55% at 18% 22%, rgba(140, 170, 210, 0.35), transparent 68%), radial-gradient(ellipse 50% 52% at 84% 80%, rgba(190, 165, 110, 0.3), transparent 68%), ${prefs.bgColor}`
      : `radial-gradient(ellipse 55% 55% at 18% 22%, rgba(120, 160, 205, 0.35), transparent 68%), radial-gradient(ellipse 50% 52% at 84% 80%, rgba(140, 120, 55, 0.35), transparent 68%), ${prefs.bgColor}`;

  const heroInk = isLight ? textMain : "#ffffff";
  const heroInkMuted = isLight
    ? mixWithBg(prefs.fgColor, prefs.bgColor, ratio * 0.65)
    : mixWithBg("#ffffff", heroBase, ratio * 0.74);

  const heroCtaBg = isLight ? textMain : "#ffffff";
  const heroCtaFg = isLight ? prefs.bgColor : "#111827";

  const navGlassBg = isLight
    ? "rgba(255, 255, 255, 0.62)"
    : "rgba(255, 255, 255, 0.14)";
  const navGlassBorder = isLight
    ? "rgba(17, 24, 39, 0.16)"
    : "rgba(255, 255, 255, 0.24)";
  const navGlassHover = isLight
    ? "rgba(17, 24, 39, 0.08)"
    : "rgba(255, 255, 255, 0.18)";

  return {
    bgPage: prefs.bgColor,
    bgCard,
    bgSubtle,
    border,
    textMain,
    textMuted,
    accent,
    fontBody: fontOption.stack,
    isLight,
    heroBase,
    heroAtmosphere,
    heroInk,
    heroInkMuted,
    heroCtaBg,
    heroCtaFg,
    navGlassBg,
    navGlassBorder,
    navGlassHover,
  };
}

export function applyThemeToDocument(
  prefs: ContrastPreferences
): ComputedThemeTokens {
  const tokens = computeThemeTokens(prefs);
  if (typeof document !== "undefined") {
    const root = document.documentElement.style;
    root.setProperty("--bg-page", tokens.bgPage);
    root.setProperty("--bg-card", tokens.bgCard);
    root.setProperty("--bg-subtle", tokens.bgSubtle);
    root.setProperty("--border", tokens.border);
    root.setProperty("--text-main", tokens.textMain);
    root.setProperty("--text-muted", tokens.textMuted);
    root.setProperty("--accent", tokens.accent);
    root.setProperty("--font-body", tokens.fontBody);
    root.setProperty("--hero-base", tokens.heroBase);
    root.setProperty("--hero-atmosphere", tokens.heroAtmosphere);
    root.setProperty("--hero-ink", tokens.heroInk);
    root.setProperty("--hero-ink-muted", tokens.heroInkMuted);
    root.setProperty("--hero-cta-bg", tokens.heroCtaBg);
    root.setProperty("--hero-cta-fg", tokens.heroCtaFg);
    root.setProperty("--nav-glass-bg", tokens.navGlassBg);
    root.setProperty("--nav-glass-border", tokens.navGlassBorder);
    root.setProperty("--nav-glass-hover", tokens.navGlassHover);
    document.documentElement.style.colorScheme = tokens.isLight
      ? "light"
      : "dark";
  }
  return tokens;
}

export function loadPreferences(): ContrastPreferences {
  if (typeof window === "undefined") {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ContrastPreferences>;
    return {
      presetId:
        parsed.presetId === null || typeof parsed.presetId === "string"
          ? parsed.presetId
          : DEFAULT_PREFERENCES.presetId,
      bgColor:
        typeof parsed.bgColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.bgColor)
          ? parsed.bgColor
          : DEFAULT_PREFERENCES.bgColor,
      fgColor:
        typeof parsed.fgColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.fgColor)
          ? parsed.fgColor
          : DEFAULT_PREFERENCES.fgColor,
      contrast:
        typeof parsed.contrast === "number" &&
        parsed.contrast >= 60 &&
        parsed.contrast <= 100
          ? parsed.contrast
          : DEFAULT_PREFERENCES.contrast,
      fontId:
        typeof parsed.fontId === "string" &&
        FONT_OPTIONS.some((f) => f.id === parsed.fontId)
          ? parsed.fontId
          : DEFAULT_PREFERENCES.fontId,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: ContrastPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
