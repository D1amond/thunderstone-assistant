import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { challenges } from "../src/app/(assistant)/randomizer/challenges.ts";
import {
    baseSet, buildPool, catalogName, defaults, expansionOptions, monsterAliases, prepareReroll, randomize, updateSettings,
} from "../src/app/(assistant)/randomizer/setup.ts";

const pool = buildPool(catalog);
const allSets = catalog.map(set => set.abbr);
const lookup = name => pool.find(card => card.name === catalogName(name));
const levels = setup => setup.monsters.map(name => lookup(name).level).sort();

test("automatic seeds can be shared, and a fresh draw gets a new seed", t => {
    let count = 0;
    t.mock.method(crypto, "getRandomValues", values => values.fill(++count));
    const first = randomize(pool, defaults);
    const next = randomize(pool, defaults, {}, "   ");
    assert.match(first.seed, /^[a-f0-9]{8}$/);
    assert.match(next.seed, /^[a-f0-9]{8}$/);
    assert.notEqual(first.seed, next.seed);
    assert.deepEqual(randomize(pool, defaults, {}, first.seed), first);
    assert.deepEqual(randomize(pool, defaults, {}, next.seed), next);
    assert.equal(count, 2);
});

test("the same seed and settings reproduce the whole setup across methods and unrelated draws", () => {
    for (const changes of [
        { setting: "Random", guardian: "Belac" },
        { players: 1, difficulty: "Nightmare", soloAdvice: true },
        { method: "Random Dungeon", unrestricted: true },
        { method: "4-4-4", board: "Dungeon" },
        { method: "Siege", players: 5 },
        { method: "Epic Thunderstone", setting: "Random" },
        { sets: ["SS"] },
    ]) {
        const options = updateSettings(pool, defaults, { sets: allSets, ...changes });
        const first = randomize(pool, options, {}, "  game night  ");
        assert.equal(first.seed, "game night");
        randomize(pool, options);
        assert.deepEqual(randomize(buildPool(catalog), options, {}, "game night"), first);
    }
    const zero = randomize(pool, defaults, {}, "0");
    assert.equal(zero.seed, "0");
    assert.deepEqual(zero.heroes, ["Criochan", "Caliginite", "Veilminder", "Drua"]);
    assert.notDeepEqual(randomize(pool, defaults, {}, "1").heroes, zero.heroes);
});

test("Towers supports the full 1–5 box range and rejects counts outside it", () => {
    for (const players of [1, 2, 3, 4, 5]) {
        assert.equal(randomize(pool, { ...defaults, players }).heroes.length, 4);
    }
    for (const players of [0, 6]) {
        assert.throws(() => randomize(pool, { ...defaults, players }), /player count/);
    }
});

test("Towers monster groups match the nine corroborated levels", () => {
    const groups = pool.filter(card => card.set === "ToR" && card.type === "Monsters");
    assert.deepEqual(Object.fromEntries(groups.map(card => [card.name, card.level])), {
        "Kobold • Humanoid": 1, "Undead • Horde": 1, "Undead • Skeleton": 1,
        "Burnmarked • Fire": 2, "Corvaxis • Avian": 2, "Ogre • Humanoid": 2,
        "Djinni • Efreet": 3, "Dragon • Fire": 3, "Undead • Treefolk": 3,
    });
});

test("alternate monster labels resolve to existing families and are searchable by either name", () => {
    for (const [label, family, set] of [
        ["Djinn • Efreet", "Djinni • Efreet", "ToR"],
        ["Humanoid • Ogre", "Ogre • Humanoid", "ToR"],
        ["Undead • Soulstolen", "Undead • Horde", "ToR"],
        ["Colossal – Giant", "Behemoth • Giant", "SS"],
        ["Ultraterrestrial", "Ultraterrestial", "N"],
    ]) {
        assert.equal(catalogName(label), family);
        assert.equal(lookup(label), lookup(family));
        assert.equal(lookup(label).set, set);
        assert.ok(monsterAliases(family).includes(label));
        assert.ok(!pool.some(card => card.name === label));
    }
});

test("Isri and Into the Abyss upgrades retain their distinct level counts", () => {
    const families = abbr => catalog.find(set => set.abbr === abbr).contents.find(group => group.type === "Heroes").families;
    const counts = family => [1, 2, 3, 4].map(level =>
        family.cards.filter(card => card.class.includes("Level" + level)).reduce((sum, card) => sum + card.copies, 0));
    const worlds = families("WC");
    assert.deepEqual(counts(worlds.find(hero => hero.name === "Isri")), [6, 6, 2, 0]);
    const abyss = families("ItA");
    const upgrades = abyss.filter(hero => !counts(hero)[0]);
    assert.deepEqual(upgrades.map(hero => hero.name).sort(), worlds.map(hero => hero.name).sort());
    assert.equal(abyss.length, 20);
    for (const hero of abyss) {
        const standalone = upgrades.includes(hero);
        assert.deepEqual(counts(hero), standalone ? [0, 0, 0, 1] : [6, 4, 2, 1], hero.name);
        assert.equal(lookup(hero.name).set, standalone ? "WC" : "ItA");
    }
});

test("printed scenarios resolve within their required sets, including the two Caverns aliases", () => {
    assert.deepEqual(scenarios.map(setup => [setup.name, setup.board, setup.bearer]), [
        ["First Game Setup", "Wilderness", "Stramst"],
        ["Tower of Corruption", "Wilderness", "Stramst"],
        ["Tower of Compulsion", "Dungeon", "Belac"],
        ["Tower of Contempt", "Dungeon", "Orseg"],
        ["Goron’s Den", "Wilderness", "Goron Singlemind"],
        ["Ichor Pit", "Dungeon", "Xobmokt, Ichor King"],
        ["Halls of Black Flame", "Dungeon", "Mowtil, Djinni Lich"],
        ["Hard Choices", "Dungeon", "King Caelan"],
        ["Monster Problems", "Wilderness", "Orseg"],
        ["Castle Hunt", "Dungeon", "King Caelan"],
    ]);
    for (const setup of scenarios) {
        assert.match(setup.source, /p{1,2}\. \d+/);
        for (const [type, names, count] of [
            ["Heroes", setup.heroes, 4], ["Monsters", setup.monsters, 3], ["Village", setup.village, 8],
            ["Thunderstone", [setup.bearer], 1], ["Guardian", [setup.guardian].filter(Boolean), setup.name === "Monster Problems" ? 1 : 0],
            ["Treasure", [setup.treasure].filter(Boolean), ["Ichor Pit", "Castle Hunt"].includes(setup.name) ? 1 : 0],
        ]) {
            assert.equal(names.length, count);
            assert.equal(new Set(names).size, count);
            for (const name of names) {
                const card = lookup(name);
                assert.equal(card?.type, type, name);
                assert.ok(setup.sets.includes(card.set), name);
            }
        }
    }
    assert.deepEqual(levels(scenarios[0]), [1, 2, 2]);
    assert.equal(scenarios.find(s => s.name === "Monster Problems").guardian, "Archdruid");
    assert.equal(scenarios.find(s => s.name === "Ichor Pit").treasure, "Treasures of Caligin");
    assert.equal(scenarios.find(s => s.name === "Castle Hunt").treasure, "Treasures of Dun Ordha");
});

test("The Ash Road uses playable Towers setups with progressively fewer village Light stacks", () => {
    const towers = catalog.find(set => set.abbr === "ToR");
    const light = towers.contents.find(group => group.type === "Village").cards
        .filter(card => card.light > 0).map(card => card.name);
    assert.deepEqual(challenges.map(setup => setup.challenge.difficulty), ["Easy", "Moderate", "Hard", "Expert"]);
    assert.deepEqual(challenges.map(setup => setup.board), ["Wilderness", "Wilderness", "Dungeon", "Dungeon"]);
    for (const [index, setup] of challenges.entries()) {
        assert.deepEqual(setup.sets, ["ToR"]);
        assert.deepEqual(levels(setup), [1, 2, 3]);
        assert.equal(setup.village.filter(name => light.includes(name)).length, 4 - index);
        const slots = { Item: 2, Spell: 3, Villager: 3, Weapon: 3 };
        for (const name of setup.village) assert.ok(--slots[lookup(name).slot] >= 0, name);
        for (const [type, names, count] of [
            ["Heroes", setup.heroes, 4], ["Monsters", setup.monsters, 3],
            ["Village", setup.village, 8], ["Thunderstone", [setup.bearer], 1],
        ]) {
            assert.equal(names.length, count);
            assert.equal(new Set(names).size, count);
            for (const name of names) {
                assert.ok(pool.some(card => card.set === "ToR" && card.type === type && card.name === name), name);
            }
        }
    }
});

test("each release contributes its complete stacks and Bearers exactly once", () => {
    const counts = Object.fromEntries(allSets.map(set => [set,
        ["Heroes", "Monsters", "Village", "Thunderstone"].map(type =>
            pool.filter(card => card.set === set && card.type === type).length),
    ]));
    assert.deepEqual(counts, {
        ToR: [11, 9, 19, 3], CoB: [7, 6, 13, 3], RoC: [7, 6, 15, 1], N: [13, 10, 21, 3],
        SS: [5, 3, 10, 1], WC: [11, 10, 19, 2], ItA: [9, 7, 17, 2],
    });
    const heroes = pool.filter(card => card.type === "Heroes");
    assert.equal(new Set(heroes.map(card => card.name)).size, heroes.length);
    assert.equal(lookup("Bluefire").set, "WC");
    assert.equal(lookup("Blind").set, "ItA");
});

test("standard draws respect ownership, monster levels and village limits for every set combination", () => {
    for (let mask = 0; mask < 2 ** allSets.length; mask++) {
        const sets = allSets.filter((_, index) => mask & (1 << index));
        const hasBasics = catalog.some(set => sets.includes(set.abbr) && set.contents.some(c => c.type === "Basic"));
        const options = updateSettings(pool, defaults, { sets });
        if (!hasBasics) {
            assert.throws(() => randomize(pool, options), /base set/);
            continue;
        }
        for (let players = 1; players <= 5; players++) {
            const setup = randomize(pool, updateSettings(pool, options, { players }));
            assert.equal(lookup(setup.bearer)?.type, "Thunderstone");
            assert.equal(new Set(setup.heroes).size, 4);
            assert.equal(new Set(setup.village).size, 8);
            assert.deepEqual(levels(setup), [1, 2, 3]);
            for (const name of [...setup.heroes, ...setup.monsters, ...setup.village, setup.bearer, setup.treasure].filter(Boolean)) {
                assert.ok(sets.includes(lookup(name).set), name);
            }
            if (baseSet(sets) === "SS") continue;
            const slots = { Item: 2, Spell: 3, Villager: 3, Weapon: 3 };
            for (const name of setup.village) assert.ok(--slots[lookup(name).slot] >= 0);
        }
    }
});

test("locks keep their slots and reserve monster levels and village spaces before a redraw", () => {
    const locks = {
        heroes: [undefined, "Aird", undefined, "Whetmage"],
        monsters: [undefined, undefined, "Ogre • Humanoid"],
        village: [undefined, "Longsword", "Pike", "Snakehead Flail"],
    };
    const setup = randomize(pool, defaults, locks, "game-14");
    assert.deepEqual(setup.heroes, ["Criochan", "Aird", "Bhoidwood", "Whetmage"]);
    assert.deepEqual(setup.monsters, ["Undead • Horde", "Dragon • Fire", "Ogre • Humanoid"]);
    assert.deepEqual(setup.village.filter(name => lookup(name).slot === "Weapon"), locks.village.slice(1));
    assert.equal(new Set(setup.village).size, 8);

    const unlocked = randomize(pool, defaults, {}, "game-14");
    assert.ok(!unlocked.heroes.includes("Whetmage"));
    assert.ok(!unlocked.monsters.includes("Ogre • Humanoid"));
    assert.ok(!unlocked.village.includes("Pike"));
});

test("partial and full locks preserve valid selections across setup methods", () => {
    for (const changes of [
        { method: "Random Dungeon", unrestricted: true },
        { method: "4-4-4", board: "Dungeon" },
        { method: "Siege", players: 4 },
        { players: 1, difficulty: "Nightmare", soloAdvice: true },
        { sets: ["SS"] },
    ]) {
        const options = updateSettings(pool, defaults, { sets: allSets, ...changes });
        const first = randomize(pool, options);
        const groups = ["heroes", "monsters", "village"];
        for (const full of [false, true]) {
            const locks = Object.fromEntries(groups.map(group =>
                [group, first[group].map((name, i) => full || i % 2 === 0 ? name : undefined)]));
            const next = randomize(pool, options, locks);
            assert.deepEqual(randomize(pool, options, {}, next.seed), next);
            for (const group of groups) {
                assert.equal(next[group].length, first[group].length);
                assert.equal(new Set(next[group]).size, first[group].length);
                locks[group].forEach((name, i) => {
                    if (name) assert.equal(next[group][i], name);
                });
            }
            if (options.method === "Siege") assert.deepEqual(levels(next), [1, 1, 2, 2, 3, 3]);
            if (options.difficulty === "Nightmare") assert.deepEqual([...new Set(levels(next))], [2, 3]);
        }
    }
});

test("locks cannot bypass eligibility or create duplicates", () => {
    const solo = { ...defaults, players: 1, soloAdvice: true };
    assert.throws(() => randomize(pool, solo, { heroes: ["Bhoidwood"] }), /Cannot keep/);
    assert.throws(() => randomize(pool, defaults, { heroes: ["Aird", "Aird"] }), /Cannot keep/);
    const monsters = ["Ogre • Humanoid", "Burnmarked • Fire"];
    assert.throws(() => randomize(pool, defaults, { monsters }), /Cannot keep/);
    const dungeon = randomize(pool, { ...defaults, method: "Random Dungeon" }, { monsters });
    assert.deepEqual(dungeon.monsters.slice(0, 2), monsters);
});

test("each individual reroll changes only the requested slot and keeps the setup valid", () => {
    for (const changes of [
        { sets: ["ToR"] },
        { method: "4-4-4", board: "Dungeon" },
        { method: "Siege", players: 3 },
        { players: 1, difficulty: "Nightmare", soloAdvice: true },
        { method: "Random Dungeon", players: 1, difficulty: "Nightmare" },
    ]) {
        const options = updateSettings(pool, defaults, { sets: allSets, ...changes });
        const setup = randomize(pool, options);
        const original = structuredClone(setup);
        for (const group of ["heroes", "monsters", "village"]) {
            for (const [index, name] of setup[group].entries()) {
                const next = prepareReroll(pool, options, setup, group, index)();
                const replacement = next[group][index];
                assert.notEqual(replacement, name);
                assert.ok(!original[group].includes(replacement));
                assert.ok(options.sets.includes(lookup(replacement).set));
                if (options.soloAdvice) assert.notEqual(lookup(replacement).solo, false);
                assert.notEqual(next.seed, original.seed);
                assert.deepEqual(next, { ...original, seed: next.seed, [group]: original[group].with(index, replacement) });
                assert.deepEqual(randomize(pool, options, {}, next.seed), next);
                const slots = { Item: 2, Spell: 3, Villager: 3, Weapon: 3 };
                for (const stack of next.village) assert.ok(--slots[lookup(stack).slot] >= 0);
                if (options.method === "Siege") assert.deepEqual(levels(next), [1, 1, 2, 2, 3, 3]);
                else if (options.method === "Random Dungeon") assert.ok(levels(next).every(level => level > 1));
                else if (options.difficulty === "Nightmare") assert.deepEqual([...new Set(levels(next))], [2, 3]);
                else assert.deepEqual(levels(next), [1, 2, 3]);
            }
        }
        assert.deepEqual(setup, original);
    }
});

test("rerolling a random extra preserves the other extras and excludes the Guardian", () => {
    const options = updateSettings(pool, defaults, { sets: allSets, setting: "Random", guardian: "Belac" });
    const setup = randomize(pool, options, {}, "caverns2");
    assert.equal(setup.treasure, "Treasures of Caligin");
    for (const group of ["bearer", "treasure", "setting"]) {
        const next = prepareReroll(pool, options, setup, group)();
        assert.notEqual(next[group], setup[group]);
        assert.equal(lookup(next[group]).type, lookup(setup[group]).type);
        assert.notEqual(next.bearer, setup.guardian);
        assert.deepEqual(next, { ...setup, seed: next.seed, [group]: next[group] });
        assert.deepEqual(randomize(pool, options, {}, next.seed), next);
    }
    const next = prepareReroll(pool, options, setup, "monsters", 1)();
    assert.equal(next.treasure, setup.treasure);
    const fixed = { ...options, treasure: setup.treasure, setting: setup.setting };
    assert.equal(prepareReroll(pool, fixed, setup, "treasure"), undefined);
    assert.equal(prepareReroll(pool, fixed, setup, "setting"), undefined);
});

test("a shared seed replays a locked redraw followed by several individual rerolls", () => {
    const locks = { heroes: ["Aird"], monsters: [undefined, "Undead • Horde"] };
    let setup = randomize(pool, defaults, locks, "friday");
    for (const [group, slot] of [["heroes", 2], ["monsters", 1], ["heroes", 2], ["bearer", 0]]) {
        setup = prepareReroll(pool, defaults, setup, group, slot)();
    }
    assert.deepEqual(randomize(pool, defaults, {}, setup.seed), setup);
    assert.equal(setup.heroes[0], "Aird");
});

test("malformed or incompatible seed edits cannot bypass eligibility", () => {
    const locked = randomize(pool, defaults, { heroes: ["Bhoidwood"] });
    const solo = { ...defaults, players: 1, soloAdvice: true };
    assert.throws(() => randomize(pool, solo, {}, locked.seed), /Cannot keep/);
    for (const seed of ["~", "game~x1", "game~h0zzz", "game~h7", "game~t0", "game" + "~h1".repeat(2000)]) {
        assert.throws(() => randomize(pool, defaults, {}, seed), /seed/);
    }
});

test("fixed scenarios and exhausted pools have no reroll action", () => {
    for (const preset of [...scenarios, ...challenges]) {
        assert.equal(prepareReroll(pool, defaults, preset, "heroes", 1), undefined);
    }
    const options = updateSettings(pool, defaults, { sets: ["SS"] });
    const setup = randomize(pool, options);
    assert.equal(prepareReroll(pool, options, setup, "bearer"), undefined);
    assert.equal(prepareReroll(pool, options, setup, "monsters", 2), undefined);
    const next = prepareReroll(pool, options, setup, "heroes", 3)();
    assert.ok(!setup.heroes.includes(next.heroes[3]));
});

test("Starter Set works alone and switches to the full board when a larger base is included", () => {
    const starter = updateSettings(pool, defaults, { sets: ["SS"], players: 1 });
    assert.equal(starter.players, 2);
    assert.equal(starter.board, "Dungeon");
    assert.equal(randomize(pool, starter).bearer, "Wraithlyn, Dragon General");
    assert.throws(() => randomize(pool, { ...starter, players: 1 }));
    assert.throws(() => randomize(pool, { ...starter, method: "Epic Thunderstone" }));
    const mixed = updateSettings(pool, starter, { sets: ["SS", "WC"], players: 1, board: "Wilderness" });
    assert.equal(mixed.players, 1);
    assert.equal(randomize(pool, mixed).board, "Wilderness");
});

test("Numenera can draw or specify a setting alongside its treasure", () => {
    const options = updateSettings(pool, defaults, { sets: ["N"], setting: "Random" });
    const { settings } = expansionOptions(pool, options);
    assert.equal(settings.length, 6);
    assert.equal(options.treasure, "Draw");
    const random = randomize(pool, options);
    assert.ok(settings.some(card => card.name === random.setting));
    const named = updateSettings(pool, options, { setting: "Amber Monolith", treasure: "Treasure of Numenera" });
    const setup = randomize(pool, named);
    assert.equal(setup.setting, named.setting);
    assert.equal(setup.treasure, named.treasure);
    assert.equal(setup.monsters.length, 3);
    const cleared = updateSettings(pool, named, { sets: ["ToR"] });
    assert.equal(cleared.setting, "");
    assert.equal(cleared.treasure, "");
    assert.throws(() => randomize(pool, { ...defaults, setting: named.setting }));
});

test("switching solo games to Numenera resets Nightmare and draws all three monster levels", () => {
    const solo = { ...defaults, players: 1, difficulty: "Nightmare" };
    const easy = updateSettings(pool, solo, { sets: ["N"] });
    assert.equal(easy.difficulty, "Easy");
    const hard = updateSettings(pool, easy, { difficulty: "Hard" });
    assert.equal(hard.difficulty, "Hard");
    assert.deepEqual(levels(randomize(pool, hard)), [1, 2, 3]);
    assert.equal(updateSettings(pool, hard, { sets: ["ToR"] }).difficulty, "Solo Play");
});

test("Worlds Collide and Into the Abyss Guardians can be selected without Root of Corruption", () => {
    const options = updateSettings(pool, defaults, { sets: ["WC", "ItA"], guardian: "Guardian of Revenge" });
    const names = expansionOptions(pool, options).guardians.map(card => card.name);
    assert.deepEqual(names.sort(), ["Dark Champion", "Guardian of Revenge", "Guardian of Strength", "Guardian of Virulence"]);
    assert.equal(randomize(pool, options).guardian, "Guardian of Revenge");
    assert.equal(updateSettings(pool, options, { sets: ["WC"] }).guardian, "");
    assert.equal(updateSettings(pool, options, { method: "4-4-4" }).guardian, "");
    assert.throws(() => randomize(pool, { ...defaults, guardian: "Dark Champion" }));
});

test("infeasible draws terminate and only unrestricted methods allow repeated levels or full rows", () => {
    const singleLevel = pool.filter(card => card.type !== "Monsters" || card.level === 2);
    assert.throws(() => randomize(singleLevel, defaults), /monster groups/);
    assert.deepEqual(levels(randomize(singleLevel, { ...defaults, method: "Random Dungeon" })), [2, 2, 2]);
    const weapons = pool.filter(card => card.type !== "Village" || card.slot === "Weapon");
    const options = { ...defaults, sets: allSets };
    assert.throws(() => randomize(weapons, options), /village stacks/);
    assert.equal(randomize(weapons, { ...options, unrestricted: true }).village.length, 8);
});

test("Nightmare uses levels 2 and 3 and the solo advice filter is optional", () => {
    const options = { ...defaults, players: 1, sets: allSets, difficulty: "Nightmare", soloAdvice: true };
    for (let i = 0; i < 30; i++) {
        const setup = randomize(pool, options);
        assert.deepEqual([...new Set(levels(setup))], [2, 3]);
        for (const name of [...setup.heroes, ...setup.village]) assert.notEqual(lookup(name).solo, false, name);
    }
    const limited = pool.filter(card => card.type !== "Heroes" || scenarios[0].heroes.includes(card.name));
    assert.ok(randomize(limited, { ...options, soloAdvice: false }).heroes.includes("Bhoidwood"));
});

test("treasures leave all three group slots available and a Guardian cannot be the Bearer", () => {
    const options = updateSettings(pool, defaults, { sets: allSets, setting: "Random" });
    const setup = randomize(pool, { ...options, guardian: "Goron Singlemind" }, {}, "caverns2");
    assert.equal(setup.treasure, "Treasures of Caligin");
    assert.deepEqual(levels(setup), [1, 2, 3]);
    assert.notEqual(setup.bearer, setup.guardian);
    const cleared = updateSettings(pool, { ...options, guardian: "Archdruid" }, { sets: ["ToR"] });
    assert.equal(cleared.guardian, "");
    assert.equal(cleared.treasure, "");
});

test("Siege requires Root and 3–5 players and uses two groups per level with a Guardian", () => {
    for (const players of [3, 4, 5]) {
        const options = updateSettings(pool, defaults, { players, sets: allSets, method: "Siege" });
        const setup = randomize(pool, options);
        assert.equal(setup.board, "Dungeon");
        assert.deepEqual(levels(setup), [1, 1, 2, 2, 3, 3]);
        assert.equal(setup.guardian, "Archdruid");
        assert.ok(!setup.bearer && !setup.treasure);
    }
    assert.throws(() => randomize(pool, { ...defaults, sets: allSets, method: "Siege" }));
    assert.throws(() => randomize(pool, { ...defaults, players: 3, method: "Siege" }));
});

test("4-4-4 uses each level and Epic skips all three randomizer decks", () => {
    assert.deepEqual(levels(randomize(pool, { ...defaults, method: "4-4-4" })), [1, 2, 3]);
    const epic = randomize(pool, { ...defaults, method: "Epic Thunderstone" });
    assert.ok(epic.bearer);
    assert.deepEqual([...epic.monsters, ...epic.heroes, ...epic.village], []);
});
