import type { SetupSheet } from "./setup";

// One step per action, even when a family needs two actions or a separate retrieval.
export type PreparationStep = {
    id: string;
    card: string;
    instructions: string;
    source: string;
    required: boolean;
    copies?: number;
    sideDeck?: { name: string; copies: number; set?: string };
};

const towers = "Thunderstone Advance: Rules of Play";
const caverns = "Thunderstone Advance: Caverns of Bane";
const root = "Thunderstone Advance: Root of Corruption";
const numenera = "Thunderstone Advance: Numenera (transcription)";

// Root of Corruption, pp. 2–3. These printings replace cards in the original groups.
const reprints: Record<string, string> = {
    "Kobold • Humanoid": "3 Drakeclan Ambushers",
    "Corvaxis • Avian": "2 Plunderwings and 2 Slaughterwings",
    "Chiroptid • Humanoid": "2 Darklings and 2 Dusk Hunters",
    "Troll • Humanoid": "2 Troll Skullcrackers",
    "Worm • Vermin": "2 Rot Grubs and 3 Mancatcher Worms",
};

const settingRolls: Record<string, string> = {
    "Amber Monolith": "Roll whenever a player gains a level 3 hero.",
    "Foundation Stone": "Roll at the start of each of the first player’s turns.",
    "Obelisk of the Water God": "The first player rolls at game start. Roll again after defeating a level 3 monster.",
    "The Beanstalk": "The first player rolls at game start. Roll again after a turn with a monster in hand.",
    "The Orgorek": "Roll whenever a card is destroyed.",
    "The Twisted Spire": "Roll whenever a player spends or discards XP.",
};

// Resolve against the effective sheet (including scenario aliases and solo defaults).
export function preparationRules(sheet: SetupSheet) {
    const { setup, base, reducedStacks, method, players, soloAdvice } = sheet;
    const steps: PreparationStep[] = [];
    const notes: string[] = [];
    function add(action: string, card: string, step: Omit<PreparationStep, "id" | "card">) {
        steps.push({ ...step, card, id: `${action}:${card}` });
    }

    for (const { name, family, set } of sheet.monsters) {
        const horde = family === "Undead • Horde" || family === "Abyssal • Horde";
        if (horde || family === "Summoner • Old World") {
            const undead = family === "Undead • Horde";
            const sideDeck = { name: horde ? (undead ? "Soulstolen" : "Doomspawn") : "Thralls", copies: horde ? 10 : 12, set };
            const group = horde ? "placeholders" : "Thrall Summoners";
            const pool = method === "Siege" ? "Use the 10 " + group + " in the pool before taking 15 monsters per level."
                : method === "4-4-4" ? "Use the 10 " + group + " in their level group before dealing."
                : `Shuffle the 10 ${group} into the dungeon deck.`;
            const stack = undead ? "Stack the 10 Soulstolen separately, face up, with Health 4 on top through 13 on the bottom."
                : horde ? "Set the 10 Doomspawn aside. Suggested order is Health 4 on top through 13 on the bottom."
                : "Keep the 12 different thralls in a separate deck.";
            const source = undead ? `${towers}, pp. 5, 8, 21`
                : horde ? `Into the Abyss inventory and placeholder text · Order by analogy with ${towers}, p. 21`
                : `${root}, pp. 2, 9`;
            add("side-deck", name, {
                required: true, copies: 10, sideDeck, instructions: `${pool} ${stack}`, source,
            });
        }
        if (setup.sets.includes("RoC") && reprints[family]) {
            add("ambushers", name, {
                required: false, source: `${root}, pp. 2–3`,
                instructions: `If using the new Ambusher icons, replace the original ${reprints[family]} with their reprints. Keep 10 cards in the group.`,
            });
        }
        if (sheet.starterOpening && family === "Bestial • Humanoid") {
            add("opening", name, {
                required: true, source: "Thunderstone: Starter Set, Game Setup (transcription)",
                instructions: "Deal 3 random monsters from this group face up in the hall. Leave the other 7 for the dungeon deck.",
            });
        }
        if (name === "Humanoid • Ogre") notes.push("Look for Humanoid • Ogre under Ogre • Humanoid in Towers of Ruin.");
    }

    if (setup.treasure) {
        const opening = sheet.emptyHall ? "" : base === "N"
            ? " Return opening treasure to the bottom and draw again."
            : " For the opening deal, we suggest drawing into the same rank until a monster covers the treasure.";
        const source = setup.treasure === "Treasures of Caligin" ? `${caverns}, pp. 2–3`
            : setup.treasure === "Treasures of Dun Ordha" ? `${root}, pp. 2, 4`
            : `${numenera}, Setup and Treasures`;
        add("treasure", setup.treasure, {
            required: true, copies: 6, source,
            instructions: `Shuffle all 6 treasure cards with the monsters before making the Bearer packet.${opening}`,
        });
    }
    if (setup.guardian) {
        const siege = method === "Siege";
        add("guardian", setup.guardian, {
            required: true, copies: 1, source: `${root}, p. ${siege ? 5 : 3}`,
            instructions: siege ? "Shuffle the Guardian into the bottom 5 cards of the Siege deck."
                : "Shuffle the Guardian with 10 of the remaining cards. Place these 11 cards directly above the Bearer packet.",
        });
    }
    if (setup.setting) {
        add("setting", setup.setting, {
            required: true, copies: 1, source: `${numenera}, Settings and setting card text`,
            instructions: `Set out this setting and a d20. Read the card aloud. ${settingRolls[setup.setting]}`,
        });
    }

    for (const { name, set } of sheet.heroes) {
        if (!reducedStacks && name === "Isri") {
            add("levels", name, {
                required: true, copies: 14, source: "Worlds Collide · Community inventory",
                instructions: "Stack 14 heroes in level order, with 6 level 1, 6 level 2 and 2 level 3 cards.",
            });
        }
        if (setup.sets.includes("ItA") && (set === "ItA" || set === "WC")) {
            if (reducedStacks) {
                notes.push(`The use of ${name}’s level 4 upgrade with reduced solo stacks is unverified.`);
            } else {
                add("upgrade", name, {
                    required: false, source: "Into the Abyss · Will Miro’s card list, 15 August 2014",
                    instructions: `If using level 4 heroes, retrieve 1 additional ${name} upgrade from Into the Abyss.`,
                });
            }
        }
    }
    if (!reducedStacks && setup.village.includes("Unstable Crystals")) {
        add("crystals", "Unstable Crystals", {
            required: true, copies: 16, source: `${numenera}, Components`,
            instructions: "Put all 16 copies in one village stack.",
        });
    }
    if (players === 1 && base === "ToR") {
        if (soloAdvice) {
            add("solo", "Familiar deck", {
                required: false, copies: 5, source: `${caverns}, p. 5`,
                instructions: "Leave out Imp and Dire Wolf before shuffling the 5 remaining familiars.",
            });
        }
        if (setup.heroes.includes("Deepstrider")) {
            notes.push("We recommend leaving Deepstrider’s rearrangement ability unused, even for top-only moves.");
        }
    }
    if (sheet.monsters.some(card => card.set === "N") || (method === "Epic Thunderstone" && setup.sets.includes("N"))) {
        notes.push("Check the Numenera monster randomizers. If one calls for Iron Wind, set out the 20 cards face down.");
    }
    return { steps, notes };
}
