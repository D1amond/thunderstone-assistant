export const releases: Record<string, string> = {
    ToR: "Towers of Ruin",
    CoB: "Caverns of Bane",
    RoC: "Root of Corruption",
};

export const methods = ["Standard", "Random Dungeon", "4-4-4", "Epic Thunderstone", "Siege"] as const;
export const difficulties = ["Solo Play", "Warrior", "Nightmare"] as const;
type Method = typeof methods[number];

export type Settings = {
    players: number;
    board: "Wilderness" | "Dungeon";
    sets: string[];
    method: Method;
    difficulty: typeof difficulties[number];
    soloAdvice: boolean;
    unrestricted: boolean;
    treasure: string;
    guardian: string;
};

export const defaults: Settings = {
    players: 2, board: "Wilderness", sets: ["ToR"], method: "Standard",
    difficulty: "Solo Play", soloAdvice: false, unrestricted: false, treasure: "", guardian: "",
};

export type Setup = {
    name: string;
    source?: string;
    sets: string[];
    board: string;
    heroes: string[];
    village: string[];
    monsters: string[];
    bearer?: string;
    guardian?: string;
    treasure?: string;
};

type Entry = { name: string; level?: number; class?: string[] | string };
type Release = { abbr: string; contents: { type: string; families?: Entry[]; cards?: Entry[] }[] };

// Only send setup information to the client. A family has one randomizer, irrespective of copies.
export function buildPool(catalog: Release[]) {
    const types = ["Heroes", "Village", "Monsters", "Thunderstone", "Treasure", "Guardian"];
    return catalog.filter(set => set.abbr in releases).flatMap(set =>
        set.contents.filter(group => types.includes(group.type)).flatMap(group =>
            (group.families ?? group.cards ?? []).map(({ name, level, class: traits }) => ({
                name, level, set: set.abbr, type: group.type, slot: Array.isArray(traits) ? traits[0] : traits,
            }))
        )
    );
}

export type Pool = ReturnType<typeof buildPool>;
type Card = Pool[number];

// Caverns of Bane p. 6 uses different labels from Thunderstone Advance: Rules of Play p. 5.
// Keep the printed names in the scenarios and use these aliases only for component lookup.
const aliases: Record<string, string> = {
    "Humanoid • Ogre": "Ogre • Humanoid",
    "Undead • Soulstolen": "Undead • Horde",
};
export function catalogName(name: string) {
    return aliases[name] ?? name;
}

export function supportsMethod(method: Method, { players, sets }: Settings) {
    if (method === "Siege") return sets.includes("RoC") && players >= 3 && players <= 5;
    if (method === "4-4-4" || method === "Epic Thunderstone") return players > 1;
    return true;
}

export function expansionOptions(pool: Pool, options: Settings) {
    const cards = pool.filter(card => options.sets.includes(card.set));
    const ordinary = options.method === "Standard" || options.method === "Random Dungeon";
    const treasures = ordinary ? cards.filter(card => card.type === "Treasure") : [];
    // Root of Corruption p. 3 allows earlier Bearers to fill the Guardian role.
    const guardians = options.sets.includes("RoC") && (ordinary || options.method === "Siege")
        ? cards.filter(card => card.type === "Guardian" || (card.type === "Thunderstone" && card.set !== "RoC"))
        : [];
    return { treasures, guardians };
}

export function updateSettings(pool: Pool, current: Settings, changes: Partial<Settings>): Settings {
    const next = { ...current, ...changes };
    if (!supportsMethod(next.method, next)) next.method = "Standard";
    if (next.method === "Siege") next.board = "Dungeon";
    if (next.method === "Siege" || next.method === "Epic Thunderstone") next.unrestricted = false;
    if (next.players > 1) {
        next.difficulty = "Solo Play";
        next.soloAdvice = false;
    }
    const { treasures, guardians } = expansionOptions(pool, next);
    if (!treasures.length) next.treasure = "";
    else if ((!expansionOptions(pool, current).treasures.length && changes.treasure === undefined) ||
        (next.treasure && next.treasure !== "Draw" && !treasures.some(card => card.name === next.treasure))) {
        next.treasure = "Draw";
    }
    if (!guardians.some(card => card.name === next.guardian)) {
        next.guardian = next.method === "Siege" ? "Archdruid" : "";
    }
    return next;
}

function shuffle(cards: Pool) {
    const deck = [...cards];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function take(deck: Pool, count: number, label: string, accept: (card: Card) => boolean = () => true) {
    const names: string[] = [];
    for (const card of shuffle(deck)) {
        if (!accept(card)) continue;
        names.push(card.name);
        if (names.length === count) return names;
    }
    throw new Error(`Not enough eligible ${label} in the selected sets.`);
}

// Thunderstone Advance: Rules of Play pp. 8–9. Basic supplies already occupy their slots.
function drawVillage(cards: Pool, unrestricted: boolean) {
    const spaces: Record<string, number> = { Item: 2, Weapon: 3, Spell: 3, Villager: 3 };
    return take(cards, 8, "village stacks", ({ slot }) => {
        if (unrestricted) return true;
        if (!slot || !spaces[slot]) return false;
        spaces[slot]--;
        return true;
    });
}

function drawOpposition(cards: Pool, options: Settings) {
    const siege = options.method === "Siege";
    const nightmare = options.players === 1 && options.difficulty === "Nightmare";
    const deck = cards.filter(card => (card.type === "Monsters" && (!nightmare || card.level === 2 || card.level === 3))
        || (card.type === "Treasure" && options.treasure === "Draw"));
    const counts = [0, 0, 0, 0];
    let treasure = options.treasure === "Draw" ? "" : options.treasure;
    const monsters = take(deck, siege ? 6 : 3, "monster groups", card => {
        // Caverns of Bane p. 3 and Root of Corruption p. 4. Treasure never takes a monster slot.
        if (card.type === "Treasure") {
            treasure ||= card.name;
            return false;
        }
        if (options.method === "Random Dungeon") return true;
        // Rules of Play p. 38 doesn't specify a Nightmare split. Keep three groups with both levels.
        const limit = siege || nightmare ? 2 : 1;
        if (!card.level || card.level > 3 || counts[card.level] >= limit) return false;
        counts[card.level]++;
        return true;
    });
    return { monsters, treasure };
}

// Optional selection advice from Caverns of Bane p. 5, distinct from the solo ability restriction.
const soloOmissions = ["Bhoidwood", "Deepstrider", "Ranger's Wilderness Map", "Tuath"];

export function randomize(pool: Pool, options: Settings): Setup {
    const { method, sets, board, guardian } = options;
    if (!supportsMethod(method, options) || options.players < 1 || options.players > 5) {
        throw new Error("Check the player count and sets for this setup method.");
    }
    const cards = pool.filter(card => sets.includes(card.set) &&
        !(options.players === 1 && options.soloAdvice && soloOmissions.includes(card.name)));
    const siege = method === "Siege";
    const bearer = siege ? undefined : take(cards.filter(card =>
        card.type === "Thunderstone" && card.name !== guardian), 1, "Thunderstone Bearers")[0];
    const setup = { name: method === "Standard" ? "Standard setup" : method, board, sets, bearer, guardian };
    // Epic uses the physical collection instead of named randomizers (Rules of Play p. 37).
    if (method === "Epic Thunderstone") return { ...setup, heroes: [], village: [], monsters: [] };
    return {
        ...setup,
        heroes: take(cards.filter(card => card.type === "Heroes"), 4, "heroes"),
        village: drawVillage(cards.filter(card => card.type === "Village"), options.unrestricted),
        ...drawOpposition(cards, options),
    };
}
