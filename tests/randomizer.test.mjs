import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { buildPool, catalogName, defaults, randomize, updateSettings } from "../src/app/(assistant)/randomizer/setup.ts";

const pool = buildPool(catalog);
const allSets = ["ToR", "CoB", "RoC"];
const lookup = name => pool.find(card => card.name === catalogName(name));
const levels = setup => setup.monsters.map(name => lookup(name).level).sort();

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

test("standard draws use whole families, one group per level and distinct stacks within board limits", () => {
    for (const sets of [["ToR"], ["ToR", "CoB"], ["ToR", "RoC"], allSets]) {
        for (let i = 0; i < 50; i++) {
            const setup = randomize(pool, { ...defaults, sets, players: i % 5 + 1 });
            assert.equal(new Set(setup.heroes).size, 4);
            assert.equal(new Set(setup.village).size, 8);
            assert.deepEqual(levels(setup), [1, 2, 3]);
            for (const name of [...setup.heroes, ...setup.monsters, ...setup.village, setup.bearer]) {
                assert.ok(sets.includes(lookup(name).set));
            }
            const slots = { Item: 2, Spell: 3, Villager: 3, Weapon: 3 };
            for (const name of setup.village) assert.ok(--slots[lookup(name).slot] >= 0);
        }
    }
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
        assert.ok(!setup.heroes.some(name => ["Bhoidwood", "Deepstrider", "Tuath"].includes(name)));
        assert.ok(!setup.village.includes("Ranger's Wilderness Map"));
    }
    const limited = pool.filter(card => card.type !== "Heroes" || scenarios[0].heroes.includes(card.name));
    assert.ok(randomize(limited, { ...options, soloAdvice: false }).heroes.includes("Bhoidwood"));
});

test("treasures leave all three group slots available and a Guardian cannot be the Bearer", t => {
    // Leave the deck in catalog order, placing the treasure randomizers first.
    t.mock.method(Math, "random", () => 0.99999);
    const ordered = [...pool.filter(card => card.type === "Treasure"), ...pool.filter(card => card.type !== "Treasure")];
    const options = updateSettings(pool, defaults, { sets: allSets });
    const setup = randomize(ordered, { ...options, guardian: "Goron Singlemind" });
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
