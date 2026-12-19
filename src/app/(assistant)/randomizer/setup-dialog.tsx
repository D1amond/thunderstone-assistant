import {
    Accordion, AccordionDetails, AccordionSummary, Box, Button, Dialog, DialogActions, DialogContent,
    DialogTitle, Stack, SvgIcon, Typography,
} from "@mui/material";
import { cardFont } from "../fonts";
import { catalogName, releases, type Pool, type Settings, type Setup } from "./setup";

function CardList({ title, names, pool, color, showSet }: {
    title: string;
    names: string[];
    pool: Pool;
    color: string;
    showSet: boolean;
}) {
    return (
        <Box>
            <Typography component="h3" sx={{
                bgcolor: color, color: "background.paper", px: 1.5, py: 0.5, borderRadius: 1,
                fontFamily: cardFont.style.fontFamily, fontWeight: 600, fontSize: 20,
            }}>
                {title}
            </Typography>
            <Stack component="ul" sx={{ listStyle: "none", "& li + li": { borderTop: "1px solid #e8ddcc" } }}>
                {names.map(name => {
                    const card = pool.find(entry => entry.name === catalogName(name));
                    const detail = card?.level ? `Lv. ${card.level}` : card?.type === "Village" ? card.slot : "";
                    return (
                        <Stack component="li" direction="row" key={name}
                            sx={{ justifyContent: "space-between", alignItems: "baseline", gap: 1, px: 0.75, py: 0.875 }}>
                            <Typography variant="body2">{name}</Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                                {[detail, showSet && card?.set].filter(Boolean).join(" · ")}
                            </Typography>
                        </Stack>
                    );
                })}
            </Stack>
        </Box>
    );
}

function TableSetup({ setup, settings }: { setup: Setup; settings: Settings }) {
    const { players, method, difficulty, soloAdvice } = settings;
    const hard = players === 1 && difficulty !== "Solo Play";
    const ranks = setup.board === "Wilderness" ? 4 : 3;
    const siege = method === "Siege";
    const epic = method === "Epic Thunderstone";
    const files = players === 3 ? 4 : 5;
    const groups = setup.monsters.map(catalogName);
    return (
        <Accordion variant="outlined" disableGutters defaultExpanded={epic} sx={{ "&::before": { display: "none" } }}>
            <AccordionSummary expandIcon={<SvgIcon><path d="M7 9l5 5 5-5 1.5 1.5L12 17l-6.5-6.5Z" /></SvgIcon>}>
                <Typography sx={{ fontWeight: 500 }}>Table setup</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Stack component="ul" spacing={1} sx={{ pl: 2, typography: "body2" }}>
                    <li>Each player shuffles 6 Regular, 2 Longspear, 2 Torch and 2 Thunderstone Shards, then draws 6.</li>
                    <li>Stock {players * 3} copies each of Regular, Longspear and Torch in the village. Set out XP and shuffle the curse and familiar decks separately.</li>
                    {epic ? (
                        <>
                            <li>Shuffle all level 1 heroes into four equal stacks. Shuffle each village type separately into three equal weapon stacks and two each of items, spells and villagers. The book leaves leftover cards unspecified.</li>
                            <li>From the top, stack {4 * players} level 1 monsters, 10 level 2, then 6 level 3. Shuffle 4 more level 3 monsters with the Bearer for the bottom five.</li>
                        </>
                    ) : (
                        <li>For each hero stack, place {hard ? "3 / 2 / 1" : "6 / 4 / 2"} cards in level order, level 1 on top. Use {hard ? 4 : 8} copies of each village card.</li>
                    )}
                    {groups.includes("Undead • Horde") && (
                        <li>Use the ten Undead • Horde placeholders in the monster pool. Stack the Soulstolen separately, Health 4 on top through 13 on the bottom.</li>
                    )}
                    {groups.includes("Summoner • Old World") && (
                        <li>Use ten Thrall Summoners in the monster pool. Keep the twelve different thralls in their own deck.</li>
                    )}
                    {setup.monsters.includes("Humanoid • Ogre") && <li>Look for Humanoid • Ogre under Ogre • Humanoid in Towers of Ruin.</li>}
                    {setup.treasure && <li>Shuffle all six treasure cards into the monsters. When a treasure appears, keep dealing into its rank until a monster covers it.</li>}
                    {siege ? (
                        <>
                            <li>Use the Siege poster with {files} files. Place five XP tokens on each wall.</li>
                            <li>Take 15 monsters per level from the two groups shown. Mix levels 1 and 2 above level 3. Shuffle the Guardian into the bottom five cards.</li>
                            <li>Deal one face-down monster to rank 3 of each file.</li>
                        </>
                    ) : method === "4-4-4" ? (
                        <li>Shuffle four random level 2 and four random level 3 monsters with the Bearer. Fill all {ranks} ranks with random level 1 monsters. We suggest placing the remaining shuffled monsters above the Bearer packet.</li>
                    ) : !epic && (
                        <li>
                            Shuffle the selected groups together. Shuffle the Bearer into ten cards for the bottom packet.
                            {setup.guardian && " Shuffle the Guardian into ten more cards and place them directly above that packet."}
                            {" "}Place the remaining cards on top.
                        </li>
                    )}
                    {!siege && method !== "4-4-4" && (
                        <li>{players === 1 && !hard ? "Leave the hall empty. Deal to rank " + ranks + " at the end of your first turn."
                            : `Fill all ${ranks} ranks face up. Ignore Raid and Breach during setup.`}</li>
                    )}
                    {players === 1 && <li>Do not use abilities that move monsters to the bottom of the deck.</li>}
                    {players === 1 && soloAdvice && <li>Also leave Imp and Dire Wolf out of the familiar deck.</li>}
                </Stack>
                <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
                    Thunderstone Advance: Rules of Play, pp. 7–10, 21, 28, 37–38
                    {setup.sets.includes("CoB") && " · Caverns of Bane, pp. 2–3"}
                    {soloAdvice && " · Caverns of Bane, p. 5"}
                    {setup.sets.includes("RoC") && " · Root of Corruption, pp. 2–5, 9"}
                </Typography>
            </AccordionDetails>
        </Accordion>
    );
}

export default function SetupDialog({ setup, pool, options, close, redraw }: {
    setup: Setup;
    pool: Pool;
    options: Settings;
    close: () => void;
    redraw: () => void;
}) {
    // A printed scenario supplies its own board, cards and extras. Only carry over the player count.
    const settings = setup.source
        ? { ...options, method: "Standard" as const, difficulty: "Solo Play" as const, soloAdvice: false }
        : options;
    const players = settings.players === 1 ? settings.difficulty : `${settings.players} players`;
    const cards = pool.filter(card => setup.sets.includes(card.set));
    const showSet = setup.sets.length > 1;
    const epic = settings.method === "Epic Thunderstone";

    return (
        <Dialog open onClose={close} fullWidth maxWidth={epic ? "sm" : "md"} aria-labelledby="setup-title"
            slotProps={{ paper: { sx: { borderRadius: 2.5, m: { xs: 1, sm: 4 }, width: "100%" } } }}>
            <DialogTitle id="setup-title" sx={{ fontFamily: cardFont.style.fontFamily, fontSize: 30, fontWeight: 600, pb: 0 }}>
                {setup.name}
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="body2">
                            {players} · {settings.method === "Siege" ? "Siege poster" : setup.board}
                            {setup.sets.map(set => ` · ${releases[set]}${showSet ? " (" + set + ")" : ""}`)}
                        </Typography>
                        {setup.source && <Typography variant="caption" color="text.secondary">{setup.source}</Typography>}
                    </Box>
                    <Stack direction="row" sx={{ flexWrap: "wrap", gap: 2.5 }} aria-live="polite">
                        {[
                            ["Thunderstone Bearer", setup.bearer], ["Guardian", setup.guardian], ["Treasure", setup.treasure],
                        ].map(([label, name]) => name && (
                            <Box key={label}>
                                <Typography variant="caption" color="text.secondary">{label}</Typography>
                                <Typography sx={{ fontWeight: 500 }}>{name}</Typography>
                            </Box>
                        ))}
                    </Stack>
                    {!epic && (
                        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "0.85fr 1.1fr 1.2fr" } }}>
                            <CardList title="Heroes" names={setup.heroes} color="cardFrames.hero" pool={cards} showSet={showSet} />
                            <CardList title="Monsters" names={setup.monsters} color="cardFrames.monster" pool={cards} showSet={showSet} />
                            <CardList title="Village" names={setup.village} color="cardFrames.village" pool={cards} showSet={showSet} />
                        </Box>
                    )}
                    <TableSetup setup={setup} settings={settings} />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={close}>Close</Button>
                {!setup.source && <Button variant="contained" onClick={redraw}>{epic ? "Redraw Bearer" : "Randomize again"}</Button>}
            </DialogActions>
        </Dialog>
    );
}
