import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { challenges } from "../src/app/(assistant)/randomizer/challenges.ts";
import {
    buildPool, defaults, prepareReroll, randomize, setupSheet, updateSettings,
} from "../src/app/(assistant)/randomizer/setup.ts";
import { tableCards } from "../src/app/(assistant)/randomizer/table-cards.ts";

const pool = buildPool(catalog);
const checklist = (setup, options = defaults) => tableCards(setupSheet(pool, setup, options));
const names = items => items.map(item => item.name);
const copies = items => items.map(item => item.copies);

test("each fixed setup lists its own selections and side decks once, regardless of the active method", () => {
    const options = { ...defaults, method: "Epic Thunderstone", sets: ["N"], setting: "Random" };
    for (const setup of [...scenarios, ...challenges]) {
        const cards = checklist(setup, options);
        assert.deepEqual(names(cards.heroes), setup.heroes);
        assert.deepEqual(names(cards.village), setup.village);
        assert.deepEqual(names(cards.extras), [setup.bearer, setup.guardian, setup.treasure].filter(Boolean));
        assert.ok(cards.extras.every(card => !card.group));
        const monsters = cards.monsters.slice(0, setup.monsters.length);
        assert.deepEqual(names(monsters).sort(), [...setup.monsters].sort());
        for (const card of monsters) assert.equal(setup.monsters[card.index], card.name);
        const sideDecks = setup.monsters.includes("Summoner • Old World") ? ["Thralls"]
            : setup.monsters.some(name => /Horde|Soulstolen/.test(name)) ? ["Soulstolen"] : [];
        assert.deepEqual(names(cards.monsters.slice(monsters.length)), sideDecks);
        const selected = [...cards.heroes, ...cards.village, ...cards.monsters, ...cards.extras];
        assert.ok(selected.every(card => setup.sets.includes(card.set)));
        assert.equal(cards.names.size, selected.length + cards.supplies.length);
    }
});

test("retrieval totals include each starting deck and the village supply of the chosen base", () => {
    for (const [sets, totals] of [
        [["ToR"], [45, 25, 25, 10]],
        [["SS"], [30, 10, 10, 10]],
        [["N"], [45, 20, 15, 10]],
        [["WC"], [45, 20, 15, 10]],
        [["WC", "ToR"], [45, 25, 25, 10]],
    ]) {
        const options = updateSettings(pool, defaults, { players: 5, sets });
        const cards = checklist(randomize(pool, options), options);
        assert.deepEqual(copies(cards.supplies.slice(0, 4)), totals);
        assert.equal(cards.names.has("Familiar deck"), sets.includes("ToR"));
        assert.equal(cards.names.has("Disease"), !sets.includes("ToR") && !sets.includes("N"));
    }
});

test("reduced solo stacks use the active difficulty only for random setups", () => {
    for (const difficulty of ["Warrior", "Nightmare"]) {
        const options = { ...defaults, players: 1, difficulty };
        const solo = checklist(randomize(pool, options), options);
        assert.ok(solo.heroes.every(card => card.copies === 6));
        assert.ok(solo.village.every(card => card.copies === 4));
        const fixed = checklist(scenarios[0], options);
        assert.ok(fixed.heroes.every(card => card.copies === 12));
        assert.ok(fixed.village.every(card => card.copies === 8));
        assert.deepEqual(copies(fixed.supplies.slice(0, 4)), [9, 5, 5, 2]);
    }
});

test("mixed selections keep their box labels and special stack sizes", () => {
    const options = updateSettings(pool, defaults, {
        sets: ["N", "WC", "ItA"], setting: "Random", treasure: "Treasure of Numenera", guardian: "Dark Champion",
    });
    const setup = randomize(pool, options, {
        heroes: ["Isri"], village: ["Unstable Crystals"], monsters: ["Abyssal • Horde"],
    });
    const cards = checklist(setup, options);
    assert.equal(cards.heroes[0].copies, 14);
    assert.equal(cards.village[0].copies, 16);
    assert.equal(cards.monsters.find(card => card.name === "Doomspawn").set, "ItA");
    assert.deepEqual(names(cards.extras), [setup.bearer, setup.guardian, setup.treasure, setup.setting]);
    assert.deepEqual(cards.extras.slice(1).map(card => card.set), ["WC", "N", "N"]);
});

test("Epic lists categories and Siege lists six groups and a Guardian", () => {
    const epic = { ...defaults, method: "Epic Thunderstone", players: 3 };
    const cards = checklist(randomize(pool, epic), epic);
    assert.deepEqual(names(cards.heroes), ["All level 1 heroes"]);
    assert.deepEqual(copies(cards.monsters), [12, 10, 10]);
    assert.deepEqual(names(cards.village), ["Weapons", "Items", "Spells", "Villagers"]);
    assert.equal(cards.extras.length, 1);
    const siege = updateSettings(pool, defaults, { sets: ["ToR", "RoC"], method: "Siege", players: 3 });
    const setup = randomize(pool, siege);
    const siegeCards = checklist(setup, siege);
    assert.deepEqual(siegeCards.monsters.slice(0, 6).map(card => card.level), [1, 1, 2, 2, 3, 3]);
    assert.deepEqual(names(siegeCards.extras), [setup.guardian]);
});

test("a single reroll drops the replaced group and its side deck from the checked items", () => {
    const setup = randomize(pool, defaults, { monsters: [undefined, "Undead • Horde"] });
    const first = checklist(setup);
    const horde = first.monsters[0];
    assert.equal(horde.index, 1);
    const next = prepareReroll(pool, defaults, setup, "monsters", horde.index)();
    const updated = checklist(next);
    const retrieved = [horde.name, "Soulstolen", setup.heroes[0], setup.bearer];
    assert.deepEqual(retrieved.filter(name => updated.names.has(name)), [setup.heroes[0], setup.bearer]);
    assert.ok(!first.names.has(next.monsters[horde.index]));
});
