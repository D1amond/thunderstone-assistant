"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { cardFont } from "../fonts";
import CardBurn from "./card-burn";
import { decks, DeckSeal, type DeckType } from "./deck-art";
import type { SetAnimation } from "./set-choices";
import styles from "./deck-placeholder.module.css";

export const deckTypes = Object.keys(decks) as DeckType[];

function CardBack({ type, index }: { type: DeckType; index: number }) {
    const deck = decks[type];
    return (
        <Box component="span" className={styles.card} sx={{
            "--index": index,
            bgcolor: deck.color, color: "warning.light", border: "3px solid #211b1a",
            backgroundImage: "radial-gradient(ellipse at 50% 40%, #ffffff14, #0004)",
        }}>
            <svg viewBox="0 0 150 210" width="100%" height="100%" preserveAspectRatio="none"
                aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
                <g fill="none" stroke="currentColor">
                    <rect x="5" y="5" width="140" height="200" rx="6" opacity=".8" />
                    <path d="M24 10H126Q126 24 140 24V186Q126 186 126 200H24Q24 186 10 186V24Q24 24 24 10Z" opacity=".65" />
                </g>
                <DeckSeal deck={deck} />
                <g fill="currentColor">
                    {[14, 136].map(x => [14, 196].map(y => (
                        <path key={`${x}-${y}`} transform={`translate(${x} ${y})`} d="M0-5 2-2 5 0 2 2 0 5-2 2-5 0-2-2Z" />
                    )))}
                    <path d="M75 11 79 17 75 23 71 17ZM75 137 79 143 75 149 71 143Z" />
                </g>
            </svg>
            <Typography component="span" sx={{
                position: "absolute", left: 0, top: "73%", width: "100%", textAlign: "center", color: "#ffdfa4",
                fontFamily: cardFont.style.fontFamily, fontSize: "clamp(10px, 3.2vw, 18px)", fontWeight: 600,
                textTransform: "uppercase", letterSpacing: "0.06em",
            }}>
                {deck.label}
            </Typography>
        </Box>
    );
}

export function CardFlight({ flight, onFinish }: { flight: SetAnimation; onFinish: () => void }) {
    const row = useRef<HTMLDivElement>(null);
    const remaining = useRef(deckTypes.length);

    useLayoutEffect(() => {
        if (flight.kind !== "deal") return;
        // Checking a set can add settings and move the decks. Measure the new layout before paint.
        const slots = Array.from(row.current!.children, element => {
            const { left, top, width, height } = element.getBoundingClientRect();
            return { style: (element as HTMLElement).style, x: flight.x - left - width / 2, y: flight.y - top - height / 2 };
        });
        // Send the farthest card first so the others don't cross over it.
        slots.sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
        slots.forEach(({ style, x, y }, order) => {
            style.setProperty("--order", String(order));
            style.setProperty("--from-x", `${x}px`);
            style.setProperty("--from-y", `${y}px`);
        });
    }, [flight]);

    return (
        <div ref={row} aria-hidden="true" className={styles.flight} onAnimationEnd={() => {
            if (--remaining.current === 0) onFinish();
        }}>
            {deckTypes.map((type, index) => (
                <span key={type} className={styles[flight.kind]}>
                    <CardBack type={type} index={index} />
                    {flight.kind === "discard" && <CardBurn index={index} />}
                </span>
            ))}
        </div>
    );
}

export default function DeckPlaceholder({ type, shuffleAll }: { type: DeckType; shuffleAll: boolean }) {
    const [manualShuffle, setManualShuffle] = useState(false);
    const shuffling = shuffleAll || manualShuffle;

    return (
        <ButtonBase
            type="button"
            disableRipple
            aria-label={`Shuffle ${decks[type].label} deck`}
            disabled={shuffleAll}
            onClick={() => setManualShuffle(true)}
            sx={{
                width: "100%", aspectRatio: "5 / 7", borderRadius: "7% / 5%",
                zIndex: shuffling ? 1 : "auto",
                "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: 5 },
                "@media (hover: hover)": { "&:hover": { filter: "brightness(1.12)" } },
            }}
        >
            <span
                aria-hidden="true"
                className={shuffling ? styles.shuffle : styles.stack}
                data-together={shuffleAll}
                onAnimationEnd={event => {
                    if (event.target === event.currentTarget) setManualShuffle(false);
                }}
            >
                {Array.from({ length: shuffling ? 8 : 1 }, (_, index) => (
                    <CardBack key={index} type={type} index={index} />
                ))}
            </span>
        </ButtonBase>
    );
}
