export const topics = [
    "Turns & actions", "Combat", "Setup", "Scoring", "Special cards", "Card rulings",
    "Solo play", "Variants", "Other sets", "Siege", "Glossary",
] as const;
export type Topic = typeof topics[number];

export type Rule = {
    topic: Topic;
    title: string;
    body: string;
    source: string;
    note?: [label: "Errata" | "Interpretation" | "House rule" | "Open question" | "Advice" | "Community reference", text: string];
};

function normalize(text: string) {
    return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        .replace(/['’‘]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
        .replace(/\btrophies\b/g, "trophy").replace(/\bplayers\b/g, "player");
}

// Index the same text readers see, including the sources and the scope of each clarification.
export function indexRules(rules: Rule[]) {
    return rules.map(rule => ({
        rule,
        title: normalize(rule.title),
        text: normalize([rule.topic, rule.title, rule.body, ...(rule.note ?? []), rule.source].join(" ")),
    }));
}

export function searchRules(index: ReturnType<typeof indexRules>, query: string, clarificationsOnly = false) {
    const phrase = normalize(query).replace(/^(?:how many|how (?:can|do) i|what is) /, "");
    // Match word prefixes, keeping number sequences like 4-4-4 and 1–5 together.
    const words = phrase.match(/\d+(?: \d+)+|\S+/g) ?? [];
    const prefixes = words.map(word => " " + word + (/^\d/.test(word) ? " " : ""));
    const matches = [];
    for (const { rule, title, text } of index) {
        if (clarificationsOnly && rule.topic !== "Card rulings" && !rule.note) continue;
        if (!prefixes.every(prefix => (" " + text + " ").includes(prefix))) continue;

        // Keep the reading order for browsing and equally relevant hits.
        let score = 0;
        if (phrase) {
            if (title === phrase) score = 5;
            else if (title.startsWith(phrase)) score = 4;
            else if (title.includes(phrase)) score = 3;
            else {
                const inTitle = prefixes.filter(prefix => (" " + title + " ").includes(prefix));
                score = inTitle.length / words.length + (text.includes(phrase) ? 1 : 0);
            }
        }
        matches.push({ rule, score });
    }
    return matches.sort((a, b) => b.score - a.score).map(match => match.rule);
}
