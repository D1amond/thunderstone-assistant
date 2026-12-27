"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { AppBar, Box, Button, Container, Stack, SvgIcon, Typography } from "@mui/material";
import { cardFont } from "./fonts";
import InstallApp from "./install-app";

const pages = [
    { segment: null, label: "Randomizer" },
    { segment: "catalog", prefix: "Card ", label: "Catalog" },
    { segment: "rules", label: "Rules" },
    { segment: "collection", prefix: "My ", label: "Collection" },
];

export default function AppHeader() {
    const activeSegment = useSelectedLayoutSegment();

    return (
        <AppBar position="static" elevation={0} sx={{ bgcolor: "cardFrames.hero", color: "background.paper" }}>
            <Container maxWidth="xl" sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                columnGap: { xs: 1.5, sm: 3 },
            }}>
                <Typography component={Link} href="/" sx={{
                    display: "flex", alignItems: "center", gap: 1, py: { xs: 1, sm: 1.5 },
                    fontFamily: cardFont.style.fontFamily, fontSize: "clamp(1.5rem, 7.5vw, 1.75rem)", fontWeight: 600,
                }}>
                    <SvgIcon viewBox="0 0 32 36" sx={{ color: "warning.light", fontSize: 34 }}>
                        <path d="M16 1 30 18 16 35 2 18Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M19 5 8 20h7l-2 11 11-15h-7z" />
                    </SvgIcon>
                    Thunderstone
                </Typography>
                <Stack component="nav" aria-label="Main" direction="row" sx={{
                    alignSelf: "stretch", flexBasis: { xs: "100%", md: "auto" },
                    order: { xs: 1, md: 0 }, ml: { md: "auto" },
                }}>
                    {pages.map(({ segment, prefix, label }) => (
                        <Button
                            key={label}
                            component={Link}
                            href={`/${segment ?? ""}`}
                            aria-current={activeSegment === segment ? "page" : undefined}
                            color="inherit"
                            sx={{
                                flex: "1 1 auto", minWidth: 0, minHeight: 48, px: { xs: 0.5, sm: 2 }, borderRadius: 0,
                                typography: "subtitle1", fontWeight: 500, textTransform: "none",
                                fontSize: { xs: "clamp(12px, 3.7vw, 16px)", sm: 16 }, whiteSpace: "nowrap",
                                "&[aria-current]": { color: "warning.light", boxShadow: "inset 0 -3px currentColor" },
                                "&.Mui-focusVisible": { outline: "2px solid currentColor", outlineOffset: -4 },
                            }}
                        >
                            {prefix && <Box component="span" sx={{ display: { xs: "none", sm: "inline" }, whiteSpace: "pre" }}>{prefix}</Box>}
                            {label}
                        </Button>
                    ))}
                </Stack>
                <InstallApp />
            </Container>
        </AppBar>
    );
}
