import { drawSeed, rerollSeed, seededRandom } from "./seed.ts";
import { stackEffects } from "./setup-analysis.ts";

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
    seed?: string;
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

export type RandomSetup = Setup & { seed: string };

// Positions refer to the draw order, before the dialog sorts monsters by level.
type LockedSlots = readonly (string | undefined)[];
export type CardLocks = Partial<Record<"heroes" | "monsters" | "village", LockedSlots>>;

export type CatalogEntry = {
    name: string;
    level?: number;
    class?: string[] | string;
    solo?: boolean;
    cards?: CatalogEntry[];
    light?: number | string;
    text?: string;
};
type Release = { abbr: string; contents: { type: string; families?: CatalogEntry[]; cards?: CatalogEntry[] }[] };

// Only send setup information to the client. A family has one randomizer, irrespective of copies.
export function buildPool(catalog: Release[]) {
    const types = ["Heroes", "Village", "Monsters", "Thunderstone", "Treasure", "Guardian", "Setting"];
    return catalog.flatMap(set =>
        set.contents.filter(group => types.includes(group.type)).flatMap(group =>
            (group.families ?? group.cards ?? [])
                // Into the Abyss also contains level 4 upgrades for eleven Worlds Collide families.
                .filter(entry => group.type !== "Heroes" || !entry.cards ||
                    entry.cards.some(card => card.class?.includes("Level1")))
                .map(entry => ({
                    name: entry.name, level: entry.level, solo: entry.solo, set: set.abbr, type: group.type,
                    slot: Array.isArray(entry.class) ? entry.class[0] : entry.class,
                    effects: stackEffects(group.type, entry),
                }))
        )
    );
}

export type Pool = ReturnType<typeof buildPool>;
type Card = Pool[number];

// Preserve source labels in scenarios. See documentation/rules/questions.md for the
// Towers inventory (p. 5), Caverns scenarios (p. 6) and later rule transcriptions.
const aliases: Record<string, string> = {
    "Humanoid • Ogre": "Ogre • Humanoid",
    "Undead • Soulstolen": "Undead • Horde",
    "Djinn • Efreet": "Djinni • Efreet",
    "Colossal – Giant": "Behemoth • Giant",
    "Ultraterrestrial": "Ultraterrestial",
};
export function catalogName(name: string) {
    return aliases[name] ?? name;
}

export function monsterAliases(family: string) {
    return Object.keys(aliases).filter(label => aliases[label] === family);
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

export type Preferences = { owned: string[]; options: Settings };

export function applyCollection(pool: Pool, owned: string[], current = defaults): Preferences {
    const options = updateSettings(pool, current, { sets: owned.length ? owned : defaults.sets });
    return { owned, options };
}

// Saved values can outlive a catalog release or a change to the setup rules.
export function restorePreferences(pool: Pool, data: unknown): Preferences {
    const known = new Set(pool.map(card => card.set));
    function sets(value: unknown, fallback: string[] = []) {
        if (!Array.isArray(value)) return fallback;
        const valid = value.filter((id): id is string => typeof id === "string" && known.has(id));
        return value.length && !valid.length ? fallback : [...new Set(valid)];
    }

    const saved = data && typeof data === "object" ? data as Record<string, unknown> : {};
    const owned = sets(saved.owned);
    const { options: initial } = applyCollection(pool, owned);
    if (!saved.options || typeof saved.options !== "object") return { owned, options: initial };

    const values = saved.options as Record<string, unknown>;
    const selected = sets(values.sets, initial.sets);
    const method = methods.find(value => value === values.method) ?? initial.method;
    const players = typeof values.players === "number" && Number.isInteger(values.players) &&
        values.players >= 1 && values.players <= 5 ? values.players : initial.players;
    const options = updateSettings(pool, initial, {
        sets: selected, players, method,
        board: values.board === "Dungeon" || values.board === "Wilderness" ? values.board : initial.board,
        difficulty: soloDifficulties(selected).find(value => value === values.difficulty) ?? initial.difficulty,
        soloAdvice: values.soloAdvice === true,
        unrestricted: values.unrestricted === true,
        guardian: typeof values.guardian === "string" ? values.guardian : "",
        setting: typeof values.setting === "string" ? values.setting : "",
        treasure: typeof values.treasure === "string" ? values.treasure : initial.treasure,
    });
    return { owned, options };
}

function shuffle(cards: Pool, random: () => number) {
    const deck = [...cards];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function take(random: () => number, deck: Pool, count: number, label: string, locked: LockedSlots = [],
    accept: (card: Card, chosen: Pool) => boolean = () => true) {
    // Reserve levels and village spaces before drawing any replacements.
    const names = Array<string>(count).fill("");
    const chosen: Pool = [];
    function place(card: Card, index: number) {
        if (names.includes(card.name) || !accept(card, chosen)) return false;
        names[index] = card.name;
        chosen.push(card);
        return true;
    }
    for (const [index, name] of locked.entries()) {
        if (!name) continue;
        const card = deck.find(entry => entry.name === name);
        if (!card || index >= count || !place(card, index)) {
            throw new Error(`Cannot keep ${name} in this setup.`);
        }
    }
    for (const card of shuffle(deck, random)) {
        const slot = names.indexOf("");
        if (slot === -1) break;
        place(card, slot);
    }
    if (names.includes("")) throw new Error(`Not enough eligible ${label} in the selected sets.`);
    return names;
}

function eligibleCards(pool: Pool, options: Settings) {
    const nightmare = options.players === 1 && options.difficulty === "Nightmare";
    return pool.filter(card => options.sets.includes(card.set) &&
        !(options.players === 1 && options.soloAdvice && card.solo === false) &&
        !(nightmare && card.type === "Monsters" && card.level !== 2 && card.level !== 3));
}

// Thunderstone Advance: Rules of Play pp. 8–9. Basic supplies already occupy their slots.
const villageSpaces: Record<string, number> = { Item: 2, Weapon: 3, Spell: 3, Villager: 3 };

function fits(card: Card, chosen: Pool, options: Settings) {
    const siege = options.method === "Siege";
    if (card.type === "Village") {
        if (!siege && (baseSet(options.sets) === "SS" || options.unrestricted)) return true;
        return !!card.slot && chosen.filter(other => other.slot === card.slot).length < villageSpaces[card.slot];
    }
    if (card.type === "Monsters" && options.method !== "Random Dungeon") {
        // Rules of Play p. 38 doesn't specify a Nightmare split. Keep three groups with both levels.
        const nightmare = options.players === 1 && options.difficulty === "Nightmare";
        const limit = siege || nightmare ? 2 : 1;
        return !!card.level && card.level <= 3 && chosen.filter(other => other.level === card.level).length < limit;
    }
    return true;
}

function drawOpposition(random: () => number, cards: Pool, options: Settings, locked?: LockedSlots) {
    const siege = options.method === "Siege";
    const deck = cards.filter(card => card.type === "Monsters"
        || (card.type === "Treasure" && options.treasure === "Draw"));
    let treasure = options.treasure === "Draw" ? "" : options.treasure;
    const monsters = take(random, deck, siege ? 6 : 3, "monster groups", locked, (card, chosen) => {
        // Caverns of Bane p. 3 and Root of Corruption p. 4. Treasure never takes a monster slot.
        if (card.type === "Treasure") {
            treasure ||= card.name;
            return false;
        }
        return fits(card, chosen, options);
    });
    return { monsters, treasure };
}

const rerollTypes = {
    heroes: "Heroes", monsters: "Monsters", village: "Village",
    bearer: "Thunderstone", treasure: "Treasure", setting: "Setting",
};
export type RerollGroup = keyof typeof rerollTypes;

// Find alternatives while rendering so unavailable actions can be disabled.
// Only sample one when the player actually requests a reroll.
export function prepareReroll(pool: Pool, options: Settings, setup: Setup,
    group: RerollGroup, index = 0): (() => RandomSetup) | undefined {
    if (setup.source || !setup.seed || (group === "treasure" && options.treasure !== "Draw") ||
        (group === "setting" && options.setting !== "Random")) return;

    const value = setup[group];
    const names = Array.isArray(value) ? value : [value];
    const current = names[index];
    if (!current) return;

    const deck = eligibleCards(pool, options).filter(card => card.type === rerollTypes[group]);
    const kept = deck.filter(card => card.name !== current && names.includes(card.name));
    const choices = deck.filter(card => !names.includes(card.name) &&
        !(group === "bearer" && card.name === setup.guardian) && fits(card, kept, options));
    const seed = rerollSeed(setup.seed, group, index);
    if (!choices.length || !seed) return;

    return () => {
        const random = seededRandom(seed);
        const replacement = choices[Math.floor(random() * choices.length)].name;
        const updated = Array.isArray(value)
            ? value.map((name, i) => i === index ? replacement : name)
            : replacement;
        return { ...setup, seed, [group]: updated };
    };
}

export function randomize(pool: Pool, options: Settings, locks: CardLocks = {}, seed = ""): RandomSetup {
    const draw = drawSeed(pool, seed, locks);
    let setup = drawCards(pool, options, draw.locks, seededRandom(draw.base), draw.initial);
    for (const { group, index } of draw.rerolls) {
        const reroll = prepareReroll(pool, options, setup, group, index);
        if (!reroll) throw new Error("Cannot replay this seed. Check the selected sets and game settings.");
        setup = reroll();
    }
    return setup;
}

function drawCards(pool: Pool, options: Settings, locks: CardLocks, random: () => number, seed: string): RandomSetup {
    const { method, sets, board } = options;
    const base = baseSet(sets);
    if (!base) throw new Error("Select at least one base set.");
    if (!supportsMethod(method, options) || options.players < (base === "SS" ? 2 : 1) || options.players > 5) {
        throw new Error("Check the player count and sets for this setup method.");
    }
    const cards = eligibleCards(pool, options);
    const siege = method === "Siege";
    const guardian = options.guardian || (siege ? "Archdruid" : "");
    const { settings, treasures, guardians } = expansionOptions(pool, options);
    if (!available(guardians, guardian) || !available(treasures, options.treasure, "Draw") ||
        !available(settings, options.setting, "Random")) {
        throw new Error("Check the extra cards for the selected sets.");
    }
    const setting = options.setting === "Random" ? take(random, settings, 1, "settings")[0] : options.setting;
    const bearer = siege ? undefined : take(random, cards.filter(card =>
        card.type === "Thunderstone" && card.name !== guardian), 1, "Thunderstone Bearers")[0];
    const setup = {
        name: method === "Standard" ? "Standard setup" : method, seed,
        board: base === "SS" || siege ? "Dungeon" : board, sets, bearer, guardian, setting,
    };
    // Epic uses the physical collection instead of named randomizers (Rules of Play p. 37).
    if (method === "Epic Thunderstone") return { ...setup, heroes: [], village: [], monsters: [] };
    return {
        ...setup,
        heroes: take(random, cards.filter(card => card.type === "Heroes"), 4, "heroes", locks.heroes),
        village: take(random, cards.filter(card => card.type === "Village"), 8, "village stacks", locks.village,
            (card, chosen) => fits(card, chosen, options)),
        ...drawOpposition(random, cards, options, locks.monsters),
    };
}

// All views use the same cards, labels and original slots, even after sorting by level.
export function setupSheet(pool: Pool, setup: Setup, options: Settings) {
    // Fixed setups supply their own board, cards and extras. Only carry over the player count.
    const { method, difficulty, soloAdvice } = setup.source ? defaults : options;
    const { players } = options;
    const cards = pool.filter(card => setup.sets.includes(card.set));
    const base = baseSet(setup.sets);
    const reducedStacks = players === 1 && (difficulty === "Warrior" || difficulty === "Nightmare");
    const stock = {
        regular: base === "SS" ? 0 : players * 3,
        longspear: base === "SS" ? 0 : players * (base === "ToR" ? 3 : 2),
        torch: base === "SS" ? 0 : players * (base === "ToR" ? 3 : 1),
    };

    function rows(type: "Heroes" | "Monsters" | "Village", names: string[]) {
        return names.map((name, index) => {
            const family = catalogName(name);
            const card = cards.find(entry => entry.type === type && entry.name === family);
            const detail = card?.level ? `Lv. ${card.level}` : type === "Village" ? card?.slot : undefined;
            return { name, index, family, set: card?.set, level: card?.level, detail, effects: card?.effects };
        });
    }
    const extras = [
        ["Thunderstone Bearer", setup.bearer, method !== "Epic Thunderstone" && "bearer"],
        ["Guardian", setup.guardian, false],
        ["Treasure", setup.treasure, options.treasure === "Draw" && "treasure"],
        ["Setting", setup.setting, options.setting === "Random" && "setting"],
    ] as const;
    return {
        setup, players, method, difficulty, soloAdvice, base, stock, reducedStacks,
        ranks: setup.board === "Wilderness" ? 4 : 3,
        files: method === "Siege" ? (players === 3 ? 4 : 5) : 0,
        starterOpening: base === "SS" && method === "Standard" && setup.sets.length === 1,
        emptyHall: players === 1 && !reducedStacks,
        heroes: rows("Heroes", setup.heroes),
        monsters: rows("Monsters", setup.monsters).sort((a, b) => (a.level ?? Infinity) - (b.level ?? Infinity)),
        village: rows("Village", setup.village),
        extras: extras.flatMap(([detail, name, group]) => {
            if (!name) return [];
            const card = cards.find(card => card.name === name);
            return [{ detail, name, group: !setup.source && group, set: card?.set, effects: card?.effects }];
        }),
    };
}

export type SetupSheet = ReturnType<typeof setupSheet>;
