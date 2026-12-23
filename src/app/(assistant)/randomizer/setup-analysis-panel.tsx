import { Accordion, AccordionDetails, AccordionSummary, Chip, Stack, SvgIcon, Typography } from "@mui/material";
import type { SetupSheet } from "./setup";
import { analyzeSetup } from "./setup-analysis";

export default function SetupAnalysisPanel({ sheet }: { sheet: SetupSheet }) {
    const { rating, light, magic, warnings, factors } = analyzeSetup(sheet);
    const challenge = sheet.setup.challenge;
    return (
        <Accordion variant="outlined" disableGutters sx={{ "&::before": { display: "none" } }}>
            <AccordionSummary aria-live="polite" aria-atomic="true"
                expandIcon={<SvgIcon><path d="M7 9l5 5 5-5 1.5 1.5L12 17l-6.5-6.5Z" /></SvgIcon>}
                sx={{ px: { xs: 1, sm: 1.5 }, "& .MuiAccordionSummary-content": { my: 1, mr: 1 } }}>
                <Stack component="span" spacing={0.5} sx={{ width: "100%" }}>
                    <Stack component="span" direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                        <Typography component="span" sx={{ fontWeight: 600, fontSize: { xs: 14, sm: 16 } }}>
                            {challenge ? "Challenge" : "Estimated"} difficulty
                        </Typography>
                        <Chip size="small" component="span" label={rating} sx={{
                            bgcolor: rating === "Expert" || rating === "Hard" ? "primary.dark" : "secondary.dark",
                            color: "background.paper", fontWeight: 600,
                        }} />
                        {light && magic && (
                            <Typography component="span" color="text.secondary"
                                sx={{ ml: { sm: "auto" }, fontSize: { xs: 12, sm: 14 } }}>
                                Stacks · {light.length} Light · {magic.length} Magic Attack
                            </Typography>
                        )}
                    </Stack>
                    {warnings.map(message => (
                        <Stack key={message} component="span" direction="row" sx={{ gap: 0.75, typography: "body2", color: "warning.dark" }}>
                            <SvgIcon fontSize="small">
                                <path fillRule="evenodd" d="M12 2 1 21h22L12 2Zm-1 6h2v6h-2zm0 8h2v2h-2z" />
                            </SvgIcon>
                            <span>{message}</span>
                        </Stack>
                    ))}
                </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ px: { xs: 1, sm: 1.5 }, pt: 0.25 }}>
                {light && magic ? (
                    <Stack spacing={0.5}>
                        <Typography variant="body2"><strong>Light</strong> · {light.join(", ") || "None beyond Torches"}</Typography>
                        <Typography variant="body2"><strong>Magic Attack</strong> · {magic.join(", ") || "No general source"}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Counts cover level 1 heroes and village stacks, excluding bonuses against specific enemies.
                            {" "}Some abilities need other cards or XP.
                            {challenge ? " This chapter has a preset rating."
                                : " The estimate favors at least three Light sources beyond Torches."}
                        </Typography>
                        {!challenge && !!factors.length && (
                            <Typography variant="body2" color="text.secondary">
                                <strong>Other factors</strong> · {factors.join(" · ")}
                            </Typography>
                        )}
                    </Stack>
                ) : (
                    <Typography variant="body2">
                        Epic Thunderstone uses mixed stacks. Your shuffle determines which heroes, village cards and monsters appear.
                    </Typography>
                )}
            </AccordionDetails>
        </Accordion>
    );
}
