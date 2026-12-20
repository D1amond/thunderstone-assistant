import { useId, useState } from "react";
import { Box, List, ListItemButton, ListItemText, SvgIcon, Tab, Tabs, Typography } from "@mui/material";
import scenarios from "../../../../public/game-setups.json";
import { cardFont } from "../fonts";
import { challenges, series } from "./challenges";
import { BoardIcon, Choice, PanelFrame } from "./controls";
import type { Releases, Setup } from "./setup";

const books = [...new Set(scenarios.map(scenario => scenario.sets[scenario.sets.length - 1]))];

export default function SetupBrowser({ open, releases }: { open: (setup: Setup) => void; releases: Releases }) {
    const id = useId();
    const [tab, setTab] = useState(0);
    const [book, setBook] = useState("ToR");
    const setups = scenarios.filter(scenario => scenario.sets.at(-1) === book);

    return (
        <PanelFrame>
            <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" aria-label="Preset setups"
                sx={{
                    mb: 2.25, borderBottom: "1px solid #dfcdb5",
                    "& .MuiTab-root": {
                        fontFamily: cardFont.style.fontFamily, fontWeight: 600, textTransform: "none",
                        fontSize: { xs: 19, lg: 22 }, minWidth: 0, px: 0.25, py: 1,
                    },
                }}>
                <Tab label="Official setups" id={`${id}-tab-0`} aria-controls={`${id}-panel-0`} />
                <Tab label="Challenges" id={`${id}-tab-1`} aria-controls={`${id}-panel-1`} />
            </Tabs>
            <Box role="tabpanel" hidden={tab !== 0} id={`${id}-panel-0`} aria-labelledby={`${id}-tab-0`}>
                <Choice label="Rulebook" hideLabel value={book} values={books}
                    describe={abbr => releases[abbr]} onChange={setBook} />
                <SetupList setups={setups} open={open} />
                {book !== "ToR" && (
                    <Typography color="text.secondary" variant="body2" sx={{ mt: 2.5 }}>
                        Requires Towers of Ruin and {releases[book]}.
                    </Typography>
                )}
            </Box>
            <Box role="tabpanel" hidden={tab !== 1} id={`${id}-panel-1`} aria-labelledby={`${id}-tab-1`}>
                <Typography component="h2" sx={{ fontFamily: cardFont.style.fontFamily, fontWeight: 600, fontSize: 23 }}>
                    {series}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Four homebrew setups for Towers of Ruin. Each chapter offers one fewer village stack with Light.
                </Typography>
                <SetupList setups={challenges} open={open} />
            </Box>
        </PanelFrame>
    );
}

function SetupList({ setups, open }: { setups: Setup[]; open: (setup: Setup) => void }) {
    return (
        <List component="div" disablePadding sx={{ mt: 1, mb: -1 }}>
            {setups.map((setup, index) => (
                <ListItemButton key={setup.name} component="button" type="button" onClick={() => open(setup)}
                    sx={{
                        width: "100%", gap: 1.5, px: 0.5, py: 1,
                        "&:not(:last-child)": { borderBottom: "1px solid #e8ddcc" },
                    }}>
                    <Box sx={{
                        bgcolor: setup.board === "Wilderness" ? "#e1e8db" : "#ede1d6",
                        color: setup.board === "Wilderness" ? "#3c5c43" : "#75442c",
                        width: 38, height: 38, borderRadius: 1.5, flexShrink: 0, display: "grid", placeItems: "center",
                    }}>
                        <BoardIcon board={setup.board} />
                    </Box>
                    <ListItemText primary={setup.challenge ? `${index + 1}. ${setup.name}` : setup.name}
                        secondary={[setup.challenge?.difficulty, setup.board, setup.bearer].filter(Boolean).join(" · ")}
                        slotProps={{ primary: { sx: { fontWeight: 500 } } }} sx={{ my: 0 }} />
                    <SvgIcon sx={{ color: "warning.dark", fontSize: 19 }}>
                        <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
                    </SvgIcon>
                </ListItemButton>
            ))}
        </List>
    );
}
