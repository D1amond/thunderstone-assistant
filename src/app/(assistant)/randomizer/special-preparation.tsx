import { useState } from "react";
import {
    Accordion, AccordionDetails, AccordionSummary, Box, Button, Checkbox, IconButton, Popover, Stack, SvgIcon, Typography,
} from "@mui/material";
import type { PreparationStep } from "./preparation-rules";

export type PreparationProgress = {
    prepared: string[];
    togglePrepared: (id: string) => void;
};

type PreparationProps = PreparationProgress & { steps: PreparationStep[] };

function Instructions({ steps, prepared, togglePrepared }: PreparationProps) {
    return (
        <Stack sx={{ "& > label + label": { borderTop: "1px solid #ead7ad" } }}>
            {steps.map(({ id, card, instructions, source, required }) => {
                const checked = prepared.includes(id);
                return (
                    <Stack component="label" direction="row" key={id}
                        sx={{ cursor: "pointer", alignItems: "flex-start", gap: 0.5, py: 1 }}>
                        <Checkbox size="small" color="success" checked={checked} onChange={() => togglePrepared(id)}
                            sx={{ p: 0.75, mt: -0.75, "&.Mui-focusVisible": { outline: "2px solid" } }} />
                        <Box component="span">
                            <Typography component="span" variant="body2" sx={{ fontWeight: 600, color: checked ? "success.dark" : "text.primary" }}>
                                {card}
                            </Typography>
                            <Typography component="span" variant="caption" sx={{ ml: 1, color: "warning.dark" }}>
                                {required ? "Required" : "Optional"}
                            </Typography>
                            <Typography component="span" variant="body2" sx={{ display: "block" }}>{instructions}</Typography>
                            <Typography component="span" variant="caption" color="text.secondary">{source}</Typography>
                        </Box>
                    </Stack>
                );
            })}
        </Stack>
    );
}

export function SpecialPreparation(props: PreparationProps) {
    const { steps, prepared } = props;
    if (!steps.length) return null;
    const cards = new Set(steps.map(step => step.card)).size;
    const required = steps.filter(step => step.required);
    const counted = required.length ? required : steps;
    const done = counted.filter(step => prepared.includes(step.id)).length;
    return (
        <Accordion variant="outlined" disableGutters sx={{
            bgcolor: "#fff7e3", borderColor: "warning.light", "&::before": { display: "none" },
        }}>
            <AccordionSummary expandIcon={<SvgIcon><path d="M7 9l5 5 5-5 1.5 1.5L12 17l-6.5-6.5Z" /></SvgIcon>}
                sx={{ px: 1.5, "& .MuiAccordionSummary-content": { alignItems: "center", gap: 1, flexWrap: "wrap", my: 1 } }}>
                <SvgIcon fontSize="small" sx={{ color: "#a56100" }}>
                    <path fillRule="evenodd" d="M12 2 1 21h22L12 2Zm-1 6h2v6h-2zm0 8h2v2h-2z" />
                </SvgIcon>
                <Typography component="span" sx={{ fontWeight: 600 }}>
                    Special preparation · {cards} {cards === 1 ? "card" : "cards"}
                </Typography>
                <Typography component="span" variant="body2" role="status"
                    sx={{ ml: "auto", mr: 0.5, color: done === counted.length ? "success.dark" : "text.secondary" }}>
                    {done} / {counted.length} {required.length ? "required" : "optional"} done
                </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, pb: 0.5, px: 1.5 }}>
                <Instructions {...props} />
            </AccordionDetails>
        </Accordion>
    );
}

// Keep this button outside the retrieval label or board button.
export function PreparationInfo({ name, ...props }: PreparationProps & { name: string }) {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const label = `Special preparation for ${name}`;
    return (
        <>
            <IconButton aria-label={label} aria-haspopup="dialog" aria-expanded={!!anchor}
                title={label} onClick={event => setAnchor(event.currentTarget)}
                sx={{ color: "#a56100", p: 0.75, "&.Mui-focusVisible": { outline: "2px solid" } }}>
                <SvgIcon fontSize="small">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 11v6m0-10v.2" stroke="white" strokeWidth="2.3" strokeLinecap="round" />
                </SvgIcon>
            </IconButton>
            <Popover open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)}
                anchorOrigin={{ horizontal: "center", vertical: "bottom" }}
                transformOrigin={{ horizontal: "center", vertical: "top" }}
                slotProps={{ paper: { role: "dialog", "aria-label": label, sx: { width: 380, p: 1.5, bgcolor: "#fff7e3" } } }}>
                <Instructions {...props} />
                <Button size="small" onClick={() => setAnchor(null)} sx={{ display: "block", ml: "auto" }}>Close</Button>
            </Popover>
        </>
    );
}
