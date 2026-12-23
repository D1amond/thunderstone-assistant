import { Box, Button, Checkbox, LinearProgress, Stack, Typography } from "@mui/material";
import { CardHeading } from "./controls";
import { PreparationInfo, type PreparationProgress } from "./special-preparation";
import type { TableCard, TableCards } from "./table-cards";

export function RetrievalProgress({ count, total, canClear, clear }: {
    count: number; total: number; canClear: boolean; clear: () => void;
}) {
    const complete = count === total;
    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 1.5 }}>
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                <Typography role="status" variant="body2" sx={{ fontWeight: 500, color: complete ? "success.dark" : "text.primary" }}>
                    {complete ? `All ${total} items retrieved` : `${count} of ${total} retrieved`}
                </Typography>
                <Button size="small" disabled={!canClear} onClick={clear} sx={{ textTransform: "none" }}>Clear checks</Button>
            </Stack>
            <LinearProgress variant="determinate" value={100 * count / total} aria-label="Card retrieval"
                color={complete ? "success" : "primary"} sx={{ height: 6, borderRadius: 1, bgcolor: "#e8ddcc" }} />
        </Box>
    );
}

export type ChecklistProps = {
    showSet: boolean;
    retrieved: string[];
    toggle: (name: string) => void;
    progress: PreparationProgress;
};

export function Checklist({ title, color, items, retrieved, toggle, showSet, progress }: ChecklistProps & {
    title: string;
    color: string;
    items: TableCard[];
}) {
    const count = items.filter(item => retrieved.includes(item.name)).length;
    return (
        <Box component="section">
            <CardHeading title={title} color={color}>
                <Typography component="span" variant="body2">{count} / {items.length}</Typography>
            </CardHeading>
            <Stack component="ul" sx={{ listStyle: "none", "& li + li": { borderTop: "1px solid #e8ddcc" } }}>
                {items.map(({ name, set, detail, copies, preparation }) => {
                    const checked = retrieved.includes(name);
                    return (
                        <Stack component="li" direction="row" key={name} sx={{ alignItems: "center" }}>
                            <Box component="label" sx={{
                                display: "flex", flex: 1, minWidth: 0, alignItems: "center", gap: 0.75, minHeight: 44, pr: 0.75,
                                cursor: "pointer", borderRadius: 1, bgcolor: checked ? "#e5ecdf" : "transparent",
                                "&:hover": { bgcolor: "action.hover" },
                                "&:has(.Mui-focusVisible)": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
                            }}>
                                <Checkbox color="success" size="small" checked={checked} onChange={() => toggle(name)} sx={{ p: 0.625 }} />
                                <Typography component="span" variant="body2" sx={{
                                    flex: 1, overflowWrap: "anywhere", textDecoration: checked ? "line-through" : "none",
                                }}>{name}</Typography>
                                <Typography component="span" variant="caption" color="text.secondary" sx={{ maxWidth: "47%", textAlign: "right" }}>
                                    {[detail, showSet && set, copies && `×${copies}`].filter(Boolean).join(" · ")}
                                </Typography>
                            </Box>
                            {preparation && <PreparationInfo name={name} steps={preparation} {...progress} />}
                        </Stack>
                    );
                })}
            </Stack>
        </Box>
    );
}

export default function PrepareTable({ cards, ...props }: ChecklistProps & { cards: TableCards }) {
    return (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" } }}>
            <Stack spacing={2}>
                <Checklist title="Heroes" color="cardFrames.hero" items={cards.heroes} {...props} />
                <Checklist title="Monsters" color="cardFrames.monster" items={cards.monsters} {...props} />
            </Stack>
            <Checklist title="Village" color="cardFrames.village" items={cards.village} {...props} />
            <Stack spacing={2}>
                <Checklist title="Special cards" color="cardFrames.special" items={cards.extras} {...props} />
                <Box>
                    <Checklist title="Supplies" color="secondary.dark" items={cards.supplies} {...props} />
                    <Typography variant="caption" color="text.secondary" sx={{ px: 0.75 }}>
                        Totals include starting decks.
                    </Typography>
                </Box>
            </Stack>
        </Box>
    );
}
