import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { challenges } from "../src/app/(assistant)/randomizer/challenges.ts";
import {
    buildPool, defaults, prepareReroll, randomize, setupSheet, updateSettings,
} from "../src/app/(assistant)/randomizer/setup.ts";
import { readSetupLink, setupLink } from "../src/app/(assistant)/randomizer/setup-link.ts";

const pool = buildPool(catalog);
const allSets = catalog.map(set => set.abbr);
const base = "https://example.com/thunderstone-assistant/";

function reopen(setup, options) {
    const url = new URL(setupLink(base, setup, options));
    return readSetupLink(url.hash, pool);
}

test("links preserve the deployment path and escape user seeds without copying unrelated URL data", () => {
    const setup = randomize(pool, defaults, {}, "Café + 50% & #game=🎲");
    for (const root of [base, "http://localhost:3000/"]) {
        const link = setupLink(root + "?campaign=old#setup=1&players=5", setup, defaults);
        assert.ok(link.startsWith(root + "#setup="));
        const shared = readSetupLink(new URL(link).hash, pool);
        assert.deepEqual(shared, { setup, options: defaults });
        assert.equal(setupLink(link, shared.setup, shared.options), link);
    }
});

test("shared random setups reproduce settings, extras, lock results and subsequent rerolls", () => {
    for (const changes of [
        { setting: "Random", guardian: "Belac" },
        { players: 1, difficulty: "Nightmare", soloAdvice: true, treasure: "" },
        { sets: ["N"], players: 1, difficulty: "Hard", setting: "Amber Monolith", treasure: "Treasure of Numenera" },
        { method: "Random Dungeon", unrestricted: true, board: "Dungeon" },
        { method: "4-4-4", players: 3 },
        { method: "Epic Thunderstone", setting: "Random" },
        { method: "Siege", players: 4 },
        { sets: ["SS"] },
    ]) {
        const options = updateSettings(pool, defaults, { sets: allSets, ...changes });
        const first = randomize(pool, options, {}, "caverns2");
        assert.deepEqual(reopen(first, options), { setup: first, options });
        const locked = first.heroes.length
            ? randomize(pool, options, { heroes: [first.heroes[0]], monsters: first.monsters.slice(0, 1) }, "next")
            : first;
        const reroll = prepareReroll(pool, options, locked, first.heroes.length ? "village" : "bearer");
        const changed = reroll();
        assert.deepEqual(reopen(changed, options), { setup: changed, options });
        assert.notEqual(setupLink(base, changed, options), setupLink(base, first, options));
    }
});

test("official setups and challenges share only the preset and player count", () => {
    const options = updateSettings(pool, defaults, { sets: allSets, players: 5, method: "Siege" });
    for (const preset of [...scenarios, ...challenges]) {
        const shared = reopen(preset, options);
        assert.deepEqual(shared.setup, preset);
        assert.deepEqual(shared.options, { ...defaults, players: 5 });
        assert.deepEqual(setupSheet(pool, shared.setup, shared.options), setupSheet(pool, preset, options));
        assert.equal(setupLink(base, preset, options), setupLink(base, preset, shared.options));
    }
});

test("invalid, incomplete or incompatible links never silently select a different game", () => {
    for (const hash of [
        "", "#other", "#setup=2&players=3&preset=First+Game+Setup", "#setup=1&players=1&preset=Missing",
        "#setup=1&players=0&preset=First+Game+Setup", "#setup=1&players=2&sets=ToR",
        "#setup=1&players=2&seed=+&sets=ToR", "#setup=1&players=2&seed=game~h7&sets=ToR",
        "#setup=1&players=2&seed=game&sets=ToR,Missing", "#setup=1&players=2&seed=game&sets=RoC",
        "#setup=1&players=2&seed=game&sets=ToR&method=Siege", "#setup=1&players=2&seed=game&sets=ToR&players=3",
    ]) {
        assert.equal(readSetupLink(hash, pool), undefined, hash);
    }
});
