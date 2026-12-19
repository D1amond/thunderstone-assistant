"use client";

import type { ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// Median title-bar samples from Thunderstone Advance: Rules of Play
// and the Caverns of Bane rulebook (printed page numbers).
const cardFrames = {
    hero: "#222b38", // Regular, Rules of Play p. 7
    monster: "#44151d", // Ash Dragon, Rules of Play p. 5
    village: "#152720", // Longspear, Rules of Play p. 7
    special: "#342725", // Curse of Shame, Rules of Play p. 6
    treasure: "#c39a56", // Treasure Hoard, Caverns of Bane p. 3
};

declare module "@mui/material/styles" {
    interface Palette {
        cardFrames: typeof cardFrames;
    }
    interface PaletteOptions {
        cardFrames?: typeof cardFrames;
    }
}

const inputSurface = { backgroundColor: "#fffdf9", borderRadius: 6 };
const inputBorder = "#cdbca7";

// Sampled from the covers and opening spreads in documentation/sources.
const theme = createTheme({
    cssVariables: true,
    palette: {
        cardFrames,
        // Rules of Play fire, Root of Corruption armor, Caverns of Bane gold.
        primary: { main: "#9c3125", light: "#dd5730", dark: "#5b2b22" },
        secondary: { main: "#2e4b57", light: "#758689", dark: "#173a48" },
        warning: { main: "#946431", light: "#efc579", dark: "#734928" },
        background: { default: "#e9ddc3", paper: "#fbf8f2" },
        text: { primary: "#251c1c", secondary: "#55423c" },
        divider: "#c3a37b",
    },
    components: {
        MuiFormControl: { defaultProps: { size: "small" } },
        MuiAutocomplete: { defaultProps: { size: "small" } },
        MuiFormLabel: {
            styleOverrides: {
                root: ({ theme }) => ({
                    color: theme.palette.text.primary,
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: theme.spacing(0.75),
                }),
            },
        },
        MuiFormHelperText: {
            styleOverrides: {
                root: ({ theme }) => ({ ...theme.typography.body2, margin: theme.spacing(0.75, 0, 0) }),
            },
        },
        // Keep outlined labels above the field and the outline continuous, even when focused.
        MuiInputLabel: {
            defaultProps: { shrink: true },
            styleOverrides: {
                outlined: { position: "static", transform: "none", maxWidth: "100%" },
            },
        },
        MuiOutlinedInput: {
            defaultProps: { notched: false },
            styleOverrides: {
                root: inputSurface,
                notchedOutline: { borderColor: inputBorder },
            },
        },
        MuiMenuItem: { styleOverrides: { root: { whiteSpace: "normal" } } },
        MuiToggleButtonGroup: { styleOverrides: { root: inputSurface } },
        MuiToggleButton: {
            styleOverrides: {
                root: ({ theme }) => ({
                    borderColor: inputBorder,
                    borderRadius: inputSurface.borderRadius,
                    color: theme.palette.text.primary,
                    minHeight: 42,
                    padding: theme.spacing(0.75, 0.5),
                    gap: theme.spacing(0.75),
                    textTransform: "none",
                    lineHeight: 1.25,
                    fontSize: 14,
                    [theme.breakpoints.between("sm", "md")]: { fontSize: 16 },
                    [theme.breakpoints.up("lg")]: { fontSize: 16 },
                    "&.Mui-selected": {
                        backgroundColor: theme.palette.cardFrames.hero,
                        color: theme.palette.background.paper,
                        "&:hover": { backgroundColor: theme.palette.secondary.main },
                    },
                    "&.Mui-focusVisible": {
                        outline: `2px solid ${theme.palette.warning.light}`,
                        outlineOffset: -4,
                    },
                }),
                sizeSmall: ({ theme }) => ({ paddingInline: theme.spacing(1.5) }),
            },
        },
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
