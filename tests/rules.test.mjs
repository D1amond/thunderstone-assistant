import assert from "node:assert/strict";
import test from "node:test";
import { readRules } from "../src/app/(assistant)/rules/reference.ts";
import { indexRules, searchRules, topics } from "../src/app/(assistant)/rules/search.ts";

const rules = readRules();
const index = indexRules(rules);
const find = (query, only) => searchRules(index, query, only);

test("the reference has unique, sourced entries for each topic and no raw Markdown links", () => {
    assert.deepEqual([...new Set(rules.map(rule => rule.topic))], topics);
    assert.equal(new Set(rules.map(rule => rule.topic + rule.title)).size, rules.length);
    for (const rule of rules) {
        assert.ok(rule.title && rule.body && rule.source, rule.title);
        assert.doesNotMatch(rule.body, /\.md\b|\]\(|\*\*|\.pdf\b/);
        if (rule.source.includes("Thunderstone Advance: Rules of Play")) {
            assert.match(rule.source, /pp?\. \d+/, rule.title);
        }
    }
    assert.deepEqual(find("   "), rules);
    assert.deepEqual(find("nonexistent ability"), []);
});

test("exact card titles rank first and punctuation, accents and case are normalized", () => {
    const phoenix = find("  PHOENIX  ");
    assert.equal(phoenix[0].title, "Phoenix");
    assert.match(phoenix[0].source, /Caverns of Bane.*p\. 5/);
    assert.ok(phoenix.some(rule => rule.title === "Lesser Phoenix"));
    for (const name of ["King Caelan's Writ", "king caelans writ", "writ CAÉLAN"]) {
        assert.equal(find(name)[0].title, "King Caelan’s Writ");
    }
    assert.equal(find("ranger wilderness map")[0].title, "Ranger’s Wilderness Map");
    assert.equal(find("HOW DO I level up")[0].title, "Level up a hero");
});

test("numbers in setup names stay together and cannot match unrelated page numbers", () => {
    for (const term of ["4-4-4", "4 4 4", "4–4–4"]) {
        assert.deepEqual(find(term).map(rule => rule.title), ["4-4-4 monster setup"]);
    }
    assert.match(find("1-5 players")[0].body, /1–5 players/);
    assert.match(find("level 3 djinni")[0].body, /Djinni • Efreet/);
    assert.equal(find("rank 1").some(rule => rule.title === "Guardian setup and the Bearer"), false);
});

test("titles, rule text, notes and printed sources can be searched together", () => {
    assert.match(find("veteran xp")[0].body, /XP/);
    assert.equal(find("solo score pile")[0].topic, "Solo play");
    assert.equal(find("owl eyes caverns")[0].title, "Owl Eyes and Tuath Banisher");
    assert.match(find("greatsword corruption")[0].source, /Root of Corruption/);
    assert.match(find("Prepare trophy")[0].note[1], /no hand reveal/);
    assert.equal(find("Spoils XP")[0].note[0], "Interpretation");
    assert.equal(find("overrun siege")[0].note[0], "Open question");
    assert.equal(find("Epic 66")[0].note[0], "House rule");
});

test("clarifications keep card rulings and labeled notes without changing the full results", () => {
    const clarifications = find("", true);
    assert.ok(clarifications.every(rule => rule.note || rule.topic === "Card rulings"));
    assert.ok(clarifications.length < rules.length);
    assert.ok(find("Phoenix", true).some(rule => rule.title === "Phoenix"));
    assert.ok(find("Trophies", true).some(rule => rule.note?.[0] === "Errata"));
    assert.deepEqual(find("Starting deck and opening hand", true), []);
    assert.equal(find("Starting deck and opening hand")[0].topic, "Setup");
    assert.deepEqual(find(""), rules);
});
