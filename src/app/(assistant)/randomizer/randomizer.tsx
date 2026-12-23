"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Alert, Box, Button, Stack, SvgIcon } from "@mui/material";
import { cardFont } from "../fonts";
import DeckPlaceholder, { CardFlight, deckTypes } from "./deck-placeholder";
import GameSettings from "./game-settings";
import { generateSeed } from "./seed";
import type { SetAnimation } from "./set-choices";
import SetupBrowser from "./setup-browser";
import SetupDialog from "./setup-dialog";
import { baseSet, randomize, type CardLocks, type Setup } from "./setup";
import PageHeader from "../page-header";
import { usePreferences } from "../preferences";

export default function Randomizer() {
    const { pool, releases, options, owned, changeOptions, resetOptions } = usePreferences();
    const [flights, setFlights] = useState<SetAnimation[]>([]);
    const decks = useRef<HTMLDivElement>(null);
    const [pending, setPending] = useState<Setup>();
    const [setup, setSetup] = useState<Setup>();
    const [seed, setSeed] = useState(() => typeof window === "undefined" ? "" : generateSeed());
    const [error, setError] = useState("");
    const shuffling = !!pending;
    const epic = options.method === "Epic Thunderstone";

    useLayoutEffect(() => {
        if (!pending) return;
        // Wait for the actual shuffles, including the shorter reduced-motion highlights.
        const animations = decks.current!.getAnimations({ subtree: true });
        let active = true;
        Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
            if (!active) return;
            setPending(undefined);
            setSetup(pending);
        });
        return () => { active = false; };
    }, [pending]);

    function draw(shuffle: boolean, requestedSeed: string, locks?: CardLocks) {
        if (pending) return;
        try {
            const result = randomize(pool, options, locks, requestedSeed);
            setSeed(result.seed);
            if (shuffle) {
                setFlights([]);
                setPending(result);
            } else setSetup(result);
            setError("");
        } catch (error) {
            setSetup(undefined);
            setError(error instanceof Error ? error.message : "Unable to draw a setup.");
        }
    }

    return (
        <>
            <PageHeader title="Randomizer" />
            <Box component="form" onSubmit={event => { event.preventDefault(); draw(!epic, seed); }} sx={{
                display: "grid", gap: 3, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2.15fr) minmax(320px, 1fr)" },
            }}>
                <GameSettings pool={pool} options={options} releases={releases} owned={owned}
                    seed={seed} changeSeed={value => { setPending(undefined); setSeed(value); setError(""); }}
                    change={(values, animation) => {
                        setPending(undefined);
                        changeOptions(values);
                        setError("");
                        if (animation) {
                            setFlights(current => [...current.filter(item => item.set !== animation.set), animation]);
                        } else if (values.sets) setFlights([]);
                    }}
                    reset={() => { setPending(undefined); resetOptions(); setSeed(generateSeed()); setFlights([]); setError(""); }} />
                <SetupBrowser open={preset => { setPending(undefined); setSetup(preset); }} releases={releases} />
                <Stack sx={{
                    gridColumn: "1 / -1", gridRow: { xs: 2, md: "auto" }, alignItems: "center", pt: { xs: 0, md: 2 },
                }}>
                    <Box ref={decks} sx={{
                        position: "relative", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", isolation: "isolate",
                        gap: { xs: "4vw", sm: "min(6vw, 84px)" }, width: "100%", maxWidth: 642,
                    }}>
                        {/* Start all three together even if a single deck was already shuffling. */}
                        {deckTypes.map(type => (
                            <DeckPlaceholder key={shuffling ? `all-${type}` : type} type={type} shuffleAll={shuffling} />
                        ))}
                        {flights.map(flight => (
                            <CardFlight key={`${flight.set}-${flight.kind}`} flight={flight}
                                onFinish={() => setFlights(current => current.filter(item => item !== flight))} />
                        ))}
                    </Box>
                    <Button variant="contained" type="submit" disabled={shuffling || !baseSet(options.sets)} aria-busy={shuffling}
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
                            "&.Mui-disabled[aria-busy=true]": { bgcolor: "primary.dark", color: "background.paper" },
                            "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: 3 },
                        }}>
                        {shuffling ? "Shuffling…" : epic ? "Prepare Epic setup" : "Randomize"}
                    </Button>
                    {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                </Stack>
            </Box>
            {setup && (
                <SetupDialog setup={setup} pool={pool} releases={releases} options={options}
                    close={() => setSetup(undefined)} redraw={locks => draw(false, generateSeed(), locks)}
                    replace={next => { setSetup(next); setSeed(next.seed); }} />
            )}
        </>
    );
}
