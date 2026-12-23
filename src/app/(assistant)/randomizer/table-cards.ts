import type { SetupSheet } from "./setup";
import { preparationRules, type PreparationStep } from "./preparation-rules.ts";

export type TableCard = {
    name: string;
    set?: string;
    detail?: string;
    copies?: number;
    preparation?: PreparationStep[];
};

// Count one retrieval per stack or group. Basic totals include personal decks and village stock.
export function tableCards(sheet: SetupSheet) {
    const { players, method, base, stock, reducedStacks } = sheet;
    const { steps, notes } = preparationRules(sheet);
    const supplies: TableCard[] = [
        { name: "Regular", set: base, copies: 6 * players + stock.regular },
        { name: "Longspear", set: base, copies: 2 * players + stock.longspear },
        { name: "Torch", set: base, copies: 2 * players + stock.torch },
        { name: "Thunderstone Shard", set: base, copies: 2 * players },
    ];
    if (base === "ToR") {
        const expansions = sheet.setup.sets.filter(set => set === "CoB" || set === "RoC");
        supplies.push(
            { name: "Curse deck", copies: 28 + 4 * expansions.length, detail: expansions.length ? "In boxes" : undefined },
            { name: "Familiar deck", set: base, copies: 7 },
        );
    } else if (base !== "N") {
        supplies.push({ name: "Disease", set: base, copies: base === "SS" ? 10 : 30 });
    }

    // Epic uses the physical collection (Thunderstone Advance: Rules of Play, p. 37).
    const epic = method === "Epic Thunderstone";
    const heroes: TableCard[] = epic ? [{ name: "All level 1 heroes" }] : sheet.heroes.map(hero => ({
        ...hero, copies: reducedStacks ? 6 : 12,
    }));
    const village: TableCard[] = epic
        ? ["Weapons", "Items", "Spells", "Villagers"].map(name => ({ name, detail: "All" }))
        : sheet.village.map(card => ({
            ...card, copies: reducedStacks ? 4 : 8,
        }));
    const monsters: TableCard[] = epic ? [
        { name: "Level 1 monsters", copies: 4 * players },
        { name: "Level 2 monsters", copies: 10 },
        { name: "Level 3 monsters", copies: 10 },
    ] : sheet.monsters.map(card => ({ ...card, copies: 10 }));
    for (const { sideDeck } of steps) {
        if (sideDeck) monsters.push({ ...sideDeck, detail: "Side deck" });
    }
    const extras: TableCard[] = sheet.extras.map(card => ({
        ...card, copies: 1, detail: card.detail === "Thunderstone Bearer" ? "Bearer" : card.detail,
    }));
    const groups = { heroes, monsters, village, extras, supplies };
    const items = Object.values(groups).flat();
    for (const step of steps) {
        for (const item of items) {
            if (item.name !== step.card && item.name !== step.sideDeck?.name) continue;
            (item.preparation ??= []).push(step);
            if (item.name === step.card && step.copies) item.copies = step.copies;
        }
    }
    return { ...groups, names: new Set(items.map(item => item.name)), steps, notes };
}

export type TableCards = ReturnType<typeof tableCards>;

export type TableChecks = { retrieved: string[]; prepared: string[] };

// Discard removed steps immediately so a later reroll back to that card starts unchecked.
export function keepTableChecks(checks: TableChecks, cards: TableCards): TableChecks {
    return {
        retrieved: checks.retrieved.filter(name => cards.names.has(name)),
        prepared: checks.prepared.filter(id => cards.steps.some(step => step.id === id)),
    };
}
