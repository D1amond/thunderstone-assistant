import {
    Box, Button, Checkbox, FormControlLabel, InputAdornment, Stack, SvgIcon, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import { BoardIcon, Choice, Field, SetupPanel } from "./controls";
import { generateSeed } from "./seed";
import SetChoices, { type SetAnimation } from "./set-choices";
import {
    baseSet, expansionOptions, methods, soloDifficulties, supportsMethod, type Pool, type Releases, type Settings,
} from "./setup";

const meepleColors = ["#9c3125", "#2e4b57", "#b27a27", "#386348", "#704566"];

const meeplePositions = [
    [[6, 6]],
    [[0, 6], [12, 6]],
    [[6, 0], [0, 12], [12, 12]],
    [[0, 0], [12, 0], [0, 12], [12, 12]],
    [[3, 0], [15, 0], [-3, 12], [9, 12], [21, 12]],
];

function PlayerCountIcon({ count }: { count: number }) {
    return (
        <SvgIcon viewBox="-6 0 36 24" sx={{
            width: 32, height: 18, mr: 0.5,
            ".Mui-selected & path": {
                stroke: "#fff", strokeWidth: 1.5, strokeLinejoin: "round", paintOrder: "stroke fill",
            },
        }}>
            {meeplePositions[count - 1].map(([x, y], index) => (
                <path key={`${x}-${y}`} transform={`translate(${x} ${y})`}
                    fill={meepleColors[index]}
                    d="M4 4a2.25 2.25 0 1 1 4 0l3.5 2v1.5H9l2 4H7.5L6 9l-1.5 2.5H1l2-4H.5V6Z" />
            ))}
        </SvgIcon>
    );
}

export default function GameSettings({ pool, options, change, reset, releases, owned, seed, changeSeed }: {
    pool: Pool;
    options: Settings;
    releases: Releases;
    owned: string[];
    seed: string;
    changeSeed: (value: string) => void;
    change: (values: Partial<Settings>, animation?: SetAnimation) => void;
    reset: () => void;
}) {
    const { players, method, sets, board, difficulty } = options;
    const included = sets.filter(set => owned.includes(set)).length;
    const outside = sets.length - included;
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
                    <ToggleButtonGroup fullWidth exclusive aria-label="Players"
                        value={players} onChange={(_, value) => { if (value) change({ players: value }); }}>
                        {[1, 2, 3, 4, 5].map(count => (
                            <ToggleButton key={count} value={count} disabled={starter && count === 1}
                                aria-label={count === 1 ? "1 player, solo" : `${count} players`}>
                                <PlayerCountIcon count={count} />
                                {count}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Field>
                <Field label="Board side">
                    <ToggleButtonGroup fullWidth exclusive aria-label="Board side"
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
                <Stack spacing={1} sx={{ gridColumn: "1 / -1" }}>
                    {owned.length > 0 && (
                        <Stack direction="row" sx={{ gap: 1, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                            <Typography role="status" variant="body2" color="text.secondary">
                                Using {included} of {owned.length} owned {owned.length === 1 ? "set" : "sets"}
                                {outside > 0 && ` · ${outside} outside your collection`}
                            </Typography>
                            <Button size="small" disabled={!outside && included === owned.length}
                                onClick={() => change({ sets: owned })} sx={{ textTransform: "none" }}>
                                Use my sets
                            </Button>
                        </Stack>
                    )}
                    <SetChoices releases={releases} sets={sets} onChange={(sets, animation) => change({ sets }, animation)} />
                </Stack>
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
                <TextField label="Seed" value={seed} placeholder="Random" autoComplete="off"
                    onChange={event => changeSeed(event.target.value)}
                    helperText="Use the same seed and settings to replay a setup."
                    slotProps={{
                        htmlInput: { spellCheck: false, autoCapitalize: "off" },
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Button size="small" onClick={() => changeSeed(generateSeed())}
                                        sx={{ textTransform: "none", whiteSpace: "nowrap", mr: -1 }}>
                                        New seed
                                    </Button>
                                </InputAdornment>
                            ),
                        },
                    }} />
            </Box>
        </SetupPanel>
    );
}
