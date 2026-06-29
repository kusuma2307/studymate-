"use client";
import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

/**
 * StudyMate global theme — the ONE place styles are configured.
 * - Type scale lives in `typography` (use <Typography variant="..."> in components,
 *   never hardcode fontSize/fontWeight).
 * - Every interactive component defaults to size="small" (compact UI).
 * - Colours come from tokens (palette below). Components reference theme/tokens,
 *   not raw values.
 * Fonts are injected as CSS variables by next/font in layout.tsx.
 */
export { tokens };

const HEADING = "var(--font-heading), system-ui, sans-serif";
const BODY = "var(--font-body), system-ui, sans-serif";

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: { main: tokens.accent, contrastText: tokens.text.inverse },
    secondary: { main: tokens.pink, contrastText: tokens.text.inverse },
    success: { main: tokens.green, contrastText: tokens.text.inverse },
    warning: { main: tokens.amber, contrastText: tokens.text.inverse },
    error: { main: tokens.danger, contrastText: tokens.text.inverse },
    info: { main: tokens.cyan, contrastText: tokens.text.inverse },
    background: { default: tokens.surface.ground, paper: tokens.surface.primary },
    text: { primary: tokens.text.primary, secondary: tokens.text.secondary, disabled: tokens.text.muted },
    divider: "rgba(26,26,26,0.08)",
  },
  shape: { borderRadius: tokens.radius.xl },
  typography: {
    fontFamily: BODY,
    fontSize: 13, // compact base
    h3: { fontFamily: HEADING, fontWeight: 700, fontSize: 34, lineHeight: 1.2 },
    h4: { fontFamily: HEADING, fontWeight: 700, fontSize: 24, lineHeight: 1.25 },
    h5: { fontFamily: HEADING, fontWeight: 700, fontSize: 20, lineHeight: 1.3 },
    h6: { fontFamily: HEADING, fontWeight: 700, fontSize: 16, lineHeight: 1.35 },
    subtitle1: { fontFamily: BODY, fontWeight: 600, fontSize: 15 },
    subtitle2: { fontFamily: BODY, fontWeight: 600, fontSize: 13 },
    body1: { fontFamily: BODY, fontWeight: 400, fontSize: 15, lineHeight: 1.5 },
    body2: { fontFamily: BODY, fontWeight: 400, fontSize: 13, lineHeight: 1.5 },
    caption: { fontFamily: BODY, fontWeight: 400, fontSize: 12 },
    overline: { fontFamily: BODY, fontWeight: 700, fontSize: 11, letterSpacing: 0.5, textTransform: "uppercase" },
    button: { fontFamily: BODY, fontWeight: 600, fontSize: 14, textTransform: "none" },
  },
  components: {
    MuiButton: {
      defaultProps: { size: "small", disableElevation: true },
      styleOverrides: { root: { borderRadius: tokens.radius.full } },
    },
    MuiIconButton: { defaultProps: { size: "small" } },
    MuiChip: {
      defaultProps: { size: "small" },
      styleOverrides: { root: { borderRadius: tokens.radius.full, fontWeight: 600 } },
    },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiSwitch: { defaultProps: { size: "small" } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: tokens.radius.xxl } } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { borderRadius: tokens.radius.xxl } } },
    MuiTooltip: { styleOverrides: { tooltip: { fontSize: 12, borderRadius: tokens.radius.lg } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: tokens.radius.xl } } },
  },
});

export default theme;
