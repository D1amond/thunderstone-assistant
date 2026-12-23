import { useState } from "react";
import {
    Accordion, AccordionDetails, AccordionSummary, Box, Button, Dialog, DialogActions, DialogContent,
    DialogTitle, IconButton, ListItemButton, Stack, SvgIcon, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from "@mui/material";
import { cardFont } from "../fonts";
import { CardHeading } from "./controls";
import PrepareTable, { RetrievalProgress } from "./prepare-table";
import TableBoard from "./table-board";
import { tableCards } from "./table-cards";
import {
    prepareReroll, setupSheet, type CardLocks, type Pool, type Releases, type RerollGroup, type Settings, type Setup, type SetupSheet,
} from "./setup";

function RerollButton({ name, reroll, locked }: { name: string; reroll?: () => void; locked?: boolean }) {
    const hint = locked ? "Unlock this card to reroll it" : reroll ? `Reroll ${name}` : "No eligible replacement";
    return (
        <Tooltip title={hint} describeChild>
            <Box component="span" sx={{ display: "inline-flex" }}>
                <IconButton aria-label={`Reroll ${name}`} disabled={locked || !reroll} onClick={reroll}
                    color="secondary" sx={{ p: 1, "&.Mui-focusVisible": { outline: "2px solid" } }}>
                    <SvgIcon fontSize="small">
                        <path d="M20 12a8 8 0 1 1-2.34-5.66L20 9M20 4v5h-5"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </SvgIcon>
                </IconButton>
            </Box>
        </Tooltip>
    );
}

function LockIcon({ locked }: { locked: boolean }) {
    return (
        <SvgIcon sx={{ fontSize: 18, color: locked ? "primary.main" : "text.secondary" }}>
            <path d={locked ? "M8 10V7a4 4 0 0 1 8 0v3" : "M8 10V7a4 4 0 0 1 8 0"}
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="5" y="10" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="2"
                fill={locked ? "currentColor" : "none"} />
            <path d="M12 14v3" stroke={locked ? "white" : "currentColor"} strokeWidth="2" strokeLinecap="round" />
        </SvgIcon>
    );
}

function CardList({ title, rows, color, showSet, locked, toggle, reroll }: {
    title: "Heroes" | "Monsters" | "Village";
    rows: SetupSheet[keyof CardLocks];
    color: string;
    showSet: boolean;
    locked?: readonly (string | undefined)[];
    toggle?: (index: number) => void;
    reroll: (index: number) => (() => void) | undefined;
}) {
    return (
        <Box>
            <CardHeading title={title} color={color} />
            <Stack component="ul" sx={{ listStyle: "none", "& li + li": { borderTop: "1px solid #e8ddcc" } }}>
                {rows.map(({ name, set, detail, index }) => {
                    const pinned = !!locked?.[index];
                    const label = (
                        <>
                            <Typography component="span" variant="body2" aria-live="polite"
                                sx={{ flex: 1, overflowWrap: "anywhere", fontWeight: pinned ? 600 : 400 }}>{name}</Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                                {[detail, showSet && set].filter(Boolean).join(" · ")}
                            </Typography>
                        </>
                    );
                    return toggle ? (
                        <Stack component="li" direction="row" key={index} sx={{ alignItems: "center" }}>
                            <ListItemButton component="button" type="button" selected={pinned}
                                aria-label={`Lock ${name}`} aria-pressed={pinned} onClick={() => toggle(index)}
                                sx={{
                                    minWidth: 0, minHeight: 42, gap: 0.75, px: 0.75, py: 0.75, borderRadius: 1,
                                    "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
                                }}>
                                <LockIcon locked={pinned} />
                                {label}
                            </ListItemButton>
                            <RerollButton name={name} locked={pinned} reroll={pinned ? undefined : reroll(index)} />
                        </Stack>
                    ) : (
                        <Stack component="li" direction="row" key={name}
                            sx={{ alignItems: "baseline", gap: 1, px: 0.75, py: 0.875 }}>
                            {label}
                        </Stack>
                    );
                })}
            </Stack>
        </Box>
    );
}

function TableSetup({ sheet }: { sheet: SetupSheet }) {
    const { setup, players, method, difficulty, soloAdvice, reducedStacks, base, stock } = sheet;
    const { ranks, files, starterOpening, emptyHall } = sheet;
    const siege = method === "Siege";
    const epic = method === "Epic Thunderstone";
    const groups = sheet.monsters.map(card => card.family);
    const crystals = setup.village.includes("Unstable Crystals");
    const upgrades = setup.sets.includes("ItA") ? sheet.heroes.filter(card =>
        card.set === "ItA" || card.set === "WC"
    ).map(card => card.name) : [];
    return (
        <Accordion variant="outlined" disableGutters defaultExpanded={epic} sx={{ "&::before": { display: "none" } }}>
            <AccordionSummary expandIcon={<SvgIcon><path d="M7 9l5 5 5-5 1.5 1.5L12 17l-6.5-6.5Z" /></SvgIcon>}>
                <Typography sx={{ fontWeight: 500 }}>Table setup</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Stack component="ul" spacing={1} sx={{ pl: 2, typography: "body2" }}>
                    <li>Each player shuffles 6 Regular, 2 Longspear, 2 Torch and 2 Thunderstone Shards, then draws 6.</li>
                    {base === "ToR" ? (
                        <li>Stock {stock.regular} copies each of Regular, Longspear and Torch in the village. Set out XP and shuffle the curse and familiar decks separately.</li>
                    ) : (
                        <>
                            {base !== "SS" && <li>Stock {stock.regular} Regular, {stock.longspear} Longspear and {stock.torch} Torch in the village.</li>}
                            {base === "N" ? (
                                <li>Put the XP tokens in the bag.</li>
                            ) : (
                                <li>Set out the Disease stack and XP markers.</li>
                            )}
                        </>
                    )}
                    {setup.sets.includes("N") && <li>Set out Iron Wind if a monster randomizer calls for it.</li>}
                    {setup.setting && <li>Set out {setup.setting} with a d20 and check when to roll.</li>}
                    {epic ? (
                        <>
                            <li>
                                Shuffle all level 1 heroes into four stacks.
                                {base === "ToR" && setup.sets.length === 1
                                    ? " Optional house rule for the 66 heroes in Towers of Ruin alone — deal 17 / 17 / 16 / 16."
                                    : " Divide them equally. The book gives no rule for leftovers."}
                            </li>
                            <li>Shuffle each village type separately into three equal weapon stacks and two each of items, spells and villagers.</li>
                            <li>From the top, stack {4 * players} level 1 monsters, 10 level 2, then 6 level 3. Shuffle 4 more level 3 monsters with the Bearer for the bottom five.</li>
                        </>
                    ) : (
                        <li>
                            Stack each hero family in level order, level 1 on top.
                            {reducedStacks ? " Use 3 / 2 / 1 cards per stack." : " Use 6 / 4 / 2 cards for levels 1–3."}
                            {!reducedStacks && setup.heroes.includes("Isri") && " For Isri, the catalog lists 6 / 6 / 2 instead."}
                            {" "}Use {reducedStacks ? 4 : 8} copies of each village card{crystals && !reducedStacks ? " except Unstable Crystals (16)" : ""}.
                            {base === "SS" && !siege && " Arrange the village stacks in two rows of four."}
                        </li>
                    )}
                    {!!upgrades.length && (
                        <li>If using level 4, pull the matching Into the Abyss cards for {upgrades.join(", ")}.</li>
                    )}
                    {groups.includes("Undead • Horde") && (
                        <li>Use the ten Undead • Horde placeholders in the monster pool. Stack the Soulstolen separately, Health 4 on top through 13 on the bottom.</li>
                    )}
                    {groups.includes("Abyssal • Horde") && (
                        <li>Use the ten Doomspawn placeholders in the monster pool. We suggest stacking Doomspawn separately, Health 4 on top through 13 on the bottom.</li>
                    )}
                    {groups.includes("Summoner • Old World") && (
                        <li>Use ten Thrall Summoners in the monster pool. Keep the twelve different thralls in their own deck.</li>
                    )}
                    {setup.monsters.includes("Humanoid • Ogre") && <li>Look for Humanoid • Ogre under Ogre • Humanoid in Towers of Ruin.</li>}
                    {setup.treasure && (
                        <li>
                            Shuffle all six treasure cards into the monsters.{" "}
                            {base === "N" ? "During the opening deal, return any treasure to the bottom of the deck and draw again."
                                : "When a treasure appears, keep dealing into its rank until a monster covers it."}
                        </li>
                    )}
                    {siege ? (
                        <>
                            <li>Use the Siege poster with {files} files. Place five XP tokens on each wall.</li>
                            <li>Take 15 monsters per level from the two groups shown. Mix levels 1 and 2 above level 3. Shuffle the Guardian into the bottom five cards.</li>
                            <li>Deal one face-down monster to rank 3 of each file.</li>
                        </>
                    ) : method === "4-4-4" ? (
                        <li>Shuffle four random level 2 and four random level 3 monsters with the Bearer. Fill all {ranks} ranks with random level 1 monsters. We suggest shuffling the remaining monsters and placing them on top of the nine-card Bearer packet.</li>
                    ) : !epic && (
                        <li>
                            {starterOpening ? "Deal three random Bestial • Humanoid monsters face up. Shuffle the remaining 27 monsters together."
                                : "Shuffle the selected groups together."}
                            {" "}Shuffle the Bearer into ten cards for the bottom packet.
                            {setup.guardian && " Shuffle the Guardian into ten more cards and place them directly above that packet."}
                            {" "}Place the remaining cards on top.
                        </li>
                    )}
                    {!starterOpening && !siege && method !== "4-4-4" && (
                        <li>{emptyHall ? "Leave the hall empty. Deal to rank " + ranks + " at the end of your first turn."
                            : `Fill all ${ranks} ranks face up. Ignore Raid and Breach during setup.`}</li>
                    )}
                    {players === 1 && (base === "N" ? (
                        <li>After a victory, {difficulty === "Hard" ? "refill the hall at turn end" : "skip the turn-end monster draw"}.
                            {" "}After a loss, put the undefeated monster in the monster score pile.
                            {" "}Consider leaving out cards that reorder the hall or move monsters to the bottom of the deck.</li>
                    ) : (
                        <li>
                            Do not use abilities that move monsters to the bottom of the deck.
                            {base === "ToR" && setup.heroes.includes("Deepstrider") && " We recommend leaving Deepstrider’s rearrangement ability unused, even for top-only moves."}
                        </li>
                    ))}
                    {players === 1 && base === "ToR" && (
                        <li>Leave undefeated monsters in the hall. When drawing into rank {ranks} at turn end, we suggest pushing only as far as the first gap.</li>
                    )}
                    {players === 1 && soloAdvice && base === "ToR" && <li>Also leave Imp and Dire Wolf out of the familiar deck.</li>}
                </Stack>
                <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
                    {base === "ToR" ? "Thunderstone Advance: Rules of Play, pp. 7–10, 21, 28, 37–38"
                        : "Setup adapted from the selected sets and Thunderstone Advance: Rules of Play, pp. 7–10, 21, 28, 37–38"}
                    {setup.sets.includes("CoB") && " · Caverns of Bane, pp. 2–3"}
                    {soloAdvice && base === "ToR" && " · Caverns of Bane, p. 5"}
                    {setup.sets.includes("RoC") && " · Root of Corruption, pp. 2–5, 9"}
                </Typography>
            </AccordionDetails>
        </Accordion>
    );
}

export default function SetupDialog({ setup, pool, releases, options, close, redraw, replace }: {
    setup: Setup;
    pool: Pool;
    releases: Releases;
    options: Settings;
    close: () => void;
    redraw: (locks: CardLocks) => void;
    replace: (setup: Setup) => void;
}) {
    const [locks, setLocks] = useState<CardLocks>({});
    const [view, setView] = useState<"setup" | "checklist" | "board">("setup");
    const preparing = view !== "setup";
    const [retrieved, setRetrieved] = useState<string[]>([]);
    const lockCount = Object.values(locks).flat().filter(Boolean).length;
    const sheet = setupSheet(pool, setup, options);
    const { method, difficulty, players, extras } = sheet;
    const checklist = tableCards(sheet);

    function toggleRetrieved(name: string) {
        setRetrieved(current => current.includes(name)
            ? current.filter(item => item !== name)
            : [...current, name]);
    }

    function reroll(group: RerollGroup, index = 0) {
        const draw = prepareReroll(pool, options, setup, group, index);
        return draw && (() => {
            const next = draw();
            // A replaced monster can also remove a side deck from the checklist.
            const { names } = tableCards(setupSheet(pool, next, options));
            setRetrieved(current => current.filter(name => names.has(name)));
            replace(next);
        });
    }

    function listProps(group: keyof CardLocks) {
        const names = setup[group];
        function toggle(index: number) {
            setLocks(current => {
                const slots = [...(current[group] ?? [])];
                slots[index] = slots[index] ? undefined : names[index];
                return { ...current, [group]: slots };
            });
        }
        return {
            rows: sheet[group], locked: locks[group], toggle: setup.source ? undefined : toggle, showSet,
            reroll: (index: number) => reroll(group, index),
        };
    }

    const playerLabel = players === 1
        ? difficulty === "Solo Play" ? "Solo Play" : `Solo · ${difficulty}`
        : `${players} players`;
    const showSet = setup.sets.length > 1;
    const checklistProps = { cards: checklist, showSet, retrieved, toggle: toggleRetrieved };
    const epic = method === "Epic Thunderstone";
    const redrawBearer = epic && !preparing ? reroll("bearer") : undefined;

    return (
        <Dialog open onClose={preparing ? () => setView("setup") : close} aria-labelledby="setup-title"
            fullWidth maxWidth={view === "board" ? "lg" : epic && !preparing ? "sm" : "md"}
            slotProps={{ paper: { sx: {
                borderRadius: 2.5, m: { xs: 1, sm: 4 }, width: "100%",
                maxHeight: { xs: "calc(100% - 16px)", sm: "calc(100% - 64px)" },
            } } }}>
            <Stack direction="row" sx={{
                alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 0.5,
                pt: 2, px: { xs: 2, sm: 3 },
            }}>
                <DialogTitle id="setup-title" sx={{
                    fontFamily: cardFont.style.fontFamily, fontSize: { xs: preparing ? 23 : 30, sm: 30 }, fontWeight: 600, p: 0,
                }}>
                    {preparing ? "Prepare Table" : setup.name}
                </DialogTitle>
                {preparing && (
                    <ToggleButtonGroup exclusive size="small" aria-label="Preparation view" value={view}
                        onChange={(_, next) => { if (next) setView(next); }}>
                        <ToggleButton value="checklist">Checklist</ToggleButton>
                        <ToggleButton value="board">Board</ToggleButton>
                    </ToggleButtonGroup>
                )}
            </Stack>
            {preparing && (
                <RetrievalProgress count={retrieved.length} total={checklist.names.size} clear={() => setRetrieved([])} />
            )}
            <DialogContent key={view} sx={{ px: { xs: 2, sm: 3 }, pt: 0 }}>
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="body2">
                            {preparing && <strong>{setup.name} · </strong>}
                            {playerLabel} · {method === "Siege" ? "Siege poster" : setup.board}
                            {setup.sets.map(set => ` · ${releases[set]}${showSet ? " (" + set + ")" : ""}`)}
                        </Typography>
                        {setup.source && <Typography variant="caption" color="text.secondary">{setup.source}</Typography>}
                        {setup.challenge && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                <strong>{setup.challenge.difficulty}</strong> · {setup.challenge.story}
                            </Typography>
                        )}
                    </Box>
                    {view === "board" ? (
                        <TableBoard sheet={sheet} {...checklistProps} />
                    ) : preparing ? (
                        <PrepareTable {...checklistProps} />
                    ) : (
                        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 2.5 }} aria-live="polite">
                            {extras.map(({ detail, name, group, set }) => (
                                <Stack key={detail} direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">{detail}</Typography>
                                        <Typography sx={{ fontWeight: 500 }}>
                                            {[name, showSet && set].filter(Boolean).join(" · ")}
                                        </Typography>
                                    </Box>
                                    {group && <RerollButton name={name} reroll={reroll(group)} />}
                                </Stack>
                            ))}
                        </Stack>
                    )}
                    {!preparing && !epic && (
                        <Box>
                            {!setup.source && (
                                <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", minHeight: 32, mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary" aria-live="polite">
                                        {lockCount ? `${lockCount} ${lockCount === 1 ? "card" : "cards"} locked`
                                            : "Select a card to lock it, or use the arrow to reroll just that card."}
                                    </Typography>
                                    {lockCount > 0 && <Button size="small" onClick={() => setLocks({})}>Unlock all</Button>}
                                </Stack>
                            )}
                            <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "0.85fr 1.1fr 1.2fr" } }}>
                                <CardList title="Heroes" color="cardFrames.hero" {...listProps("heroes")} />
                                <CardList title="Monsters" color="cardFrames.monster" {...listProps("monsters")} />
                                <CardList title="Village" color="cardFrames.village" {...listProps("village")} />
                            </Box>
                        </Box>
                    )}
                    <TableSetup sheet={sheet} />
                </Stack>
            </DialogContent>
            <DialogActions disableSpacing sx={{
                px: { xs: 2, sm: 3 }, pb: 2, gap: 1, flexWrap: "wrap", "& button": { textTransform: "none" },
            }}>
                <Button onClick={close} sx={{ mr: "auto" }}>Close</Button>
                {!preparing && !setup.source && (
                    <Button variant="outlined" disabled={epic && !redrawBearer}
                        onClick={epic ? redrawBearer : () => { setRetrieved([]); redraw(locks); }}>
                        {epic ? "Redraw Bearer" : "Randomize again"}
                    </Button>
                )}
                <Button variant="contained" onClick={() => setView(preparing ? "setup" : "checklist")}
                    sx={{ width: { xs: preparing || setup.source ? "auto" : "100%", sm: "auto" } }}
                    startIcon={
                        <SvgIcon>
                            <path d={preparing ? "M20 12H4m7-7-7 7 7 7" : "m3 6 2 2 4-4m3 2h9M3 13l2 2 4-4m3 2h9m-9 6h9"}
                                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </SvgIcon>
                    }>
                    {preparing ? "Back to setup" : "Prepare Table"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
