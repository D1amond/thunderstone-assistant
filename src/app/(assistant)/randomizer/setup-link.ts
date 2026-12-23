import scenarios from "../../../../public/game-setups.json" with { type: "json" };
import { challenges } from "./challenges.ts";
import { defaults, randomize, restorePreferences, type Pool, type Settings, type Setup } from "./setup.ts";

// Only the player count carries over to printed scenarios and challenges.
// Random draws include the complete replay seed, including locks and rerolls.
function parameters(setup: Setup, options: Settings) {
    const params = new URLSearchParams({ setup: "1", players: String(options.players) });
    if (setup.source) {
        params.set("preset", setup.name);
    } else {
        if (!setup.seed) throw new Error("Missing setup seed.");
        params.set("seed", setup.seed);
        params.set("sets", options.sets.join(","));
        for (const key of ["board", "method", "difficulty", "soloAdvice", "unrestricted", "treasure", "guardian", "setting"] as const) {
            if (options[key] !== defaults[key]) params.set(key, String(options[key]));
        }
    }
    return params;
}

export function setupLink(href: string, setup: Setup, options: Settings) {
    // Preserve the deployment path, including the repository prefix on GitHub Pages.
    const url = new URL(href);
    url.search = "";
    url.hash = parameters(setup, options).toString();
    return url.href;
}

export function readSetupLink(hash: string, pool: Pool) {
    const params = new URLSearchParams(hash.slice(1));
    const players = Number(params.get("players"));
    if (params.get("setup") !== "1" || !Number.isInteger(players) || players < 1 || players > 5) return;

    let setup: Setup;
    let options: Settings;
    if (params.has("preset")) {
        const preset = [...scenarios, ...challenges].find(item => item.name === params.get("preset"));
        if (!preset) return;
        setup = preset;
        options = { ...defaults, players };
    } else {
        const seed = params.get("seed");
        if (!seed?.trim() || !params.has("sets")) return;
        options = restorePreferences(pool, { options: {
            ...defaults, ...Object.fromEntries(params), players,
            sets: params.get("sets")?.split(","),
            soloAdvice: params.get("soloAdvice") === "true",
            unrestricted: params.get("unrestricted") === "true",
        } }).options;
        try {
            setup = randomize(pool, options, {}, seed);
        } catch {
            return;
        }
    }

    // Preference recovery may repair stale options. Reject those links instead
    // of silently opening a different game. Parameter order is immaterial.
    const expected = parameters(setup, options);
    expected.sort();
    params.sort();
    if (params.toString() !== expected.toString()) return;
    return { setup, options };
}
