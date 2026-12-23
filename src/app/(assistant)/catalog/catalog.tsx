"use client";

import { useMemo, useState } from "react";
import { alpha, lighten, type Theme } from "@mui/material/styles";
import data from "../../../../public/cards.json";
import { cardFont } from "../fonts";
import {
    Accordion, AccordionDetails, AccordionSummary, Autocomplete, Box, Button,
    Chip, Divider, FormControlLabel, MenuItem, Paper,
    Stack, SvgIcon, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from "@mui/material";
import PageHeader from "../page-header";
import { usePreferences } from "../preferences";
import { monsterAliases } from "../randomizer/setup";

interface Card {
    name: string;
    class?: string | string[];
    text?: string;
    cost?: number;
    copies?: number;
    strength?: number;
    gold?: number;
    light?: string | number;
    xp?: number;
    vp?: number;
    health?: number;
    weight?: number;
    level?: number;
    ambusher?: boolean;
    doomladen?: boolean;
}

interface Group {
    type: string;
    cards?: Card[];
    families?: { name: string; cards: Card[] }[];
}

const categories: Record<string, string> = {
    Heroes: "Hero", Monsters: "Monster", Thunderstone: "Thunderstone",
    Treasure: "Treasure", Village: "Village", Disease: "Disease",
    Guardian: "Guardian", Basic: "Basic", Special: "Special", Setting: "Setting",
};
const stats = {
    cost: "Cost", health: "Health", strength: "Strength", weight: "Weight", gold: "Gold",
    light: "Light", xp: "XP", vp: "VP", level: "Level", copies: "Copies",
} as const;
const statKeys = Object.keys(stats) as (keyof typeof stats)[];
const compare = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });
const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’‘]/g, "'");
const cards = data.flatMap(set => set.contents.flatMap((group: Group) => {
    const batches = [{ name: "", cards: group.cards ?? [] }, ...(group.families ?? [])];
    return batches.flatMap(batch => {
        const aliases = group.type === "Monsters" ? monsterAliases(batch.name) : [];
        return batch.cards.map(card => {
            const classes = [card.class ?? []].flat().filter(Boolean);
            const search = normalize([card.name, card.text, batch.name, ...aliases, set.set, set.abbr,
                group.type, categories[group.type], ...classes].join(" "));
            return { ...card, classes, search, family: batch.name, type: group.type, set: set.set, abbr: set.abbr };
        });
    });
})).map((card, id) => ({ ...card, id }));
const batchSize = 24;

type CatalogCard = (typeof cards)[number];

function filterOptions(scope: CatalogCard[]) {
    return {
        sets: [...new Set(scope.map(card => card.set))].sort(compare),
        types: [...new Set(scope.map(card => card.type))].sort((a, b) => compare(categories[a], categories[b])),
        classes: [...new Set(scope.flatMap(card => card.classes))].sort(compare),
    };
}

const allOptions = filterOptions(cards);

// Keep unavailable selections out of both the displayed chips and the result query.
function useFilter(options: string[]) {
    const [values, setValues] = useState<string[]>([]);
    const selected = useMemo(() => values.filter(value => options.includes(value)), [values, options]);
    return [selected, setValues] as const;
}

function catalogueEntry(members: CatalogCard[], family: string) {
    const first = members[0];
    return {
        id: family ? `family-${first.id}` : first.id,
        name: family || first.name, family, type: first.type, set: first.set, abbr: first.abbr, members,
        cost: Math.min(...members.map(card => card.cost ?? Infinity)),
    };
}

const individualEntries = cards.map(card => catalogueEntry([card], ""));
const families = new Map<string, CatalogCard[]>();
for (const card of cards) {
    if (!card.family) continue;
    const key = JSON.stringify([card.set, card.type, card.family]);
    const members = families.get(key);
    if (members) members.push(card);
    else families.set(key, [card]);
}
const groupedEntries = [
    ...individualEntries.filter(entry => !entry.members[0].family),
    ...Array.from(families.values(), members => catalogueEntry(members, members[0].family)),
];

const typeLabel = (type: string) => categories[type];

function MultiFilter({ label, options, selected, onChange, getOptionLabel }: {
    label: string;
    options: string[];
    selected: string[];
    onChange: (values: string[]) => void;
    getOptionLabel?: (value: string) => string;
}) {
    return (
        <Autocomplete
            multiple
            disableCloseOnSelect
            options={options}
            value={selected}
            onChange={(_, values) => onChange(values)}
            getOptionLabel={getOptionLabel}
            noOptionsText="No results"
            clearText="Clear"
            openText="Open"
            closeText="Close"
            renderInput={params => <TextField {...params} label={label} />}
        />
    );
}

type Entry = ReturnType<typeof catalogueEntry>;

function frameKey({ type, name }: Entry): keyof Theme["palette"]["cardFrames"] {
    switch (type) {
        case "Heroes": return "hero";
        case "Monsters":
        case "Guardian":
        case "Thunderstone": return "monster";
        case "Village": return "village";
        case "Basic": return name === "Regular" ? "hero" : "village";
        case "Treasure": return "treasure";
        default: return "special";
    }
}

function CatalogEntry({ entry, listView }: {
    entry: Entry;
    listView: boolean;
}) {
    const frame = frameKey(entry);
    return (
        <Accordion
            variant="outlined"
            disableGutters
            slotProps={{ transition: { unmountOnExit: true } }}
            sx={({ palette }) => {
                const color = palette.cardFrames[frame];
                return {
                    minWidth: 0,
                    overflowWrap: "anywhere",
                    borderColor: color,
                    borderRadius: 1,
                    overflow: "hidden",
                    "& .MuiTypography-root, & .MuiChip-root": {
                        fontFamily: cardFont.style.fontFamily,
                        letterSpacing: "normal",
                    },
                    "& .MuiTypography-body2": { fontSize: "1rem" },
                    "& .MuiTypography-h6, & .MuiTypography-subtitle1": {
                        fontWeight: 600,
                        fontSize: listView ? "1.125rem" : "1.375rem",
                    },
                    "&::before": { display: "none" },
                    "& .MuiAccordionSummary-root": {
                        bgcolor: color,
                        color: palette.getContrastText(color),
                        "&:hover": { bgcolor: lighten(color, 0.08) },
                        "&.Mui-focusVisible": { outline: "2px solid currentColor", outlineOffset: -4 },
                    },
                    "& .MuiAccordionSummary-expandIconWrapper": { color: "inherit" },
                    "& .MuiChip-root": { bgcolor: alpha(color, 0.12), fontSize: "0.9375rem", fontWeight: 500 },
                };
            }}
        >
            <AccordionSummary
                id={`entry-${entry.id}`}
                aria-controls={`details-${entry.id}`}
                expandIcon={<SvgIcon><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z" /></SvgIcon>}
            >
                <Stack
                    component="span"
                    direction={listView ? { xs: "column", sm: "row" } : "column"}
                    sx={{ width: "100%", gap: 0.5, pr: 1, justifyContent: "space-between" }}
                >
                    <Typography component="span" variant={listView ? "subtitle1" : "h6"}>
                        {entry.name}
                    </Typography>
                    <Typography component="span" variant="body2" sx={{ alignContent: "center" }}>
                        {typeLabel(entry.type)} · {entry.set.replace(/^AD: /, "")}
                    </Typography>
                </Stack>
            </AccordionSummary>
            <AccordionDetails>
                <Stack spacing={2} divider={<Divider />}>
                    {entry.members.map(card => (
                        <Stack key={card.id} spacing={1}>
                            {entry.family ? (
                                <Typography component="h4" variant="subtitle1">{card.name}</Typography>
                            ) : card.family && (
                                <Typography variant="body2">Family · {card.family}</Typography>
                            )}
                            {!!card.classes.length && (
                                <Typography variant="body2">{card.classes.join(" · ")}</Typography>
                            )}
                            <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
                                {card.text || "Card text unavailable."}
                            </Typography>
                            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
                                {statKeys.filter(key => card[key] !== undefined).map(key => (
                                    <Chip key={key} size="small" label={`${stats[key]} · ${card[key]}`} />
                                ))}
                                {card.ambusher && <Chip size="small" label="Ambusher" />}
                                {card.doomladen && <Chip size="small" label="Doomladen" />}
                            </Stack>
                        </Stack>
                    ))}
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}

export default function Catalog() {
    const { owned } = usePreferences();
    const [ownedOnly, setOwnedOnly] = useState(false);
    const restrictToOwned = ownedOnly && owned.length > 0;
    const { sets, types, classes } = useMemo(() => restrictToOwned
        ? filterOptions(cards.filter(card => owned.includes(card.abbr)))
        : allOptions, [restrictToOwned, owned]);
    const [query, setQuery] = useState("");
    const [selectedSets, setSets] = useFilter(sets);
    const [selectedTypes, setTypes] = useFilter(types);
    const [selectedClasses, setClasses] = useFilter(classes);
    const [sort, setSort] = useState("az");
    const [listView, setListView] = useState(true);
    const [groupFamilies, setGroupFamilies] = useState(true);
    const [limit, setLimit] = useState(batchSize);
    const words = normalize(query).trim().split(/\s+/);
    const entries = groupFamilies ? groupedEntries : individualEntries;
    const matches = entries.filter(entry => (!restrictToOwned || owned.includes(entry.abbr))
        && (!selectedSets.length || selectedSets.includes(entry.set))
        && (!selectedTypes.length || selectedTypes.includes(entry.type))
        && entry.members.some(card => (!selectedClasses.length || card.classes.some(trait => selectedClasses.includes(trait)))
            && words.every(word => card.search.includes(word))));
    matches.sort((a, b) => {
        const name = compare(a.name, b.name);
        if (sort === "za") return -name;
        if (sort === "set") return compare(a.set, b.set) || name;
        if (sort === "cost") return a.cost - b.cost || name;
        return name;
    });
    function reset() {
        setSets([]); setTypes([]); setClasses([]); setQuery(""); setLimit(batchSize); setOwnedOnly(false);
    }
    function update<T,>(setter: (value: T) => void, value: T) {
        setter(value); setLimit(batchSize);
    }
    return (
        <>
            <Box component="header" sx={{ mb: 3 }}>
                <PageHeader title="Card Catalog" />
                <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
                    {cards.length} cards · {allOptions.sets.length} sets · {allOptions.types.length} types
                </Typography>
            </Box>
            <Stack direction={{ xs: "column", md: "row" }} sx={{ gap: 3, alignItems: { md: "flex-start" } }}>
                <Paper component="aside" variant="outlined" sx={{ p: 2, width: { md: 280 }, flexShrink: 0 }}>
                    <Stack spacing={2.5}>
                        <Typography variant="h6" component="h2">Filters</Typography>
                        {owned.length > 0 && (
                            <FormControlLabel label="My collection only" control={
                                <Switch checked={ownedOnly} onChange={event => update(setOwnedOnly, event.target.checked)} />
                            } />
                        )}
                        <MultiFilter label="Set" options={sets} selected={selectedSets}
                            onChange={values => update(setSets, values)} />
                        <MultiFilter label="Card type" options={types} getOptionLabel={typeLabel}
                            selected={selectedTypes} onChange={values => update(setTypes, values)} />
                        <MultiFilter label="Class" options={classes} selected={selectedClasses}
                            onChange={values => update(setClasses, values)} />
                        <Button onClick={reset} disabled={!(ownedOnly || query || selectedSets.length || selectedTypes.length || selectedClasses.length)}>
                            Reset
                        </Button>
                    </Stack>
                </Paper>
                <Stack component="section" aria-label="Catalog results" sx={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Paper variant="outlined" sx={{ p: 2, display: "grid", gap: 2 }}>
                        <Stack direction={{ xs: "column", sm: "row" }} sx={{ gap: 2 }}>
                            <TextField fullWidth type="search" label="Search the catalog"
                                placeholder="Card, family, effect…" value={query}
                                onChange={event => update(setQuery, event.target.value)} />
                            <TextField select label="Sort by" value={sort} sx={{ minWidth: 190 }}
                                onChange={event => update(setSort, event.target.value)}>
                                <MenuItem value="az">Name (A–Z)</MenuItem>
                                <MenuItem value="za">Name (Z–A)</MenuItem>
                                <MenuItem value="set">Set (A–Z)</MenuItem>
                                <MenuItem value="cost">Cost (low to high)</MenuItem>
                            </TextField>
                        </Stack>
                        <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                            <Typography component="h2" variant="subtitle1" aria-live="polite" sx={{ mr: "auto" }}>
                                {matches.length} result{matches.length !== 1 ? "s" : ""}
                            </Typography>
                            <FormControlLabel label="Group by family" control={
                                <Switch checked={groupFamilies} onChange={event => update(setGroupFamilies, event.target.checked)} />
                            } />
                            <ToggleButtonGroup exclusive size="small" aria-label="View mode"
                                value={listView ? "list" : "grid"}
                                onChange={(_, view) => { if (view) setListView(view === "list"); }}>
                                <ToggleButton value="list">List</ToggleButton>
                                <ToggleButton value="grid">Grid</ToggleButton>
                            </ToggleButtonGroup>
                        </Stack>
                    </Paper>
                    <Box sx={{
                        display: "grid", alignItems: "start", gap: listView ? 1 : 2,
                        gridTemplateColumns: listView ? "1fr" : "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                    }}>
                        {matches.slice(0, limit).map(entry => (
                            <CatalogEntry key={entry.id} entry={entry} listView={listView} />
                        ))}
                    </Box>
                    {!matches.length && (
                        <Stack sx={{ alignItems: "center", gap: 1, py: 4 }}>
                            <Typography variant="h6" component="h3">No cards found</Typography>
                            <Typography>Try changing your search or filters.</Typography>
                            <Button onClick={reset}>Show all cards</Button>
                        </Stack>
                    )}
                    {matches.length > limit && (
                        <Button variant="outlined" sx={{ alignSelf: "center" }} onClick={() => setLimit(limit + batchSize)}>
                            Show more cards
                        </Button>
                    )}
                </Stack>
            </Stack>
        </>
    );
}
