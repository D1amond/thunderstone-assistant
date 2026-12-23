import { Box, ButtonBase, Stack, SvgIcon, Typography } from "@mui/material";
import { cardFont } from "../fonts";
import { boardLayout, type BoardSlot, type SlotType } from "./board-layout";
import { BoardIcon } from "./controls";
import { Checklist, type ChecklistProps } from "./prepare-table";
import { PreparationInfo } from "./special-preparation";
import type { SetupSheet } from "./setup";
import type { TableCard, TableCards } from "./table-cards";
import styles from "./table-board.module.css";

const symbols = {
    Hero: "M12 2 21 6v5q0 7-9 11Q3 18 3 11V6Z M12 3v17",
    Weapon: "M6 16 19 3l2 0v3L8 19M3 14l7 7m-4-3-3 3",
    Item: "M8 3h8m-6 0v6a7 7 0 1 0 4 0V3M6 14q3-2 6 0t6 0",
    Spell: "m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM4 3v4M2 5h4",
    Villager: "M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7",
    Deck: "m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5",
    Check: "m4 12 5 5L20 6",
};

function SymbolIcon({ type }: { type: keyof typeof symbols }) {
    return (
        <SvgIcon fontSize="inherit">
            <path d={symbols[type]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </SvgIcon>
    );
}

function StackTile({ card, type, label, retrieved, toggle, showSet, progress }: ChecklistProps & {
    card: TableCard;
    type: SlotType | "Deck";
    label?: string;
}) {
    const checked = retrieved.includes(card.name);
    const tile = (
        <ButtonBase className={styles.tile} data-type={type} aria-pressed={checked}
            title={`${checked ? "Uncheck" : "Check off"} ${card.name}`} onClick={() => toggle(card.name)}>
            <span className={styles.ribbon}>
                <SymbolIcon type={checked ? "Check" : type} />
                {type}
                <span>{[showSet && card.set, card.copies && `×${card.copies}`].filter(Boolean).join(" ")}</span>
            </span>
            <span className={styles.name}>{label ?? card.name}</span>
        </ButtonBase>
    );
    if (!card.preparation) return tile;
    return (
        <div className={styles.preparation}>
            {tile}
            <PreparationInfo name={card.name} steps={card.preparation} {...progress} />
        </div>
    );
}

function VillageSlot({ slot, ...props }: ChecklistProps & { slot: BoardSlot }) {
    if (slot.card) return <StackTile card={slot.card} type={slot.type} label={slot.label} {...props} />;
    return (
        <span className={styles.vacant} aria-label={`Empty ${slot.type} slot`}>
            <SymbolIcon type={slot.type} />{slot.type}
        </span>
    );
}

function Hall({ sheet, opening, curses, ...props }: ChecklistProps & {
    sheet: SetupSheet;
    opening: string;
    curses?: TableCard;
}) {
    const { setup, files, ranks, emptyHall } = sheet;
    return (
        <Box component="section" className={styles.hall} data-side={setup.board}>
            <Box className={styles.hallTitle}>
                <Typography component="h3" sx={{ display: "flex", gap: 1, alignItems: "center", font: "inherit" }}>
                    <BoardIcon board={setup.board} />
                    {files ? "Siege poster" : `${setup.board} hall`}
                </Typography>
                <Typography variant="body2">{opening}</Typography>
            </Box>
            {files ? (
                <Box className={styles.siege} sx={{ gridTemplateColumns: `auto repeat(${files}, minmax(0, 1fr))` }}>
                    <span />
                    {Array.from({ length: files }, (_, i) => <strong key={i}>File {i + 1}</strong>)}
                    {["Rank 3", "Rank 2", "Rank 1", "Wall"].map((label, row) => (
                        <Box key={label} sx={{ display: "contents" }}>
                            <strong>{label}</strong>
                            {Array.from({ length: files }, (_, i) => (
                                <span key={i}>{row === 0 ? "Face down" : row === 3 ? "5 XP" : "Empty"}</span>
                            ))}
                        </Box>
                    ))}
                </Box>
            ) : (
                <Box className={styles.ranks} sx={{ gridTemplateColumns: `repeat(${ranks}, minmax(0, 1fr))` }}>
                    {Array.from({ length: ranks }, (_, i) => (
                        <div key={i} className={styles.rank} data-empty={emptyHall}>
                            <strong>Rank {i + 1}</strong>
                            <span>{emptyHall ? "Empty" : "Monster"}</span>
                        </div>
                    ))}
                </Box>
            )}
            <div className={styles.decks}>
                <div className={styles.dungeon}><SymbolIcon type="Deck" />Dungeon deck</div>
                {curses && <StackTile type="Deck" card={curses} {...props} />}
            </div>
        </Box>
    );
}

function VillageMark() {
    return (
        <div className={styles.villageMark}>
            <svg viewBox="0 0 120 42" aria-hidden="true">
                <path fill="currentColor" d="M0 40q12-6 25-5V23h-3l9-11 9 11h-3v7h6V17h-3l9-14 9 14h-3v7h9v-9h-2l7-10 7 10h-2v14h6v-8h-2l9-10 9 10h-3v13q17 1 27 6ZM49 4V0h10l-4 2 4 2Z" />
                <path fill="#eed3a1" d="M30 26h3v5h-3zm18-7h3v5h-3zm20-1h3v5h-3zm17 6h3v5h-3zM53 39v-6a6 6 0 0 1 12 0v6Z" />
            </svg>
            Village
        </div>
    );
}

export default function TableBoard({ sheet, cards, ...props }: ChecklistProps & { sheet: SetupSheet; cards: TableCards }) {
    const board = boardLayout(sheet, cards);
    return (
        <Box className={styles.layout} sx={{ "--board-font": cardFont.style.fontFamily }}>
            <Box className={styles.board}>
                <Hall sheet={sheet} opening={board.opening} curses={board.curses} {...props} />
                <section aria-label="Village" className={styles.village} data-compact={board.compact}>
                    {board.rows.map((row, i) => (
                        <Box className={styles.row} key={i} sx={{ "--slots": row.length }}>
                            {row.map((slot, j) => <VillageSlot key={j} slot={slot} {...props} />)}
                        </Box>
                    ))}
                    <div className={styles.xp}>
                        <span>XP</span>{sheet.base === "N" ? "Token bag" : "Tokens"}
                    </div>
                    {board.familiars && (
                        <div className={styles.familiars}><StackTile type="Deck" card={board.familiars} {...props} /></div>
                    )}
                    <VillageMark />
                </section>
            </Box>
            <Stack spacing={2} sx={{ minWidth: 0 }}>
                <Checklist title="Dungeon deck" color="cardFrames.monster" items={board.dungeon} {...props} />
                {!!board.overflow.length && (
                    <Checklist title="Extra village stacks" color="cardFrames.village" items={board.overflow} {...props} />
                )}
                <Checklist title="Beside the board" color="cardFrames.special" items={board.beside} {...props} />
                <Typography variant="body2" color="text.secondary">
                    Select a stack to check it off. Village counts exclude starting decks.
                    {sheet.method === "Epic Thunderstone" && " Mixed stacks of the same type share one check."}
                </Typography>
            </Stack>
        </Box>
    );
}
