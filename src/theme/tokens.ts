/**
 * Дизайн-токены AI Coach Mobile по Style Guide ЛР5.
 * Контраст текста/кнопок с белым: primary #2563EB — 5.17:1,
 * success #15803D — 5.02:1, danger #DC2626 — 4.83:1, text #111827 — 17.7:1.
 */
export const colors = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  primaryActive: "#1E40AF",
  primarySoft: "#EFF6FF",
  primaryChip: "#DBEAFE",
  success: "#15803D",
  successText: "#15803D",
  successSoft: "#DCFCE7",
  warning: "#F59E0B",
  warningText: "#92400E",
  warningSoft: "#FFFBEB",
  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
  bg: "#F9FAFB",
  surface: "#FFFFFF",
  text: "#111827",
  textSecondary: "#374151",
  textMuted: "#4B5563",
  border: "#E5E7EB",
  borderStrong: "#D1D5DB",
  chipBg: "#F3F4F6",
  white: "#FFFFFF",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 10,
  lg: 12,
  pill: 999,
} as const;

export type Theme = {
  colors: typeof colors;
  spacing: typeof spacing;
  radii: typeof radii;
  largeText: boolean;
  /** Минимальная зона касания: ≥ 44 px (48 px в режиме 55+). */
  touchMin: number;
  fonts: {
    h1: number;
    h2: number;
    h3: number;
    h4: number;
    body: number;
    small: number;
    caption: number;
    button: number;
  };
  lineHeights: {
    h1: number;
    h2: number;
    h3: number;
    h4: number;
    body: number;
    small: number;
    caption: number;
    button: number;
  };
};

const BASE_FONTS = {
  h1: 24,
  h2: 20,
  h3: 18,
  h4: 16,
  body: 16,
  small: 15,
  caption: 13,
  button: 16,
} as const;

const LINE_RATIOS = {
  h1: 1.33,
  h2: 1.4,
  h3: 1.44,
  h4: 1.4,
  body: 1.5,
  small: 1.45,
  caption: 1.35,
  button: 1.4,
} as const;

export function createTheme(largeText = false): Theme {
  const scale = largeText ? 1.16 : 1;
  const fonts = Object.fromEntries(
    Object.entries(BASE_FONTS).map(([key, value]) => [key, Math.round(value * scale)])
  ) as Theme["fonts"];
  const lineHeights = Object.fromEntries(
    Object.entries(fonts).map(([key, value]) => [
      key,
      Math.round(value * LINE_RATIOS[key as keyof typeof LINE_RATIOS]),
    ])
  ) as Theme["lineHeights"];

  return {
    colors,
    spacing,
    radii,
    largeText,
    touchMin: largeText ? 48 : 44,
    fonts,
    lineHeights,
  };
}
