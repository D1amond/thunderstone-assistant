import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import { createLocalStore } from "../src/app/(assistant)/local-data.ts";
import {
    applyCollection, buildPool, defaults, randomize, restorePreferences, updateSettings,
} from "../src/app/(assistant)/randomizer/setup.ts";

const pool = buildPool(catalog);
const initial = { owned: [], options: defaults };
const open = storage => createLocalStore("preferences", initial, data => restorePreferences(pool, data), storage);

test("a reload restores ownership separately from the boxes and settings for the next game", () => {
    const data = new Map();
    const storage = () => ({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) });
    const store = open(storage);
    const owned = ["ToR", "CoB", "RoC"];
    const { options } = applyCollection(pool, owned);
    assert.deepEqual(options.sets, owned);
    const game = updateSettings(pool, options, {
        sets: ["ToR", "CoB"], players: 1, board: "Dungeon", difficulty: "Nightmare",
        soloAdvice: true, method: "Random Dungeon", unrestricted: true, treasure: "",
    });
    store.save({ owned, options: game });
    const reloaded = open(storage);
    assert.deepEqual(reloaded.getServerSnapshot().value, initial);
    const snapshot = reloaded.getSnapshot();
    assert.equal(snapshot, reloaded.getSnapshot());
    assert.deepEqual(snapshot, { value: { owned, options: game }, temporary: false });
    assert.deepEqual(randomize(pool, snapshot.value.options).sets, ["ToR", "CoB"]);
    assert.deepEqual(applyCollection(pool, snapshot.value.owned).options, options);
});

test("collection edits apply set-dependent rules without changing unrelated preferences", () => {
    const siege = updateSettings(pool, defaults, { sets: ["ToR", "RoC"], players: 4, method: "Siege" });
    const starter = applyCollection(pool, ["SS"], siege);
    assert.equal(starter.options.method, "Standard");
    assert.equal(starter.options.guardian, "");
    assert.equal(starter.options.players, 4);
    assert.equal(starter.options.board, "Dungeon");
    const expansions = applyCollection(pool, ["CoB"], starter.options);
    assert.deepEqual(expansions.owned, ["CoB"]);
    assert.throws(() => randomize(pool, expansions.options), /base set/);
    assert.deepEqual(applyCollection(pool, []), initial);
});

test("stale or malformed settings fall back to supported choices while retaining valid ownership", () => {
    assert.deepEqual(restorePreferences(pool, null), initial);
    const preferences = restorePreferences(pool, {
        owned: ["SS", "retired", null, "SS"],
        options: { sets: ["missing"], players: 9, board: "unknown", method: "invalid", soloAdvice: "yes",
            unrestricted: 1, difficulty: [], guardian: "Archdruid", setting: "Random", treasure: "Draw" },
    });
    assert.deepEqual(preferences, applyCollection(pool, ["SS"]));
    assert.deepEqual(restorePreferences(pool, { owned: ["N"], options: { sets: [] } }).options.sets, []);
    const corrupted = open(() => ({ getItem: () => "{", setItem: () => assert.fail("Unexpected write") }));
    assert.deepEqual(corrupted.getSnapshot().value, initial);
});

test("blocked storage and failed writes keep edits usable in memory", () => {
    const denied = () => { throw new Error("Storage unavailable"); };
    const store = open(denied);
    assert.equal(store.getSnapshot().temporary, true);
    const owned = applyCollection(pool, ["WC", "ItA"]);
    let notifications = 0;
    const unsubscribe = store.subscribe(() => notifications++);
    store.save(owned);
    assert.deepEqual(store.getSnapshot(), { value: owned, temporary: true });
    unsubscribe();
    store.save(initial);
    assert.equal(notifications, 1);

    const full = open(() => ({ getItem: () => JSON.stringify(initial), setItem: denied }));
    assert.equal(full.getSnapshot().temporary, false);
    full.save(owned);
    assert.deepEqual(full.getSnapshot(), { value: owned, temporary: true });
});
