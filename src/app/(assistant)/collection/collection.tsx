"use client";

import Link from "next/link";
import { Box, Button, Divider, Stack, SvgIcon, Typography } from "@mui/material";
import PageHeader from "../page-header";
import { usePreferences } from "../preferences";
import { SetupPanel } from "../randomizer/controls";
import SetChoices from "../randomizer/set-choices";
import { baseSet } from "../randomizer/setup";

export default function Collection() {
    const { owned, setOwned, releases, temporary } = usePreferences();
    const all = Object.keys(releases);
    const base = baseSet(owned);

    return (
        <>
            <PageHeader title="My Collection" />
            <SetupPanel title="Owned sets"
                icon={<path d="M3 4h5v16H3zM8 4h5v16H8zM14 5l4-1 4 15-4 1zM3 8h10M3 16h10"
                    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />}
                action={
                    <Stack direction="row" sx={{ "& button": { minWidth: 0, textTransform: "none" } }}>
                        <Button size="small" disabled={owned.length === all.length} onClick={() => setOwned(all)}>Select all</Button>
                        <Button size="small" disabled={!owned.length} onClick={() => setOwned([])}>Clear</Button>
                    </Stack>
                }>
                <Stack spacing={2.5}>
                    <Typography variant="body2">
                        Select the boxes you own. The randomizer starts with these sets.
                        You can add or leave out boxes for a game without changing your collection.
                    </Typography>
                    <SetChoices collection releases={releases} sets={owned} onChange={setOwned} />
                    <Divider />
                    <Stack direction={{ xs: "column", sm: "row" }} sx={{ gap: 2, alignItems: { sm: "center" } }}>
                        <Box sx={{ flex: 1 }} role="status">
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {!owned.length ? "No sets selected. The randomizer defaults to Towers of Ruin."
                                    : !base ? "You’ll need a base set to randomize with these expansions."
                                    : `${owned.length} ${owned.length === 1 ? "set" : "sets"} in your collection`}
                            </Typography>
                            {!temporary && (
                                <Typography variant="caption" color="text.secondary">
                                    <SvgIcon sx={{ verticalAlign: "middle", fontSize: 16, mr: 0.5 }}>
                                        <path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="2" fill="none" />
                                    </SvgIcon>
                                    Collection and game settings save automatically in this browser.
                                </Typography>
                            )}
                        </Box>
                        <Button component={Link} href="/" variant="contained">Open randomizer</Button>
                    </Stack>
                </Stack>
            </SetupPanel>
        </>
    );
}
