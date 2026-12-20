import { Box, Checkbox, FormControlLabel, FormGroup, FormLabel, Typography } from "@mui/material";
import type { StaticImageData } from "next/image";
import towers from "../../../../documentation/sources/box-art/towers-of-ruin.webp";
import worlds from "../../../../documentation/sources/box-art/worlds-collide.webp";
import numenera from "../../../../documentation/sources/box-art/numenera.webp";
import starter from "../../../../documentation/sources/box-art/starter-set.webp";
import caverns from "../../../../documentation/sources/box-art/caverns-of-bane.webp";
import root from "../../../../documentation/sources/box-art/root-of-corruption.webp";
import abyss from "../../../../documentation/sources/box-art/into-the-abyss.webp";
import { cardFont } from "../fonts";
import { baseSet, baseSets, type Releases } from "./setup";

// Frame the illustration between the printed title and the bottom of each box.
const boxArt: Record<string, { image: StaticImageData; cropTop: number; centerX?: number }> = {
    ToR: { image: towers, cropTop: 21 },
    WC: { image: worlds, cropTop: 22 },
    N: { image: numenera, cropTop: 25, centerX: 67 },
    SS: { image: starter, cropTop: 31 },
    CoB: { image: caverns, cropTop: 25 },
    RoC: { image: root, cropTop: 27 },
    ItA: { image: abyss, cropTop: 30 },
};

export type SetAnimation =
    | { set: string; kind: "deal"; x: number; y: number }
    | { set: string; kind: "discard" };

function SetCheckbox({ abbr, label, checked, collection, onChange }: {
    abbr: string;
    label: string;
    checked: boolean;
    collection: boolean;
    onChange: (checked: boolean, animation?: SetAnimation) => void;
}) {
    const art = boxArt[abbr];
    const centerX = art?.centerX ?? 81;

    function animationFor(input: HTMLInputElement): SetAnimation | undefined {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!input.checked) return { set: abbr, kind: "discard" };
        const box = input.labels?.[0];
        if (!box) return;
        const { left, top, width, height } = box.getBoundingClientRect();
        return { set: abbr, kind: "deal", x: left + width * centerX / 100, y: top + height / 2 };
    }

    const highlighted = {
        bgcolor: "cardFrames.hero", color: "background.paper", borderColor: "warning.main",
        "& .MuiCheckbox-root:not(.Mui-checked)": { color: "background.paper" },
        "& .MuiFormControlLabel-label": { textShadow: "0 1px 3px #000" },
        "&::before": { opacity: 1, filter: "grayscale(0)", scale: "1" },
    };
    return (
        <FormControlLabel
            label={label}
            control={
                <Checkbox size="small" checked={checked}
                    onChange={({ target }) => onChange(target.checked, collection ? undefined : animationFor(target))}
                    sx={{ p: 0.75, "&.Mui-checked": { color: "warning.light" } }} />
            }
            sx={{
                position: "relative", isolation: "isolate", overflow: "hidden",
                m: 0, pl: 0.5, pr: 1, py: 0.75, minHeight: collection ? "clamp(80px, 10cqi, 136px)" : 64, borderRadius: 1.5,
                border: "1px solid", borderColor: "divider",
                bgcolor: "background.paper", color: "text.primary",
                "& .MuiFormControlLabel-label": {
                    fontFamily: cardFont.style.fontFamily, fontWeight: 600, lineHeight: 1.1,
                    fontSize: collection ? "clamp(16px, 2cqi, 24px)" : "clamp(16px, 2.7cqi, 19px)",
                    textWrap: "balance", maxWidth: "54%",
                },
                "&::before": art ? {
                    content: '""', position: "absolute", zIndex: -1, top: 0, left: `${centerX}%`,
                    width: "114%", minWidth: 180, aspectRatio: art.image.width / art.image.height,
                    translate: `-50% -${art.cropTop}%`, transformOrigin: `50% ${art.cropTop}%`,
                    backgroundImage: `url("${art.image.src}")`, backgroundSize: "cover",
                    maskImage: "linear-gradient(90deg, transparent, #0002 30%, black 60%)",
                    opacity: 0.44, filter: "grayscale(1)", scale: "0.82",
                    "@media (prefers-reduced-motion: no-preference)": {
                        transition: "scale 300ms ease-out, opacity 200ms ease, filter 200ms ease",
                    },
                } : {},
                "&:has(:checked), &:has(.Mui-focusVisible)": highlighted,
                "@media (hover: hover)": {
                    "&:hover": { ...highlighted, boxShadow: "0 2px 5px #4d2f1426" },
                },
                "&:has(.Mui-focusVisible)": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: 2 },
            }}
        />
    );
}

export default function SetChoices({ releases, sets, onChange, collection = false }: {
    releases: Releases;
    sets: string[];
    collection?: boolean;
    onChange: (sets: string[], animation?: SetAnimation) => void;
}) {
    const base = baseSet(sets);
    const groups = [
        { label: "Base sets", values: baseSets.filter(abbr => releases[abbr]) },
        { label: "Expansions", values: Object.keys(releases).filter(abbr => !baseSets.includes(abbr)) },
    ];
    return (
        <Box sx={{ gridColumn: "1 / -1", containerType: "inline-size", display: "grid", gap: 1.5 }}>
            {groups.map(({ label, values }) => (
                <Box key={label}>
                    <FormLabel component="div">
                        {label}
                        {collection && ` · ${values.filter(id => sets.includes(id)).length} of ${values.length}`}
                    </FormLabel>
                    <FormGroup aria-label={label} role="group" sx={{
                        display: "grid", gap: 1, gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        "@container (width < 280px)": { gridTemplateColumns: "1fr" },
                        [`@container (width < ${values.length * 148}px)`]: {
                            "& > label:last-of-type:nth-of-type(odd)": { gridColumn: "1 / -1" },
                        },
                        [`@container (min-width: ${values.length * 148}px)`]: {
                            gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))`,
                        },
                    }}>
                        {values.map(abbr => (
                            <SetCheckbox key={abbr} abbr={abbr} label={releases[abbr]} checked={sets.includes(abbr)} collection={collection}
                                onChange={(checked, animation) => onChange(checked
                                    ? [...sets, abbr] : sets.filter(set => set !== abbr), animation)} />
                        ))}
                    </FormGroup>
                </Box>
            ))}
            {!collection && (!base ? (
                <Typography role="status" variant="body2" color="error">Select at least one base set to randomize.</Typography>
            ) : baseSets.some(abbr => abbr !== base && sets.includes(abbr)) && (
                <Typography variant="body2" color="text.secondary">
                    Use the board and basic supplies from {releases[base]}.
                </Typography>
            ))}
        </Box>
    );
}
