import { useState } from "react";
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Snackbar, Stack, SvgIcon,
    TextField, Tooltip, Typography,
} from "@mui/material";
import type { Settings, Setup } from "./setup";
import { setupLink } from "./setup-link";

export default function SetupSharing({ setup, options }: { setup: Setup; options: Settings }) {
    const [message, setMessage] = useState("");
    const [manual, setManual] = useState<{ label: string; value: string }>();
    const { seed } = setup;

    async function copy(label: string, value: string) {
        try {
            await navigator.clipboard.writeText(value);
            setMessage(`${label} copied`);
        } catch {
            setManual({ label, value });
        }
    }

    return (
        <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1.5, minWidth: 0 }}>
            {seed && (
                <Stack direction="row" sx={{ alignItems: "center", gap: 0.75, minWidth: 0 }}>
                    <Typography variant="body2" color="text.secondary">Seed</Typography>
                    <Typography component="code" variant="body2" aria-live="polite" sx={{
                        fontFamily: "monospace", userSelect: "all", whiteSpace: "pre-wrap", overflowWrap: "anywhere",
                        maxHeight: "3em", overflowY: "auto",
                    }}>{seed}</Typography>
                    <Tooltip title="Copy seed">
                        <IconButton aria-label="Copy seed" color="secondary" size="small" onClick={() => copy("Seed", seed)}>
                            <SvgIcon fontSize="small">
                                <path d="M8 8h12v13H8zM16 5V3H4v13h1"
                                    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                            </SvgIcon>
                        </IconButton>
                    </Tooltip>
                </Stack>
            )}
            <Button size="small" variant="outlined" color="secondary" sx={{ textTransform: "none" }}
                onClick={() => copy("Setup link", setupLink(window.location.href, setup, options))}
                startIcon={
                    <SvgIcon>
                        <path d="M10 8H7a4 4 0 0 0 0 8h3m4-8h3a4 4 0 0 1 0 8h-3M8 12h8"
                            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </SvgIcon>
                }>
                Share setup
            </Button>
            <Snackbar open={!!message} message={message} autoHideDuration={2500} onClose={() => setMessage("")} />
            {manual && (
                <Dialog open fullWidth maxWidth="sm" onClose={() => setManual(undefined)} aria-labelledby="copy-title">
                    <DialogTitle id="copy-title">Copy manually</DialogTitle>
                    <DialogContent>
                        <TextField autoFocus fullWidth label={manual.label} value={manual.value}
                            slotProps={{ input: { readOnly: true } }} onFocus={event => event.target.select()}
                            helperText="This browser couldn’t copy automatically. Copy the selected text to share it." />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setManual(undefined)}>Close</Button>
                    </DialogActions>
                </Dialog>
            )}
        </Stack>
    );
}
