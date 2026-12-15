"use client";

import type { ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// Sampled from the covers and opening spreads in documentation/sources.
const theme = createTheme({
  cssVariables: true,
  palette: {
    // Rules of Play fire, Root of Corruption armor, Caverns of Bane gold.
    primary: { main: "#9c3125", light: "#dd5730", dark: "#5b2b22" },
    secondary: { main: "#2e4b57", light: "#758689", dark: "#173a48" },
    warning: { main: "#946431", light: "#efc579", dark: "#734928" },
    background: { default: "#e9ddc3", paper: "#fbf8f2" },
    text: { primary: "#251c1c", secondary: "#55423c" },
    divider: "#c3a37b",
  },
});

export default function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
