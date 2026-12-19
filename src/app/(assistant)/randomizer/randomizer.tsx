"use client";

import { useState } from "react";
import { Alert, Box, Button, Stack, SvgIcon, Typography } from "@mui/material";
import { cardFont } from "../fonts";
import DeckPlaceholder from "./deck-placeholder";
import GameSettings from "./game-settings";
import OfficialSetups from "./official-setups";
import SetupDialog from "./setup-dialog";
import { defaults, randomize, updateSettings, type Pool, type Setup } from "./setup";

export default function Randomizer({ pool }: { pool: Pool }) {
    const [options, setOptions] = useState(defaults);
    const [setup, setSetup] = useState<Setup>();
    const [error, setError] = useState("");

    function draw() {
        try {
            setSetup(randomize(pool, options));
            setError("");
        } catch (error) {
            setSetup(undefined);
            setError(error instanceof Error ? error.message : "Unable to draw a setup.");
        }
    }

    return (
        <>
            <Stack direction="row" sx={{ alignItems: "center", mb: 2.5, gap: 2.5 }}>
                <Typography component="h1" sx={{
                    fontFamily: cardFont.style.fontFamily, fontWeight: 600, fontSize: { xs: 36, md: 44 }, lineHeight: 1.2,
                }}>
                    Randomizer
                </Typography>
                <Box aria-hidden sx={{
                    flex: 1, height: "1px", bgcolor: "divider",
                    "&::before, &::after": {
                        content: '""', display: "block", width: 7, height: 7, bgcolor: "warning.main",
                        transform: "translateY(-3px) rotate(45deg)", float: "left",
                    },
                    "&::after": { float: "right" },
                }} />
            </Stack>
            <Box component="form" onSubmit={event => { event.preventDefault(); draw(); }} sx={{
                display: "grid", gap: 3, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2.15fr) minmax(320px, 1fr)" },
            }}>
                <GameSettings pool={pool} options={options}
                    change={values => { setOptions(updateSettings(pool, options, values)); setError(""); }}
                    reset={() => { setOptions(defaults); setError(""); }} />
                <OfficialSetups open={setSetup} />
                <Stack sx={{
                    gridColumn: "1 / -1", gridRow: { xs: 2, md: "auto" }, alignItems: "center", pt: { xs: 0, md: 2 },
                }}>
                    <Box sx={{
                        display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", isolation: "isolate",
                        gap: { xs: "4vw", sm: "min(6vw, 84px)" }, width: "100%", maxWidth: 642,
                    }}>
                        <DeckPlaceholder type="hero" />
                        <DeckPlaceholder type="monster" />
                        <DeckPlaceholder type="village" />
                    </Box>
                    <Button variant="contained" type="submit"
                        startIcon={
                            <SvgIcon viewBox="0 0 24 24">
                                <path d="M3 6h3c4 0 7 12 11 12h4m-3-3 3 3-3 3M3 18h3c1.5 0 2.5-1.3 4-3.3m4-5.5C15.2 7.5 16 6 18 6h3m-3-3 3 3-3 3"
                                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </SvgIcon>
                        }
                        sx={{
                            mt: { xs: 2.75, sm: -2.5 }, width: "100%", maxWidth: 392, py: 1.25, gap: 0.5,
                            fontFamily: cardFont.style.fontFamily, fontWeight: 600, fontSize: 26, textTransform: "none",
                            lineHeight: 1.5, borderRadius: 2, border: "2px solid", borderColor: "primary.dark",
                            boxShadow: "inset 0 0 0 2px #edbe74, 0 4px 8px #3e261533", color: "background.paper",
                            "& .MuiButton-startIcon svg": { fontSize: 25, color: "warning.light" },
                            "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: 3 },
                        }}>
                        {options.method === "Epic Thunderstone" ? "Prepare Epic setup" : "Randomize"}
                    </Button>
                    {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                </Stack>
            </Box>
            {setup && (
                <SetupDialog setup={setup} pool={pool} options={options} close={() => setSetup(undefined)} redraw={draw} />
            )}
        </>
    );
}
