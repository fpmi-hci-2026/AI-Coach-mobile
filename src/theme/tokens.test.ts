import { describe, expect, it } from "vitest";

import { createTheme } from "./tokens";

describe("дизайн-токены", () => {
  it("в стандартном режиме тач-цели ≥ 44 px и базовые размеры шрифта", () => {
    const theme = createTheme(false);
    expect(theme.touchMin).toBe(44);
    expect(theme.fonts.h1).toBe(24);
    expect(theme.fonts.body).toBe(16);
    expect(theme.colors.primary).toBe("#2563EB");
  });

  it("режим 55+ увеличивает шрифты и тач-цели", () => {
    const theme = createTheme(true);
    expect(theme.touchMin).toBe(48);
    expect(theme.fonts.h1).toBeGreaterThan(24);
    expect(theme.fonts.body).toBeGreaterThan(16);
    expect(theme.fonts.caption).toBeGreaterThan(13);
    expect(theme.lineHeights.body).toBeGreaterThan(24);
  });
});
