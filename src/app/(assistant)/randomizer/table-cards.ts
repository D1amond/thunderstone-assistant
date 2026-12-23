import type { SetupSheet } from "./setup";

export type TableCard = {
    name: string;
    set?: string;
    detail?: string;
    copies?: number;
};

const sideDecks: Record<string, string> = {
    "Undead • Horde": "Soulstolen",
    "Abyssal • Horde": "Doomspawn",
    "Summoner • Old World": "Thralls",
};

// Count one retrieval per stack or group. Basic totals include personal decks and village stock.
export function tableCards(sheet: SetupSheet) {
    const { players, method, base, stock, reducedStacks } = sheet;
    const supplies: TableCard[] = [
        { name: "Regular", set: base, copies: 6 * players + stock.regular },
        { name: "Longspear", set: base, copies: 2 * players + stock.longspear },
        { name: "Torch", set: base, copies: 2 * players + stock.torch },
        { name: "Thunderstone Shard", set: base, copies: 2 * players },
    ];
    if (base === "ToR") {
        supplies.push({ name: "Curse deck" }, { name: "Familiar deck", set: base });
    } else if (base !== "N") {
        supplies.push({ name: "Disease", set: base });
    }

    // Epic uses the physical collection (Thunderstone Advance: Rules of Play, p. 37).
    const epic = method === "Epic Thunderstone";
    const heroes: TableCard[] = epic ? [{ name: "All level 1 heroes" }] : sheet.heroes.map(hero => ({
        ...hero, copies: reducedStacks ? 6 : hero.name === "Isri" ? 14 : 12,
    }));
    const village: TableCard[] = epic
        ? ["Weapons", "Items", "Spells", "Villagers"].map(name => ({ name, detail: "All" }))
        : sheet.village.map(card => ({
            ...card, copies: reducedStacks ? 4 : card.name === "Unstable Crystals" ? 16 : 8,
        }));
    const monsters: TableCard[] = epic ? [
        { name: "Level 1 monsters", copies: 4 * players },
        { name: "Level 2 monsters", copies: 10 },
        { name: "Level 3 monsters", copies: 10 },
    ] : [...sheet.monsters];
    for (const { family, set } of sheet.monsters) {
        const name = sideDecks[family];
        if (name) monsters.push({ name, set, detail: "Side deck" });
    }
    const extras: TableCard[] = sheet.extras.map(card => ({
        ...card, detail: card.detail === "Thunderstone Bearer" ? "Bearer" : card.detail,
    }));
    const groups = { heroes, monsters, village, extras, supplies };
    const names = new Set(Object.values(groups).flat().map(item => item.name));
    return { ...groups, names };
}

export type TableCards = ReturnType<typeof tableCards>;
