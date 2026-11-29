/**
 * Approved BAKINFY brand palette hex values (docs/04, docs/16).
 */
export const BRAND_COLORS = {
  navy: "#182d71",
  gold: "#c6a66b",
  ivory: "#f7f2e8",
  cocoa: "#563b32",
  biscuit: "#d5b99a",
  caramel: "#a66c4c",
  white: "#ffffff",
} as const;

export type BrandColorName = keyof typeof BRAND_COLORS;

/**
 * Approved accessible foreground/background pairings (WCAG 2.2 AA).
 * Champagne gold (#c6a66b) must use navy (#182d71) foreground, never white text on gold.
 */
export const ACCESSIBLE_SURFACE_PAIRINGS = {
  ivorySurface: {
    background: BRAND_COLORS.ivory,
    primaryText: BRAND_COLORS.navy,
    secondaryText: BRAND_COLORS.cocoa,
  },
  navyPrimary: {
    background: BRAND_COLORS.navy,
    foreground: BRAND_COLORS.white,
  },
  goldAccent: {
    background: BRAND_COLORS.gold,
    foreground: BRAND_COLORS.navy,
  },
} as const;
