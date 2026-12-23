import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { challenges } from "../src/app/(assistant)/randomizer/challenges.ts";
import { boardLayout } from "../src/app/(assistant)/randomizer/board-layout.ts";
import { buildPool, defaults, randomize, setupSheet, updateSettings } from "../src/app/(assistant)/randomizer/setup.ts";
import { tableCards } from "../src/app/(assistant)/randomizer/table-cards.ts";

const pool = buildPool(catalog);
const names = items => items.map(card => card.name);

function layout(options, setup = randomize(pool, options)) {
    const sheet = setupSheet(pool, setup, options);
    const cards = tableCards(sheet);
    const board = boardLayout(sheet, cards);
    const displayed = [
        ...board.rows.flat().map(slot => slot.card), ...board.overflow, ...board.dungeon,
        ...board.beside, board.curses, board.familiars,
    ].filter(Boolean);
    assert.deepEqual(new Set(names(displayed)), cards.names, setup.name);
    if (sheet.method !== "Epic Thunderstone") assert.equal(displayed.length, cards.names.size);
    return { ...board, sheet };
}

test("the first game reserves basic stacks and leaves unused printed spaces visible", () => {
    const { rows, sheet, curses, familiars } = layout(defaults, scenarios[0]);
    assert.equal(sheet.ranks, 4);
    assert.deepEqual(rows.map(row => row.map(slot => slot.card?.name)), [
        ["Regular", "Bhoidwood", "Criochan", "Drua", "Thundermage"],
        ["Longspear", "Falcon Arbalest", "Snakehead Flail", undefined],
        ["Torch", "King Caelan's Writ", "Moonstone"],
        ["Mass Teleport", "Summon Storm", undefined],
        ["Battle-scarred Soldier", "Bounty Hunter", undefined],
    ]);
    assert.deepEqual(rows.slice(0, 3).map(row => row[0].card.copies), [6, 6, 6]);
    assert.equal(curses.name, "Curse deck");
    assert.equal(familiars.name, "Familiar deck");
});

test("printed and challenge boards ignore unrelated game settings and separate side decks", () => {
    const options = { ...defaults, sets: ["RoC", "WC"], players: 4, method: "Siege" };
    for (const setup of [...scenarios, ...challenges]) {
        const { sheet, dungeon, beside, overflow } = layout(options, setup);
        assert.equal(sheet.files, 0);
        assert.equal(sheet.ranks, setup.board === "Wilderness" ? 4 : 3);
        assert.deepEqual(overflow, []);
        assert.deepEqual(names(dungeon).sort(), [
            ...setup.monsters, setup.bearer, setup.treasure, setup.guardian,
        ].filter(Boolean).sort());
        if (setup.name === "Ichor Pit") assert.ok(names(beside).includes("Soulstolen"));
        if (setup.name === "Monster Problems") assert.ok(names(beside).includes("Thralls"));
    }
});

test("solo opening and village stock follow the board, edition and difficulty", () => {
    for (const difficulty of ["Solo Play", "Warrior", "Nightmare"]) {
        const { sheet, rows } = layout({ ...defaults, players: 1, board: "Dungeon", difficulty });
        assert.equal(sheet.ranks, 3);
        assert.equal(sheet.emptyHall, difficulty === "Solo Play");
        assert.equal(rows[0][1].card.copies, sheet.emptyHall ? 12 : 6);
    }
    const numenera = layout(updateSettings(pool, defaults, { sets: ["N"], players: 1, setting: "Random" }));
    assert.ok(numenera.sheet.emptyHall);
    assert.ok(names(numenera.beside).includes(numenera.sheet.setup.setting));
    assert.deepEqual(numenera.rows.slice(0, 3).map(row => row[0].card.copies), [3, 2, 1]);
    assert.ok(!numenera.curses && !numenera.familiars);
});

test("Epic divides each mixed category and Siege covers the hall with the right number of files", () => {
    const epic = layout({ ...defaults, method: "Epic Thunderstone" });
    assert.deepEqual(epic.rows.map(row => row.filter(slot => slot.label).length), [4, 3, 2, 2, 2]);
    assert.match(epic.opening, /level 1/);
    assert.match(layout({ ...defaults, method: "4-4-4" }).opening, /level 1/);
    for (const players of [3, 4, 5]) {
        const options = updateSettings(pool, defaults, { sets: ["ToR", "RoC"], method: "Siege", players });
        const siege = layout(options);
        assert.equal(siege.sheet.files, players === 3 ? 4 : 5);
        assert.match(siege.opening, /face down in rank 3/);
        assert.ok(names(siege.dungeon).includes(siege.sheet.setup.guardian));
    }
});

test("Starter uses two rows of four village cards and no village stock", () => {
    const starter = layout(updateSettings(pool, defaults, { sets: ["SS"] }));
    assert.deepEqual(starter.rows.map(row => row.length), [4, 4, 4]);
    assert.match(starter.opening, /Bestial/);
    assert.ok(names(starter.beside).includes("Regular"));
});

test("unrestricted draws show excess cards beside the board without changing their type", () => {
    const options = { ...defaults, sets: ["ToR", "CoB", "RoC"], unrestricted: true };
    const weapons = pool.filter(card => options.sets.includes(card.set) && card.type === "Village" && card.slot === "Weapon");
    const village = names(weapons.slice(0, 8));
    const setup = randomize(pool, options, { village });
    const board = layout(options, setup);
    assert.deepEqual(names(board.overflow), village.slice(3));
    assert.deepEqual(setup.village, village);
    assert.equal(board.rows[1].length, 4);
});
