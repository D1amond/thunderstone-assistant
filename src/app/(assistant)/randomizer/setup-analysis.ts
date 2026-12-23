import type { CatalogEntry, SetupSheet } from "./setup";

// Catalog prerequisites that can be checked before dealing a hand. Match any
// listed trait. Spellsword can use either a spell or a magic item/weapon.
const lightNeeds: Record<string, string[]> = {
    "Augmentation Amulet": ["Elf"],
    "Chalice Mace": ["Cleric"],
    "Force Blast": ["Wizard"],
    "Ray Emitter": ["Cleric"],
};
const magicNeeds: Record<string, string[]> = {
    Harruli: ["Spell"],
    Spellsword: ["Spell", "Magic"],
};

// Ignore Trophy bonuses, Magic immunity and conditional immunity to both attack types.
function magicObstacle({ name, text = "" }: CatalogEntry) {
    if (/^Magic Attack required/im.test(text)) return `${name} requires Magic Attack.`;
    if (/^Immune to Physical Attack\.$/im.test(text)) return `${name} ignores Physical Attack.`;
    if (/unless Magic Attack is present|without Magic Attack present/i.test(text)) {
        return `${name} weakens attacks without Magic Attack.`;
    }
}

// Reduce the card faces to just the clues needed by the client. The Magic
// keyword on an item or weapon doesn't necessarily grant Magic Attack.
export function stackEffects(type: string, entry: CatalogEntry) {
    if (type === "Heroes" || type === "Village") {
        const card = type === "Heroes" ? entry.cards?.find(card => card.class?.includes("Level1")) : entry;
        const text = card?.text ?? "";
        const traits = ["Elf", "Cleric", "Wizard", "Spell", "Magic"].filter(trait => card?.class?.includes(trait));
        const light = Number(card?.light) > 0 || /Light\s*\+[1-9]/i.test(text);
        const magic = text.split("\n").some(line => !/against/i.test(line) &&
            /Magic Attack\s*(?:\+[1-9]|equal to)|convert all Magic Attack to Physical Attack, or vice versa/i.test(line));
        return light || magic || traits.length ? { light, magic, traits } : undefined;
    }
    if (type === "Monsters" || type === "Thunderstone" || type === "Guardian") {
        const cards = entry.cards ?? [entry];
        const obstacle = cards.map(magicObstacle).find(Boolean);
        const lightTarget = cards.find(({ text = "" }) =>
            /cannot select .* if there is Darkness|suffer Light\s*-[1-9]/i.test(text));
        const heroLight = cards.find(({ text = "" }) => /cancel all Light that is not provided by heroes/i.test(text));
        if (obstacle || lightTarget || heroLight) return { obstacle, lightTarget: lightTarget?.name, heroLight: heroLight?.name };
    }
}

// Play advice only. Use the effective sheet so presets, shared games and rerolls
// all reflect the cards on the table, independent of the player's saved settings.
export function analyzeSetup(sheet: SetupSheet) {
    const { setup, method, monsters, extras, players, difficulty, reducedStacks } = sheet;
    const enemies = [...extras, ...monsters].map(card => card.effects);
    const obstacle = enemies.find(effect => effect?.obstacle)?.obstacle;
    const lightTarget = enemies.find(effect => effect?.lightTarget)?.lightTarget;
    const heroLight = enemies.find(effect => effect?.heroLight)?.heroLight;

    // Epic mixes the physical collection. Only the Bearer is known in advance.
    if (method === "Epic Thunderstone") {
        return {
            rating: "Variable",
            warnings: obstacle ? [obstacle] : [],
        };
    }

    const stacks = [...sheet.heroes, ...sheet.village];
    const traits = new Set(stacks.flatMap(card => card.effects?.traits ?? []));
    function sources(effect: "light" | "magic", needs: Record<string, string[]>) {
        return stacks.filter(({ effects, name }) =>
            effects?.[effect] && (!needs[name] || needs[name].some(trait => traits.has(trait)))
        ).map(card => card.name);
    }
    const light = sources("light", lightNeeds);
    const magic = sources("magic", magicNeeds);
    const warnings: string[] = [];
    const factors: string[] = [];
    if (setup.board === "Dungeon") factors.push("Dungeon Darkness");
    if (setup.guardian) factors.push("a Guardian");
    if (reducedStacks || (players === 1 && difficulty === "Hard")) factors.push(`${difficulty} solo play`);

    // A normal draw has one group per level, or two per level in Siege.
    const levelThree = monsters.filter(card => card.level === 3).length;
    const noLevelOne = !monsters.some(card => card.level === 1);
    const extraLevelThree = levelThree > monsters.length / 3;
    if (noLevelOne) factors.push("no level 1 groups");
    if (extraLevelThree) factors.push("extra level 3 groups");
    if (noLevelOne || extraLevelThree) {
        const mix = noLevelOne ? "There are no level 1 monsters."
            : `${levelThree} of ${monsters.length} monster groups are level 3.`;
        warnings.push(`${mix} Build up your Attack before your first fight.`);
    }

    // Three different Light stacks give players alternatives beyond basic Torches.
    let risk = factors.length + Math.max(0, 3 - light.length);
    if (light.length < 2 || (lightTarget && light.length === 2)) {
        const supply = light.length === 0 ? "No extra Light sources."
            : `Extra Light comes only from ${light.join(" and ")}.`;
        warnings.push(`${supply} Bring Torches for ${lightTarget ?? "deeper ranks"}.`);
        if (lightTarget) risk++;
    }
    if (heroLight && !sheet.heroes.some(hero => light.includes(hero.name))) {
        warnings.push(`${heroLight} cancels Light from everything except heroes. Try fighting near the entrance.`);
        risk++;
    }

    if (magic.length === 0) {
        warnings.push(obstacle
            ? `${obstacle} Check hero upgrades and Trophies.`
            : "No general source of Magic Attack. Plan around Physical Attack.");
        risk += obstacle ? 3 : 1;
    } else if (obstacle && magic.length === 1) {
        warnings.push(`${obstacle} Only ${magic[0]} offers early Magic Attack.`);
        risk++;
    }

    const estimate = risk === 0 ? "Easy" : risk <= 2 ? "Moderate" : risk <= 4 ? "Hard" : "Expert";
    return { rating: setup.challenge?.difficulty ?? estimate, light, magic, warnings, factors };
}
