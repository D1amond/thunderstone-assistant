"use client";

import { useMemo, useRef, useState } from "react";
import {
    Box, Button, Chip, Divider, FormControlLabel, IconButton, InputAdornment, ListItemButton, MenuItem,
    OutlinedInput, Paper, Select, Stack, SvgIcon, Switch, Typography,
} from "@mui/material";
import { cardFont } from "../fonts";
import PageHeader from "../page-header";
import { indexRules, searchRules, topics, type Rule, type Topic } from "./search";

const allTopics = "All topics";
type Filter = Topic | typeof allTopics;
const filters = [allTopics, ...topics] as const;
const batchSize = 12;
const heading = { fontFamily: cardFont.style.fontFamily, fontWeight: 600, lineHeight: 1.2 };

const icons: Record<Filter, string> = {
    "All topics": "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    "Turns & actions": "M4 11a8 8 0 0 1 15-3l1 2m0-5v5h-5M20 13a8 8 0 0 1-15 3l-1-2m0 5v-5h5",
    Combat: "m3 3 4 1 12 13-2 2L4 7zm11 16 5-5m-1 4 3 3M14 8l3-4 4-1-1 4-4 4M8 14l-3 3 2 2 3-3m-5-2 5 5m-4-1-3 3",
    Setup: "M3 4h18v16H3zM3 10h18M9 10v10m6-10v10",
    Scoring: "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v6m-5 1h10",
    "Special cards": "M12 2 9 9l-7 3 7 3 3 7 3-7 7-3-7-3zM19 2v5m-2.5-2.5h5",
    "Card rulings": "M8 5h12v16H8zM5 18H3V2h12M11 10h6m-6 4h6m-6 4h3",
    "Solo play": "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2z",
    Variants: "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3",
    "Other sets": "m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5",
    Siege: "M4 21V11L2 9V3h5v4h3V3h4v4h3V3h5v6l-2 2v10zM9 21v-5a3 3 0 0 1 6 0v5",
    Glossary: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
};

function TopicIcon({ topic }: { topic: Filter }) {
    return (
        <SvgIcon sx={{ fontSize: 19 }}>
            <path d={icons[topic]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
        </SvgIcon>
    );
}

function TopicPicker({ results, topic, select }: { results: Rule[]; topic: Filter; select: (value: Filter) => void }) {
    const counts = new Map<Filter, number>([[allTopics, results.length]]);
    for (const rule of results) counts.set(rule.topic, (counts.get(rule.topic) ?? 0) + 1);

    return (
        <>
            <Select size="small" value={topic} inputProps={{ "aria-label": "Browse by topic" }}
                onChange={event => select(event.target.value as Filter)}
                sx={{ display: { md: "none" }, flex: 1, minWidth: 150 }}>
                {filters.map(name => (
                    <MenuItem key={name} value={name}>{name} ({counts.get(name) ?? 0})</MenuItem>
                ))}
            </Select>
            <Paper variant="outlined" component="aside" aria-label="Browse by topic"
                sx={{ display: { xs: "none", md: "block" }, p: 1, borderRadius: 2, gridRow: "1 / 3", gridColumn: 1 }}>
                <Typography component="h2" sx={{ ...heading, fontSize: 25, mx: 1.5, my: 1 }}>Browse by topic</Typography>
                <Divider sx={{ mx: 1.5, mb: 1 }} />
                {filters.map(name => (
                    <ListItemButton key={name} component="button" type="button" selected={topic === name}
                        aria-pressed={topic === name} onClick={() => select(name)}
                        sx={{
                            width: "100%", borderRadius: 1, px: 1.5, gap: 1.5, minHeight: 44,
                            "& .MuiSvgIcon-root": { color: "warning.main" },
                            "&.Mui-selected": {
                                bgcolor: "cardFrames.hero", color: "background.paper",
                                "&:hover": { bgcolor: "secondary.main" },
                                "& .MuiSvgIcon-root": { color: "warning.light" },
                            },
                            "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "warning.main", outlineOffset: -3 },
                        }}>
                        <TopicIcon topic={name} />
                        <Typography component="span" variant="body2" sx={{ flex: 1, fontWeight: 500 }}>{name}</Typography>
                        <Typography component="span" variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {counts.get(name) ?? 0}
                        </Typography>
                    </ListItemButton>
                ))}
            </Paper>
        </>
    );
}

function RuleEntry({ rule, highlight }: { rule: Rule; highlight: RegExp | null }) {
    function marked(text: string) {
        if (!highlight) return text;
        return text.split(highlight).map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part);
    }

    return (
        <Box component="article" sx={{
            px: { xs: 2, sm: 3 }, py: 2.25, "& mark": { backgroundColor: "#fae3a4", color: "inherit" },
            "& + article": { borderTop: "1px solid", borderColor: "#dfcdb5" },
        }}>
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 0.75 }}>
                <Typography component="h3" sx={{ ...heading, fontSize: { xs: 22, sm: 25 } }}>{marked(rule.title)}</Typography>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "secondary.main", letterSpacing: 0.4 }}>
                    {marked(rule.topic)}
                </Typography>
            </Stack>
            <Typography sx={{ mt: 0.75, lineHeight: 1.6, fontSize: { xs: 15, sm: 16 } }}>{marked(rule.body)}</Typography>
            {rule.note && (
                <Typography variant="body2" sx={{ mt: 1.25, pl: 1.5, borderLeft: "3px solid", borderColor: "cardFrames.treasure" }}>
                    <Box component="strong" sx={{ color: "warning.dark" }}>{marked(rule.note[0])}. </Box>
                    {marked(rule.note[1])}
                </Typography>
            )}
            <Stack direction="row" sx={{ mt: 1.25, alignItems: "flex-start", gap: 0.75, color: "text.secondary" }}>
                <TopicIcon topic="Glossary" />
                <Typography variant="caption" sx={{ fontSize: 13 }}>{marked(rule.source)}</Typography>
            </Stack>
        </Box>
    );
}

export default function RulesLookup({ rules }: { rules: Rule[] }) {
    const [query, setQuery] = useState("");
    const [topic, setTopic] = useState<Filter>(allTopics);
    const [clarifications, setClarifications] = useState(false);
    const [limit, setLimit] = useState(batchSize);
    const search = useRef<HTMLInputElement>(null);
    const index = useMemo(() => indexRules(rules), [rules]);
    const results = searchRules(index, query, clarifications);
    const matches = topic === allTopics ? results : results.filter(rule => rule.topic === topic);
    const filtered = !!query || topic !== allTopics || clarifications;
    // Only literal words enter the highlighting pattern. All result text is rendered by React.
    const words = query.match(/[\p{L}\p{N}]+/gu);
    const highlight = words ? new RegExp("\\b(" + words.join("|") + ")", "giu") : null;

    function updateQuery(value: string) {
        setQuery(value);
        setLimit(batchSize);
    }

    function reset() {
        updateQuery("");
        setTopic(allTopics);
        setClarifications(false);
        search.current?.focus();
    }

    return (
        <>
            <PageHeader title="Rules Lookup" />
            <Box sx={{
                display: "grid", gap: { xs: 1.5, md: 3 }, alignItems: "start",
                gridTemplateRows: { md: "auto 1fr" },
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "250px minmax(0, 1fr)", lg: "270px minmax(0, 1fr)" },
            }}>
                <Paper variant="outlined" role="search" sx={{ borderRadius: 2, p: { xs: 1.5, sm: 2 } }}>
                    <OutlinedInput type="search" fullWidth inputRef={search} inputProps={{ "aria-label": "Search rules", maxLength: 160 }}
                        placeholder="Search rules, keywords or card names…" value={query}
                        onChange={event => updateQuery(event.target.value)}
                        sx={{
                            "& input": { py: 1.5 }, "& input::placeholder": { opacity: 0.75 },
                            "& input::-webkit-search-cancel-button": { display: "none" },
                        }}
                        startAdornment={
                            <InputAdornment position="start">
                                <SvgIcon color="primary">
                                    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                        <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
                                    </g>
                                </SvgIcon>
                            </InputAdornment>
                        }
                        endAdornment={query && (
                            <InputAdornment position="end">
                                <IconButton aria-label="Clear search" edge="end" onClick={() => {
                                    updateQuery("");
                                    search.current?.focus();
                                }}>
                                    <SvgIcon><path d="m6 6 12 12M6 18 18 6" stroke="currentColor" strokeWidth="2" /></SvgIcon>
                                </IconButton>
                            </InputAdornment>
                        )} />
                    <Stack direction="row" sx={{ alignItems: "center", gap: 1, mt: 1.25, flexWrap: "wrap" }}>
                        {!filtered && (
                            <Stack direction="row" sx={{ alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                                <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>Try</Typography>
                                {["Level up", "Darkness", "Spoils", "Phoenix"].map(example => (
                                    <Chip key={example} label={example} size="small" variant="outlined" color="secondary"
                                        onClick={() => { updateQuery(example); search.current?.focus(); }} />
                                ))}
                            </Stack>
                        )}
                        <FormControlLabel label="Clarifications only" sx={{ m: 0, ml: { sm: "auto" }, gap: 0.5 }}
                            slotProps={{ typography: { variant: "body2" } }}
                            control={<Switch size="small" checked={clarifications} onChange={event => {
                                setClarifications(event.target.checked);
                                setLimit(batchSize);
                            }} />} />
                    </Stack>
                </Paper>
                <TopicPicker results={results} topic={topic} select={value => {
                    setTopic(value);
                    setLimit(batchSize);
                }} />
                <Stack component="section" aria-labelledby="rule-count" sx={{ gap: 1.5, minWidth: 0 }}>
                    <Stack direction="row" sx={{ minHeight: 36, alignItems: "center", justifyContent: "space-between" }}>
                        <Typography id="rule-count" component="h2" variant="subtitle1" aria-live="polite" aria-atomic="true" sx={{ fontWeight: 500 }}>
                            {matches.length + (matches.length === 1 ? " result" : " results") + (topic !== allTopics ? " in " + topic : "")}
                        </Typography>
                        {filtered && <Button size="small" onClick={reset} sx={{ textTransform: "none" }}>Reset filters</Button>}
                    </Stack>
                    {matches.length ? (
                        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
                            {matches.slice(0, limit).map(rule => (
                                <RuleEntry key={rule.topic + rule.title} rule={rule} highlight={highlight} />
                            ))}
                        </Paper>
                    ) : (
                        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
                            <Typography component="h3" sx={{ ...heading, fontSize: 26 }}>No rules found</Typography>
                            <Typography color="text.secondary" sx={{ my: 1 }}>
                                Try a shorter phrase, a card name or another topic.
                            </Typography>
                            <Button onClick={reset}>Show all rules</Button>
                        </Paper>
                    )}
                    {matches.length > limit && (
                        <Button variant="outlined" sx={{ alignSelf: "center" }} onClick={() => setLimit(limit + batchSize)}>
                            Show more rules
                        </Button>
                    )}
                </Stack>
            </Box>
        </>
    );
}
