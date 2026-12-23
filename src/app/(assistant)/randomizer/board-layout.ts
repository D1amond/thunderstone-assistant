import type { SetupSheet } from "./setup";
import type { TableCard, TableCards } from "./table-cards";

export type SlotType = "Hero" | "Weapon" | "Item" | "Spell" | "Villager";
export type BoardSlot = { type: SlotType; card?: TableCard; label?: string };

// The space for a basic holds only its village stock. The checklist includes personal decks too.
function basic(type: SlotType, name: string, copies: number, set?: string): BoardSlot {
    return { type, card: { name, copies, set } };
}

// A mixed Epic category is retrieved once, then divided across multiple physical stacks.
function mixed(type: SlotType, card: TableCard, count: number): BoardSlot[] {
    return Array.from({ length: count }, (_, i) => ({ type, card, label: `Mixed stack ${i + 1}` }));
}

function villageLayout(sheet: SetupSheet, cards: TableCards) {
    const { base, stock, method } = sheet;
    const compact = base === "SS" && method !== "Siege";
    const epic = method === "Epic Thunderstone";
    const heroes: BoardSlot[] = epic ? mixed("Hero", cards.heroes[0], 4)
        : cards.heroes.map(card => ({ type: "Hero", card }));
    if (stock.regular) heroes.unshift(basic("Hero", "Regular", stock.regular, base));
    const overflow: TableCard[] = [];

    if (compact) {
        const stacks = cards.village.map(card => ({ type: card.detail as SlotType, card }));
        return { compact, rows: [heroes, stacks.slice(0, 4), stacks.slice(4)], overflow };
    }

    // Thunderstone Advance: Rules of Play, pp. 6, 8–9, 37. The two bottom groups share a row.
    function slots(type: SlotType, count: number, mixedCount: number, reserved?: BoardSlot): BoardSlot[] {
        const row = reserved?.card?.copies ? [reserved] : [];
        if (epic) {
            const category = cards.village.find(card => card.name === type + "s")!;
            row.push(...mixed(type, category, mixedCount));
        } else {
            for (const card of cards.village.filter(card => card.detail === type)) {
                if (row.length < count) row.push({ type, card });
                else overflow.push(card);
            }
        }
        while (row.length < count) row.push({ type });
        return row;
    }

    const rows = [
        heroes,
        slots("Weapon", 4, 3, basic("Weapon", "Longspear", stock.longspear, base)),
        slots("Item", 3, 2, basic("Item", "Torch", stock.torch, base)),
        slots("Spell", 3, 2),
        slots("Villager", 3, 2),
    ];
    return { compact, rows, overflow };
}

export function boardLayout(sheet: SetupSheet, cards: TableCards) {
    // The physical deal determines the individual monsters in the hall.
    const opening = sheet.emptyHall ? "Leave empty"
        : sheet.files ? "Deal face down in rank 3"
        : sheet.starterOpening ? "Deal Bestial • Humanoid face up"
        : sheet.method === "4-4-4" || sheet.method === "Epic Thunderstone" ? "Deal level 1 face up"
        : "Deal face up";
    const dungeon = [
        ...cards.monsters.filter(card => card.detail !== "Side deck"),
        ...cards.extras.filter(card => card.detail !== "Setting"),
    ];
    const beside = [
        ...cards.monsters.filter(card => card.detail === "Side deck"),
        ...cards.extras.filter(card => card.detail === "Setting"),
        ...cards.supplies.filter(card => card.name === "Thunderstone Shard" ||
            (sheet.base === "SS" && ["Regular", "Longspear", "Torch"].includes(card.name)))
            .map(card => ({ ...card, detail: "Starting decks" })),
    ];
    return {
        ...villageLayout(sheet, cards), opening, dungeon, beside,
        curses: cards.supplies.find(card => card.name === "Curse deck" || card.name === "Disease"),
        familiars: cards.supplies.find(card => card.name === "Familiar deck"),
    };
}
