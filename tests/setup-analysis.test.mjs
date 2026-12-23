import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../public/cards.json" with { type: "json" };
import scenarios from "../public/game-setups.json" with { type: "json" };
import { challenges } from "../src/app/(assistant)/randomizer/challenges.ts";
import {
    buildPool, defaults, prepareReroll, randomize, setupSheet, updateSettings,
} from "../src/app/(assistant)/randomizer/setup.ts";
import { analyzeSetup } from "../src/app/(assistant)/randomizer/setup-analysis.ts";
import { readSetupLink, setupLink } from "../src/app/(assistant)/randomizer/setup-link.ts";

const pool = buildPool(catalog);
const analyze = (setup, options = defaults) => analyzeSetup(setupSheet(pool, setup, options));
const preset = name => scenarios.find(setup => setup.name === name);

test("the first game counts each level 1 hero or village stack once and ignores unrelated settings", () => {
    const setup = preset("First Game Setup");
    const result = analyze(setup);
    assert.equal(result.rating, "Easy");
    assert.deepEqual(result.warnings, []);
    assert.deepEqual(result.light, ["Thundermage", "Moonstone", "Summon Storm"]);
    assert.deepEqual(result.magic, ["Thundermage", "Snakehead Flail", "Summon Storm"]);
    assert.deepEqual(analyze(setup, { ...defaults, method: "Epic Thunderstone", board: "Dungeon",
        players: 1, difficulty: "Nightmare", sets: ["WC"] }), result);
});

test("a reroll can resolve both shortages and a shared link reproduces the new estimate", () => {
    const setup = randomize(pool, defaults, {}, "75");
    const before = analyze(setup);
    assert.equal(before.rating, "Hard");
    assert.deepEqual(before.magic, []);
    assert.match(before.warnings.join(" "), /Filigree Amulet.*Torches.*Magic Attack/);
    const next = prepareReroll(pool, defaults, setup, "heroes", 3)();
    const after = analyze(next);
    assert.equal(after.rating, "Moderate");
    assert.deepEqual(after.light, ["Thundermage", "Filigree Amulet"]);
    assert.deepEqual(after.magic, ["Thundermage"]);
    assert.deepEqual(after.warnings, []);
    const url = new URL(setupLink("https://example.com", next, defaults));
    const shared = readSetupLink(url.hash, pool);
    assert.deepEqual(analyze(shared.setup, shared.options), after);
    assert.deepEqual(analyze(setup), before);
});

test("Magic Attack requirements and Physical immunity increase risk, unlike Magic immunity or Trophies", () => {
    const options = updateSettings(pool, defaults, { sets: ["ToR", "CoB"], board: "Dungeon" });
    const setup = randomize(pool, options, {}, "3");
    const result = analyze(setup, options);
    assert.equal(result.rating, "Expert");
    assert.deepEqual(result.light, []);
    assert.deepEqual(result.magic, []);
    assert.match(result.warnings.join(" "), /Light.*Torches.*Legion Sorcerer requires Magic Attack/);
    const one = randomize(pool, options, {}, "9");
    assert.match(analyze(one, options).warnings.join(" "), /Legion Sorcerer requires Magic Attack.*Patternmage/);
    const mixed = { ...one, sets: ["ToR", "CoB", "ItA", "WC", "RoC"] };
    const against = group => analyze({ ...mixed, monsters: [group, "Undead • Skeleton", "Burnmarked • Fire"] });
    assert.match(against("Elemental • Pain").warnings.join(" "), /Shadow Torment ignores Physical Attack/);
    assert.doesNotMatch(against("Undead • Spectral").warnings.join(" "), /Magic Attack/);
    assert.doesNotMatch(against("Undead • Lich").warnings.join(" "), /Magic Attack/);
    for (const role of ["bearer", "guardian"]) {
        assert.match(analyze({ ...mixed, [role]: "Mowtil, Djinni Lich" }).warnings.join(" "), /Mowtil/);
    }
});

test("village Light cannot cover Iblis when the heroes lack Light", () => {
    const setup = preset("Tower of Contempt");
    assert.doesNotMatch(analyze(setup).warnings.join(" "), /Iblis/);
    const changed = { ...setup, heroes: setup.heroes.with(3, "Aird") };
    assert.deepEqual(analyze(changed).light, ["Dancing Sword"]);
    assert.match(analyze(changed).warnings.join(" "), /Iblis.*heroes/);
});

test("conditional sources need compatible stacks and higher levels do not count as early resources", () => {
    const setup = {
        ...scenarios[0], sets: catalog.map(set => set.abbr),
        heroes: ["Harruli", "Honormain", "Chalice", "Spellsword"],
        village: ["Chemical Injector", "Chalice Mace", "Frost Giant Axe", "Augmentation Amulet",
            "Pike", "Innkeeper", "Bounty Hunter", "Veteran Trainer"],
    };
    assert.deepEqual(analyze(setup).light, ["Chemical Injector", "Chalice Mace", "Augmentation Amulet"]);
    assert.deepEqual(analyze(setup).magic, ["Spellsword"]);
    const changed = { ...setup, heroes: ["Harruli", "Strong", "Criochan", "Aird"] };
    assert.deepEqual(analyze(changed).light, ["Chemical Injector"]);
    assert.deepEqual(analyze(changed).magic, []);
    const spell = analyze({ ...changed, village: ["Force Blast", "Tincture of Victims", "Ray Emitter", ...setup.village.slice(3)] });
    assert.deepEqual(spell.light, ["Force Blast"]);
    assert.deepEqual(spell.magic, ["Harruli", "Force Blast", "Tincture of Victims"]);
    assert.match(analyze(preset("Hard Choices")).warnings.join(" "), /Minion of Horror/);
});

test("board, solo mode and monster mix matter, and Siege has two groups per level", () => {
    const setup = randomize(pool, defaults, {}, "1");
    assert.equal(analyze(setup).rating, "Easy");
    assert.equal(analyze({ ...setup, board: "Dungeon" }).rating, "Moderate");
    assert.equal(analyze(setup, { ...defaults, players: 1, difficulty: "Warrior" }).rating, "Moderate");
    assert.match(analyze(preset("Tower of Contempt")).warnings.join(" "), /no level 1/);
    const siege = updateSettings(pool, defaults, { sets: ["ToR", "RoC"], method: "Siege", players: 3 });
    const result = analyze(randomize(pool, siege, {}, "walls"), siege);
    assert.doesNotMatch(result.warnings.join(" "), /level 3/);
    assert.deepEqual(result.factors, ["Dungeon Darkness", "a Guardian"]);
});

test("chapter ratings stay intact and Epic's physical shuffle never produces false shortages", () => {
    for (const chapter of challenges) assert.equal(analyze(chapter).rating, chapter.challenge.difficulty);
    assert.match(analyze(challenges.at(-1)).warnings.join(" "), /Light/);
    const options = { ...defaults, method: "Epic Thunderstone" };
    const setup = randomize(pool, options, {}, "epic");
    assert.deepEqual(analyze(setup, options), { rating: "Variable", warnings: [] });
});
