/**
 * Design tokens (Violet Bloom) — the SINGLE source of truth for all style values.
 * Plain module (no "use client") so server + client components can import it.
 * Change a value here and it propagates everywhere. theme.ts builds the MUI
 * theme from these; components should reference tokens, never raw values.
 */
export const tokens = {
  surface: { primary: "#FFFFFF", ground: "#FBF1EC", tile: "#FDE2D9", inverse: "#1A1A1A" },
  text: { primary: "#1A1A1A", secondary: "#4B5563", muted: "#9CA3AF", inverse: "#FFFFFF" },
  accent: "#7B61FF",
  accentSoft: "#ECE7FF",
  green: "#22C55E",
  amber: "#F59E0B",
  pink: "#FF6FB5",
  cyan: "#22D3EE",
  danger: "#E11D48",

  // semantic tints / surfaces (previously hardcoded inline)
  border: "#E5E7EB",
  dangerBg: "#FEE2E2",
  dangerTint: "#FEF2F2",
  dangerBorder: "#FDA4AF",
  successTint: "#ECFDF3",
  scrim: "#1A1A1A99",
  onAccent: "#FFFFFF",
  onAccentOverlay: "#ffffff22",
  onAccentOverlayStrong: "#ffffff33",

  radius: { lg: 8, xl: 12, xxl: 16, full: 9999 },
};
