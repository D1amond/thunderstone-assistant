import type { CardLocks, Pool, RerollGroup } from "./setup";

export function generateSeed() {
    return crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0");
}

// Hash the text with FNV-1a, then use a fresh Mulberry32 stream for each draw.
// Integer operations keep the sequence identical across browsers.
export function seededRandom(seed: string) {
    let state = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
        state = Math.imul(state ^ seed.charCodeAt(i), 0x01000193);
    }
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let n = Math.imul(state ^ (state >>> 15), state | 1);
        n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
        return ((n ^ (n >>> 14)) >>> 0) / 0x100000000;
    };
}

// A plain seed needs no extra data. A locked redraw adds the original slot
// and catalog index (e.g. ~h0a). A later reroll needs only the slot (~h0).
const lockGroups = ["heroes", "village", "monsters"] as const;
const groups = [...lockGroups, "bearer", "setting", "treasure"] as const;
// Bound the amount of work a pasted replay can trigger. Never truncate a seed.
const maxSeedLength = 4096;

export function rerollSeed(seed: string, group: RerollGroup, index: number) {
    const next = `${seed}~${group[0]}${index}`;
    return next.length <= maxSeedLength ? next : undefined;
}

export function drawSeed(pool: Pool, input: string, locks: CardLocks) {
    const seed = input.trim() || generateSeed();
    if (seed.length > maxSeedLength) throw new Error(`Use a seed of at most ${maxSeedLength} characters.`);
    const [base, ...steps] = seed.split("~");
    const pinned: Partial<Record<keyof CardLocks, string[]>> = {};
    const rerolls: { group: RerollGroup; index: number }[] = [];
    let initial = base;

    function pin(group: keyof CardLocks, index: number, card: number) {
        const slots = pinned[group] ??= [];
        if (!pool[card] || slots[index] || rerolls.length) throw new Error("Check the locked cards in the seed.");
        slots[index] = pool[card].name;
        initial += `~${group[0]}${index}${card.toString(36)}`;
    }

    if (!base) throw new Error("Enter a seed before ~.");
    for (const step of steps) {
        if (!/^[a-z][0-7][0-9a-z]*$/.test(step)) throw new Error("Check the seed after ~.");
        const index = Number(step[1]);
        if (step.length === 2) {
            const group = groups.find(name => name[0] === step[0]);
            if (!group) throw new Error("Unknown reroll in the seed.");
            rerolls.push({ group, index });
        } else {
            const group = lockGroups.find(name => name[0] === step[0]);
            if (!group) throw new Error("Unknown lock in the seed.");
            pin(group, index, parseInt(step.slice(2), 36));
        }
    }
    for (const group of lockGroups) {
        locks[group]?.forEach((name, index) => {
            if (!name || pinned[group]?.[index] === name) return;
            const card = pool.findIndex(entry => entry.name === name);
            if (card < 0 || index > 7) throw new Error(`Cannot keep ${name} in this setup.`);
            pin(group, index, card);
        });
    }
    if (initial.length > maxSeedLength) throw new Error("The seed is too long to include these locks.");
    return { base, initial, locks: pinned, rerolls };
}
