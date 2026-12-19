import { useState } from "react";
import { Box, List, ListItemButton, ListItemText, SvgIcon, Typography } from "@mui/material";
import scenarios from "../../../../public/game-setups.json";
import { BoardIcon, Choice, SetupPanel } from "./controls";
import type { Releases, Setup } from "./setup";

const books = [...new Set(scenarios.map(scenario => scenario.sets[scenario.sets.length - 1]))];

export default function OfficialSetups({ open, releases }: { open: (setup: Setup) => void; releases: Releases }) {
    const [book, setBook] = useState("ToR");
    const setups = scenarios.filter(scenario => scenario.sets.at(-1) === book);

    return (
        <SetupPanel title="Official setups"
            icon={<path d="M12 6C9 4 6 3.5 2 4v15c4-.5 7 0 10 2 3-2 6-2.5 10-2V4c-4-.5-7 0-10 2v15"
                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />}>
            <Choice label="Rulebook" hideLabel value={book} values={books}
                describe={abbr => releases[abbr]} onChange={setBook} />
            <List component="div" disablePadding sx={{ mt: 1, mb: -1 }}>
                {setups.map(setup => (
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
                        <ListItemText primary={setup.name} secondary={`${setup.board} · ${setup.bearer}`}
                            slotProps={{ primary: { sx: { fontWeight: 500 } } }} sx={{ my: 0 }} />
                        <SvgIcon sx={{ color: "warning.dark", fontSize: 19 }}>
                            <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
                        </SvgIcon>
                    </ListItemButton>
                ))}
            </List>
            {book !== "ToR" && (
                <Typography color="text.secondary" variant="body2" sx={{ mt: 2.5 }}>
                    Requires Towers of Ruin and {releases[book]}.
                </Typography>
            )}
        </SetupPanel>
    );
}
