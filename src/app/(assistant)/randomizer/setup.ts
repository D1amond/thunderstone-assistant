export type Releases = Record<string, string>;

// When several boxes contain basic cards, use one supply layout regardless of selection order.
export const baseSets = ["ToR", "WC", "N", "SS"];
export function baseSet(sets: string[]) {
    return baseSets.find(abbr => sets.includes(abbr));
}

export const methods = ["Standard", "Random Dungeon", "4-4-4", "Epic Thunderstone", "Siege"] as const;
type Difficulty = "Solo Play" | "Warrior" | "Nightmare" | "Easy" | "Hard";
type Method = typeof methods[number];

export function soloDifficulties(sets: string[]): Difficulty[] {
    return baseSet(sets) === "N" ? ["Easy", "Hard"] : ["Solo Play", "Warrior", "Nightmare"];
}

export type Settings = {
    players: number;
    board: "Wilderness" | "Dungeon";
    sets: string[];
    method: Method;
    difficulty: Difficulty;
    soloAdvice: boolean;
    unrestricted: boolean;
    treasure: string;
    guardian: string;
    setting: string;
};

export const defaults: Settings = {
    players: 2, board: "Wilderness", sets: ["ToR"], method: "Standard",
    difficulty: "Solo Play", soloAdvice: false, unrestricted: false, treasure: "", guardian: "", setting: "",
};

export type Setup = {
    name: string;
    source?: string;
    challenge?: { difficulty: string; story: string };
    sets: string[];
    board: string;
    heroes: string[];
    village: string[];
    monsters: string[];
    bearer?: string;
    guardian?: string;
    treasure?: string;
    setting?: string;
};

// Positions refer to the draw order, before the dialog sorts monsters by level.
type LockedSlots = readonly (string | undefined)[];
export type CardLocks = Partial<Record<"heroes" | "monsters" | "village", LockedSlots>>;

type Entry = { name: string; level?: number; class?: string[] | string; solo?: boolean; cards?: Entry[] };
type Release = { abbr: string; contents: { type: string; families?: Entry[]; cards?: Entry[] }[] };

// Only send setup information to the client. A family has one randomizer, irrespective of copies.
export function buildPool(catalog: Release[]) {
    const types = ["Heroes", "Village", "Monsters", "Thunderstone", "Treasure", "Guardian", "Setting"];
    return catalog.flatMap(set =>
        set.contents.filter(group => types.includes(group.type)).flatMap(group =>
            (group.families ?? group.cards ?? [])
                // Into the Abyss also contains level 4 upgrades for eleven Worlds Collide families.
                .filter(entry => group.type !== "Heroes" || !entry.cards ||
                    entry.cards.some(card => card.class?.includes("Level1")))
                .map(({ name, level, class: traits, solo }) => ({
                    name, level, solo, set: set.abbr, type: group.type, slot: Array.isArray(traits) ? traits[0] : traits,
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
    if (method === "Epic Thunderstone" && baseSet(sets) === "SS") return false;
    if (method === "4-4-4" || method === "Epic Thunderstone") return players > 1;
    return true;
}

export function expansionOptions(pool: Pool, options: Settings) {
    const cards = pool.filter(card => options.sets.includes(card.set));
    const ordinary = options.method === "Standard" || options.method === "Random Dungeon";
    const treasures = ordinary ? cards.filter(card => card.type === "Treasure") : [];
    const settings = options.method === "Siege" ? [] : cards.filter(card => card.type === "Setting");
    // Root of Corruption p. 3 allows Bearers from earlier sets to fill the Guardian role.
    const guardians = ordinary || options.method === "Siege"
        ? cards.filter(card => card.type === "Guardian" || (options.sets.includes("RoC") &&
            card.type === "Thunderstone" && ["ToR", "CoB"].includes(card.set)))
        : [];
    return { treasures, guardians, settings };
}

function available(cards: Pool, choice: string, randomChoice?: string) {
    if (!choice) return true;
    return choice === randomChoice ? cards.length > 0 : cards.some(card => card.name === choice);
}

export function updateSettings(pool: Pool, current: Settings, changes: Partial<Settings>): Settings {
    const next = { ...current, ...changes };
    const starter = baseSet(next.sets) === "SS";
    if (starter && next.players === 1) next.players = 2;
    if (!supportsMethod(next.method, next)) next.method = "Standard";
    if (starter || next.method === "Siege") next.board = "Dungeon";
    if (next.method === "Siege" || next.method === "Epic Thunderstone") next.unrestricted = false;
    if (next.players > 1) {
        next.difficulty = "Solo Play";
        next.soloAdvice = false;
    } else {
        const difficulties = soloDifficulties(next.sets);
        if (!difficulties.includes(next.difficulty)) next.difficulty = difficulties[0];
    }
    const { treasures, guardians, settings } = expansionOptions(pool, next);
    if (!available(settings, next.setting, "Random")) next.setting = "";
    if (!treasures.length) next.treasure = "";
    else if (!available(treasures, next.treasure, "Draw") ||
        (changes.treasure === undefined && !expansionOptions(pool, current).treasures.length)) {
        next.treasure = "Draw";
    }
    if (!available(guardians, next.guardian) || (next.method === "Siege" && !next.guardian)) {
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

function take(deck: Pool, count: number, label: string, locked: LockedSlots = [],
    accept: (card: Card) => boolean = () => true) {
    // Reserve levels and village spaces before drawing any replacements.
    const names = Array<string>(count).fill("");
    for (const [index, name] of locked.entries()) {
        if (!name) continue;
        const card = deck.find(entry => entry.name === name);
        if (!card || index >= count || names.includes(name) || !accept(card)) {
            throw new Error(`Cannot keep ${name} in this setup.`);
        }
        names[index] = name;
    }
    for (const card of shuffle(deck)) {
        const slot = names.indexOf("");
        if (slot === -1) break;
        if (names.includes(card.name) || !accept(card)) continue;
        names[slot] = card.name;
    }
    if (names.includes("")) throw new Error(`Not enough eligible ${label} in the selected sets.`);
    return names;
}

// Thunderstone Advance: Rules of Play pp. 8–9. Basic supplies already occupy their slots.
function drawVillage(cards: Pool, unrestricted: boolean, locked?: LockedSlots) {
    const spaces: Record<string, number> = { Item: 2, Weapon: 3, Spell: 3, Villager: 3 };
    return take(cards, 8, "village stacks", locked, ({ slot }) => {
        if (unrestricted) return true;
        if (!slot || !spaces[slot]) return false;
        spaces[slot]--;
        return true;
    });
}

function drawOpposition(cards: Pool, options: Settings, locked?: LockedSlots) {
    const siege = options.method === "Siege";
    const nightmare = options.players === 1 && options.difficulty === "Nightmare";
    const deck = cards.filter(card => (card.type === "Monsters" && (!nightmare || card.level === 2 || card.level === 3))
        || (card.type === "Treasure" && options.treasure === "Draw"));
    const counts = [0, 0, 0, 0];
    let treasure = options.treasure === "Draw" ? "" : options.treasure;
    const monsters = take(deck, siege ? 6 : 3, "monster groups", locked, card => {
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

export function randomize(pool: Pool, options: Settings, locks: CardLocks = {}): Setup {
    const { method, sets, board } = options;
    const base = baseSet(sets);
    if (!base) throw new Error("Select at least one base set.");
    if (!supportsMethod(method, options) || options.players < (base === "SS" ? 2 : 1) || options.players > 5) {
        throw new Error("Check the player count and sets for this setup method.");
    }
    const cards = pool.filter(card => sets.includes(card.set) &&
        !(options.players === 1 && options.soloAdvice && card.solo === false));
    const siege = method === "Siege";
    const guardian = options.guardian || (siege ? "Archdruid" : "");
    const { settings, treasures, guardians } = expansionOptions(pool, options);
    if (!available(guardians, guardian) || !available(treasures, options.treasure, "Draw") ||
        !available(settings, options.setting, "Random")) {
        throw new Error("Check the extra cards for the selected sets.");
    }
    const setting = options.setting === "Random" ? take(settings, 1, "settings")[0] : options.setting;
    const bearer = siege ? undefined : take(cards.filter(card =>
        card.type === "Thunderstone" && card.name !== guardian), 1, "Thunderstone Bearers")[0];
    const setup = {
        name: method === "Standard" ? "Standard setup" : method,
        board: base === "SS" || siege ? "Dungeon" : board, sets, bearer, guardian, setting,
    };
    // Epic uses the physical collection instead of named randomizers (Rules of Play p. 37).
    if (method === "Epic Thunderstone") return { ...setup, heroes: [], village: [], monsters: [] };
    return {
        ...setup,
        heroes: take(cards.filter(card => card.type === "Heroes"), 4, "heroes", locks.heroes),
        village: drawVillage(cards.filter(card => card.type === "Village"),
            !siege && (base === "SS" || options.unrestricted), locks.village),
        ...drawOpposition(cards, options, locks.monsters),
    };
}
