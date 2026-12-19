import {
    Box, Button, Checkbox, FormControlLabel, FormGroup, SvgIcon, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import { BoardIcon, Choice, Field, SetupPanel } from "./controls";
import {
    baseSet, baseSets, expansionOptions, methods, soloDifficulties, supportsMethod, type Pool, type Releases, type Settings,
} from "./setup";

const toggleStyles = {
    bgcolor: "#fffdf9", borderRadius: 1.5,
    "& .MuiToggleButton-root": {
        borderColor: "#cdbca7", color: "text.primary", py: 0.75, px: 0.5, minHeight: 42,
        fontSize: { xs: 14, sm: 16, md: 14, lg: 16 }, textTransform: "none", gap: 0.75, lineHeight: 1.25,
        "&.Mui-selected": { bgcolor: "cardFrames.hero", color: "background.paper" },
        "&.Mui-selected:hover": { bgcolor: "secondary.main" },
        "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "warning.light", outlineOffset: -4 },
    },
};

function SetChoices({ releases, sets, onChange }: {
    releases: Releases;
    sets: string[];
    onChange: (sets: string[]) => void;
}) {
    const base = baseSet(sets);
    const groups = [
        { label: "Base sets", values: baseSets.filter(abbr => releases[abbr]) },
        { label: "Expansions", values: Object.keys(releases).filter(abbr => !baseSets.includes(abbr)) },
    ];
    return (
        <Box sx={{ gridColumn: "1 / -1" }}>
            {groups.map(({ label, values }) => (
                <Box key={label} sx={{
                    display: "grid", gridTemplateColumns: { xs: "1fr", lg: "110px 1fr" }, alignItems: "baseline",
                }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
                    <FormGroup row aria-label={label} role="group" sx={{
                        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 174px), 1fr))",
                    }}>
                        {values.map(abbr => (
                            <FormControlLabel key={abbr} label={releases[abbr]} sx={{ mr: 0 }}
                                control={<Checkbox checked={sets.includes(abbr)}
                                    onChange={(_, checked) => onChange(checked
                                        ? [...sets, abbr] : sets.filter(set => set !== abbr))} />} />
                        ))}
                    </FormGroup>
                </Box>
            ))}
            {!base ? (
                <Typography role="status" variant="body2" color="error">Select at least one base set to randomize.</Typography>
            ) : baseSets.some(abbr => abbr !== base && sets.includes(abbr)) && (
                <Typography variant="body2" color="text.secondary">
                    Use the board and basic supplies from {releases[base]}.
                </Typography>
            )}
        </Box>
    );
}

export default function GameSettings({ pool, options, change, reset, releases }: {
    pool: Pool;
    options: Settings;
    releases: Releases;
    change: (values: Partial<Settings>) => void;
    reset: () => void;
}) {
    const { players, method, sets, board, difficulty } = options;
    const solo = players === 1;
    const siege = method === "Siege";
    const epic = method === "Epic Thunderstone";
    const starter = baseSet(sets) === "SS";
    const { treasures, guardians, settings } = expansionOptions(pool, options);
    const soloOmissions = pool.filter(card => sets.includes(card.set) && card.solo === false).map(card => card.name);
    if (sets.includes("ToR")) soloOmissions.push("Imp", "Dire Wolf");
    const descriptions = {
        Standard: solo && difficulty === "Nightmare"
            ? "This app draws three groups covering levels 2 and 3. The rules leave the split open."
            : "One monster group from each level.",
        "Random Dungeon": solo && difficulty === "Nightmare"
            ? "Three random groups from levels 2 and 3."
            : "Three monster groups of any level.",
        "4-4-4": "Open with level 1 monsters and save tougher foes for the end.",
        "Epic Thunderstone": "Use the whole collection. Shuffle the physical cards by type and level.",
        Siege: "Cooperative play with two groups per level and a Guardian.",
    };

    return (
        <SetupPanel title="Game settings"
            icon={<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4v4h4V4zM13 10v4h4v-4zM7 16v4h4v-4z"
                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
            action={
                <Button size="small" onClick={reset} sx={{ textTransform: "none", fontSize: 14, py: 0.25 }}
                    startIcon={<SvgIcon><path d="M12 4a8 8 0 1 1-7.75 10h2.1A6 6 0 1 0 8 7.53L11 11H3V3l3.5 3.1A8 8 0 0 1 12 4Z" /></SvgIcon>}>
                    Reset
                </Button>
            }
        >
            <Box sx={{
                flex: 1, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                rowGap: 2.25, columnGap: { xs: 2, lg: 4 }, alignContent: "space-between",
            }}>
                <Field label="Players" hint={starter ? "The Starter Set supports 2–5 players." : undefined}>
                    <ToggleButtonGroup fullWidth exclusive aria-label="Players" sx={toggleStyles}
                        value={players} onChange={(_, value) => { if (value) change({ players: value }); }}>
                        {[1, 2, 3, 4, 5].map(count => (
                            <ToggleButton key={count} value={count} disabled={starter && count === 1}
                                aria-label={count === 1 ? "1 player, solo" : `${count} players`}>
                                {count}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Field>
                <Field label="Board side">
                    <ToggleButtonGroup fullWidth exclusive aria-label="Board side" sx={toggleStyles}
                        value={board} onChange={(_, value) => { if (value) change({ board: value }); }}>
                        {["Wilderness", "Dungeon"].map(side => (
                            <ToggleButton key={side} value={side} disabled={(siege || starter) && side === "Wilderness"}>
                                <BoardIcon board={side} />{side}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Field>
                {solo && (
                    <>
                        <Box sx={{ gridColumn: soloOmissions.length ? "auto" : "1 / -1" }}>
                            <Choice label="Solo difficulty" value={difficulty} values={soloDifficulties(sets)}
                                hint={baseSet(sets) === "N" ? "Both difficulties start with an empty hall." : undefined}
                                onChange={difficulty => change({ difficulty })} />
                        </Box>
                        {!!soloOmissions.length && <Box sx={{ alignSelf: "center", mt: { sm: 2.5 } }}>
                            <FormControlLabel label="Use catalog solo exclusions"
                                control={<Checkbox checked={options.soloAdvice}
                                    onChange={(_, soloAdvice) => change({ soloAdvice })} />} />
                            {options.soloAdvice && (
                                <Typography variant="body2" color="text.secondary">
                                    Omit {soloOmissions.join(", ")}.
                                </Typography>
                            )}
                        </Box>}
                    </>
                )}
                <Choice label="Setup method" value={method} values={methods} hint={descriptions[method]}
                    onChange={method => change({ method })}
                    disabled={value => !supportsMethod(value, options)}
                    describe={value => {
                        if (supportsMethod(value, options)) return value;
                        if (starter && value === "Epic Thunderstone") return value + " · needs a full board";
                        return value === "Siege" ? "Siege · Root of Corruption, 3–5 players" : value + " · multiplayer";
                    }} />
                {epic || siege ? (
                    <Field label={epic ? "Village" : "Siege poster"}>
                        <Typography variant="body2">
                            {epic ? "Use four mixed hero stacks and nine mixed village stacks."
                                : `Use ${players === 3 ? 4 : 5} files with five wall tokens each. Use the standard village.`}
                        </Typography>
                    </Field>
                ) : starter ? (
                    <Field label="Village selection">
                        <Typography variant="body2">Lay out eight random stacks in two rows of four.</Typography>
                    </Field>
                ) : (
                    <Choice label="Village selection" value={options.unrestricted ? "Unrestricted" : "Board limits"}
                        values={["Board limits", "Unrestricted"]} onChange={value => change({ unrestricted: value === "Unrestricted" })}
                        hint={options.unrestricted ? "Eight stacks of any type." : "Up to 2 items and 3 of each other type."} />
                )}
                <SetChoices releases={releases} sets={sets} onChange={sets => change({ sets })} />
                {!!treasures.length && (
                    <Choice label="Treasure" value={options.treasure}
                        values={["", "Draw", ...treasures.map(card => card.name)]}
                        describe={value => value === "Draw" ? "Draw with monsters" : value || "None"}
                        onChange={treasure => change({ treasure })} />
                )}
                {!!guardians.length && (
                    <Choice label="Guardian" value={options.guardian}
                        values={[...(siege ? [] : [""]), ...guardians.map(card => card.name)]}
                        describe={value => value || "None"} onChange={guardian => change({ guardian })} />
                )}
                {!!settings.length && (
                    <Choice label="Numenera setting" value={options.setting}
                        values={["", "Random", ...settings.map(card => card.name)]}
                        describe={value => value || "None"} onChange={setting => change({ setting })} />
                )}
            </Box>
        </SetupPanel>
    );
}
