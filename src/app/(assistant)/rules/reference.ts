import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Rule, Topic } from "./search";

// Only the server page reads the guides. The client receives plain text, including on GitHub Pages.
function guide(file: string) {
    return readFileSync(join(process.cwd(), "documentation/rules", file), "utf8").replaceAll("\r\n", "\n");
}

// These tables have a shared three-column contract. Fail at build time if an edit breaks it.
function rows(markdown: string, header: string) {
    const table = markdown.split("\n\n").find(block => block.startsWith("| " + header + " |\n"));
    if (!table) throw new Error("Missing rules table " + header);
    return table.trim().split("\n").slice(2).map(line => {
        const cells = line.split("|").slice(1, -1).map(cell =>
            cell.trim().replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replaceAll("**", ""));
        if (cells.length !== 3 || cells.some(cell => !cell)) throw new Error("Invalid rules row " + line);
        return cells;
    });
}

const towers = "Thunderstone Advance: Rules of Play";
const caverns = "Thunderstone Advance: Caverns of Bane";
const root = "Thunderstone Advance: Root of Corruption";

function source(pages: string) {
    const citation = pages.replace("CoB ", caverns + ", ").replace("RoC ", root + ", ");
    if (!/^\d/.test(pages)) return citation;
    const plural = /[,–]/.test(pages.split(" and ")[0]);
    return towers + (plural ? ", pp. " : ", p. ") + citation;
}

function entry(topic: Topic, title: string, body: string, pages: string, note?: Rule["note"]): Rule {
    return { topic, title, body, source: source(pages), note };
}

export function readRules(): Rule[] {
    const terms = guide("terminology.md");
    const expansions = guide("expansions.md");
    const monsterLevels = rows(guide("questions.md"), "Level 1 | Level 2 | Level 3");
    const cards = [
        ...rows(guide("card-rulings.md"), "Card | Ruling | Printed page"),
        ...rows(expansions, "Card | Ruling | Source"),
    ];
    return [
        entry("Turns & actions", "What can I do on my turn?",
            "Choose one action. Visit the village, enter the dungeon, prepare or rest. At the end of a normal turn, discard your remaining hand, draw six cards and pass play to the left.",
            "10, 14–15, 40"),
        entry("Turns & actions", "The First Rule",
            "When a card contradicts a general rule, follow the text on the card.", "12"),
        ...rows(terms, "Action | Resolution | Pages").map(([title, body, pages]) =>
            entry("Turns & actions", title, body, pages)),
        entry("Turns & actions", "Trophies and revealing your hand",
            "Reveal your hand and resolve Trophy effects when visiting the village or entering the dungeon. A Trophy on a monster in hand applies while that monster is present.",
            "15, 21–22 and CoB p. 5",
            ["Errata", "Prepare and Rest require no hand reveal and trigger no Trophies. This includes Phoenix, Necrophidius and Shrouded Cadaver."]),
        entry("Turns & actions", "Level up a hero",
            "After the village purchase step, pay the printed XP cost and destroy the hero in hand. Take the next level from its stack into your discard pile. You can search below the top card. You cannot skip a level, take a missing upgrade or level the same hero twice in a turn.",
            "15–17"),
        entry("Turns & actions", "Level up a Regular",
            "Pay 2 XP to replace a level 0 Regular with any available level 1 hero. Put the new hero in your discard pile and return the Regular to its supply.",
            "12, 17 and CoB p. 5", ["Errata", "Regular counts as a hero because of its blue frame, even without the Hero keyword."]),
        entry("Turns & actions", "Abilities, effects and traits",
            "Abilities are optional. Use each ability once per card per turn unless it says Repeat. Meet its requirements each time. Effects are compulsory. Traits apply continuously while their conditions hold.",
            "12–14, 22, 24–25"),
        entry("Turns & actions", "React and Repeat",
            "React can trigger on any player’s turn. Show the card you use. Show all copies if using more than one. Repeat allows another use as long as you can meet the requirements again.",
            "12–14, 22"),
        entry("Turns & actions", "Discarding or destroying a used card",
            "A discarded or destroyed card can no longer use its Village or Dungeon ability. Another such ability normally cannot destroy a card you already used. Self-destruction, monster effects and Spoils have exceptions.",
            "16–17"),

        entry("Combat", "Battle order and Aftermath",
            "Use Dungeon abilities, resolve Trophies and equip weapons in any order. Choose a legal target, resolve Battle effects and compare your total Attack with its Health. Resolve Aftermath whether you win or lose. If you cannot attack any monster, the turn ends as a failed attack.",
            "15, 17–21, 24, 40 and RoC pp. 8–9"),
        entry("Combat", "Light and Darkness penalties",
            "Start with the monster’s rank, apply Darkness modifiers, then subtract your Light. Each remaining point of Darkness costs 1 Attack in the Wilderness or 2 in the Dungeon. Extra Light gives no bonus. At rank 3 with 1 Light, lose 2 Attack in the Wilderness or 4 in the Dungeon.",
            "18–20, 23, 28"),
        entry("Combat", "Equipping weapons",
            "A hero’s Strength must meet or exceed the weapon’s Weight. A hero normally equips one weapon per turn. If you lose the hero, you cannot reassign that weapon. Unequipped weapons normally contribute no Light.",
            "14, 17–18, 34"),
        entry("Combat", "Victory, XP and Spoils",
            "After a victory, take the monster into your discard pile and collect its XP. Resolve eligible Spoils if you choose. Each Spoils purchase can use the full gold value still in hand. Previously defeated monsters in hand give no Spoils for this fight.",
            "15, 19–22, 40",
            ["Interpretation", "Count newly earned XP toward a Spoils cost. The numbered steps on pp. 15 and 40 award XP first, although p. 20 discusses Spoils first. Veteran Trainer’s upgrade is free."]),
        entry("Combat", "Failed attacks and undefeated monsters",
            "In ordinary multiplayer, put an undefeated monster on the bottom of the dungeon deck. An undefeated Guardian stays in the hall. Towers solo and Siege also leave undefeated monsters in place.",
            "20, 23, 38 and RoC p. 6"),
        entry("Combat", "Refill the dungeon hall",
            "In standard multiplayer, move monsters toward rank 1 to close gaps. Reveal new dungeon cards starting at the lowest empty rank. Rank 1 is nearest the village.",
            "18, 20–21, 28"),
        entry("Combat", "Raid, Breach and Global effects",
            "Raid triggers when a monster is revealed into the hall. Breach triggers when it reaches rank 1, including a return to that rank. Ignore opening Raid and Breach during setup. Global effects apply while their monster is in the hall and matching effects stack.",
            "8, 13, 20–23"),
        entry("Combat", "Immunity and attack requirements",
            "Immunity prevents the affected source’s Attack and interactions with the monster. Unrelated contributions such as Light still count. A monster that cannot be fought unless a condition is met cannot be chosen even for an intentional loss.",
            "14, 24–25, 31"),
        entry("Combat", "Ignored cards",
            "An ignored card contributes nothing to combat, including Light. It remains present for Battle and Aftermath and can still give Spoils after a victory.",
            "RoC pp. 8–9"),

        entry("Setup", "Player count and game modes",
            "Towers of Ruin supports 1–5 players. Use Solo Thunderstone for one player and normal multiplayer for 2–5. The cooperative Siege variant requires Root of Corruption and 3–5 players.",
            "Towers of Ruin box · " + towers + ", pp. 7–9, 38 · " + root + ", p. 5"),
        entry("Setup", "Starting deck and opening hand",
            "Each player shuffles 6 Regulars, 2 Longspears, 2 Torches and 2 Thunderstone Shards into a 12-card deck. Draw six for your opening hand. Choose a first player and play clockwise.",
            "6–7, 9–10, 32–33"),
        entry("Setup", "Choose monster groups",
            "For standard random setup, draw one group each of levels 1, 2 and 3. Skip repeated levels. Pick a random Thunderstone Bearer and show its identity. A printed scenario uses its listed groups even if levels repeat.",
            "5, 7–8, 35–36"),
        ...monsterLevels[0].map((_, level) => {
            const names = monsterLevels.map(row => row[level]);
            return entry("Setup", "Level " + (level + 1) + " monster groups", names.join(", ") + ".",
                "Towers of Ruin · Thundermaster and community card inventory",
                ["Community reference", "Both lists agree on these levels. The printed example on p. 8 of Rules of Play shows Dragon • Fire at level 3."]);
        }),
        entry("Setup", "Build the dungeon deck",
            "Shuffle the three monster groups together. Set aside ten cards and shuffle the Bearer into those ten for the bottom packet. Place the remaining shuffled cards on top. In multiplayer, fill four ranks on Wilderness or three on Dungeon.",
            "5, 8, 18, 28"),
        entry("Setup", "Village stacks and basic supplies",
            "For each player, add 3 Regulars, 3 Longspears and 3 Torches to their shared stacks. Reserve their slots first. Draw eight village stacks, skipping types with no free slot. The remaining slots fit at most 3 weapons, 2 items, 3 spells and 3 villagers. Use eight copies per selected stack.",
            "5–9"),
        entry("Setup", "Hero stacks",
            "Draw four different hero families. For each Towers family put six level 1 heroes on top, four level 2 heroes below them and two level 3 heroes on the bottom. Regulars have their own stack.",
            "5, 8–9"),
        entry("Setup", "Curses, familiars and XP",
            "Shuffle curses and familiars separately. Place both decks face down on their own spaces outside the village and dungeon. Put the XP tokens near the village.",
            "9"),

        entry("Scoring", "When does the game end?",
            "In multiplayer, finish the current turn when the Thunderstone Bearer is defeated or reaches rank 1. In solo, continue until the Bearer is defeated or escapes into the monster score pile.",
            "10, 24, 38"),
        entry("Scoring", "Victory points and multiplayer ties",
            "Total the VP in each player’s hand, deck and discard pile. Highest VP wins. Break a tie in favor of the tied player holding the Bearer, then by most XP.",
            "24", ["House rule", "Share victory if the leaders are still tied. The book gives no further tiebreaker."]),

        entry("Special cards", "Curses and an empty curse deck",
            "Put each curse in the recipient’s discard pile. For simultaneous awards, start to the active player’s left and proceed clockwise. Return destroyed curses face down to the bottom of their deck.",
            "6, 9, 12, 23, 28",
            ["Interpretation", "Follow the specific shortage rule on p. 23. Skip unavailable draws. Resume with future awards when curses return, despite the infinite supply wording on p. 12."]),
        entry("Special cards", "Familiars and unspent XP",
            "Once per game, take the top familiar as Spoils for defeating a monster. Keep it face up. It counts as present in hand. Meet its XP thresholds without spending the XP. After using an ability, discard the familiar at turn end and return it face up at the start of your next turn.",
            "12, 21, 31, 37"),
        entry("Special cards", "Undead • Horde and Soulstolen",
            "Shuffle ten placeholders into the dungeon. Stack the Soulstolen separately, face up, with Health 4 on top through 13 on the bottom. When a placeholder appears in the hall, including during setup, destroy it and put the top Soulstolen in its place.",
            "5, 8, 21"),
        entry("Special cards", "Destroyed basic cards",
            "A basic card destroyed from hand returns to its supply. A basic destroyed directly from the village stack leaves the game. Thunderstone Shards are special cards and do not return to a basic stack.",
            "12, 32"),

        ...cards.map(([title, body, pages]) => entry("Card rulings", title, body, pages)),

        entry("Solo play", "Solo setup and the first turn",
            "In Solo Play, start with an empty hall and normal supplies. At the end of turn one, reveal a monster in the highest rank, 4 on Wilderness or 3 on Dungeon. Warrior and Nightmare start with a full hall.",
            "18, 28, 38", ["Open question", "The book leaves the first turn-end push in a full Warrior or Nightmare hall unclear."]),
        entry("Solo play", "Warrior and Nightmare difficulty",
            "Start with a full hall. For each family use three level 1 heroes, two level 2 heroes and one level 3 hero. Use four cards in each selected village stack. Nightmare also excludes level 1 monsters.",
            "8–9, 34, 38", ["Interpretation", "The assistant keeps 3 of each basic and draws three groups covering levels 2 and 3 for standard Nightmare. The book gives no exact split or separate reduced basic supply."]),
        entry("Solo play", "Solo movement and gaps",
            "Leave an undefeated monster in place. After a victory, leave the gap until turn end. Draw into the highest rank. A full hall pushes rank 1 into the face-down monster score pile. A removal protects rank 1 on that refill.",
            "38", ["Interpretation", "Push only as far as the first gap. If rank 2 is empty on Dungeon, move rank 3 to rank 2, leave rank 1 alone and fill rank 3."]),
        entry("Solo play", "Solo scoring and escape",
            "End when the Bearer is defeated or escapes. If the deck runs out with the Bearer in the hall, advance monsters one rank per turn. Compare your VP with the monster score pile. You must score more to win. A tie loses.",
            "24, 38"),
        entry("Solo play", "Solo abilities and Deepstrider",
            "Do not use abilities that move monsters to the bottom of the dungeon deck. Deepstrider is the printed example. No top-only exception is specified.",
            "29, 38 and CoB p. 5", ["Advice", "Caverns of Bane recommends leaving out Bhoidwood, Deepstrider, Ranger’s Wilderness Map, Imp, Dire Wolf and Tuath. The selection filter is optional."]),

        entry("Variants", "4-4-4 monster setup",
            "Shuffle four random level 2 and four random level 3 monsters with the Bearer. Fill the hall with random level 1 monsters. Shuffle the remaining monsters together.",
            "28, 37", ["Interpretation", "Put the shuffled remainder above the nine-card Bearer packet. The later Numenera rules make this final step explicit."]),
        entry("Variants", "Random Dungeon",
            "Pick three random monster groups without checking levels. Shuffle their cards together and put the Bearer near the bottom.",
            "10, 37", ["Interpretation", "The assistant uses the standard bottom eleven. This variant specifies no exact packet size."]),
        entry("Variants", "Epic Thunderstone village",
            "Skip randomizers. Shuffle each village type separately. Make three equal weapon stacks and two stacks each of items, spells and villagers. Shuffle level 1 heroes into four equal stacks. Reach level 2 by leveling up. Basics and curses keep their normal rules.",
            "5, 37", ["House rule", "With Towers alone, deal the 66 level 1 heroes into stacks of 17 / 17 / 16 / 16. No remainder rule is printed."]),
        entry("Variants", "Epic Thunderstone dungeon",
            "Shuffle four level 3 monsters with the Bearer for the bottom five. Place six more level 3 monsters above them, then ten level 2 monsters, then four level 1 monsters per player on top.",
            "37"),
        entry("Variants", "Epic village ability",
            "Once during a village visit, name a card. Move all copies of it on top of a village or hero stack to the bottom of that stack.",
            "37"),
        entry("Variants", "Familiar Choice",
            "When you defeat a monster in the hall, reveal two familiars. Keep one and shuffle the other back.", "21, 37"),
        entry("Variants", "School of Hard Knocks",
            "You can acquire level 2 and higher heroes only by leveling up. Normally, you can buy a higher-level hero exposed on top of its stack.", "16–17, 37"),
        entry("Variants", "Promotional avatars",
            "Choose a Cleric, Fighter, Ranger, Thief or Wizard in secret. Reveal together. Keep the chosen level 1 avatar in front of you, outside your deck. You may pay its printed XP cost to level it up even on another player’s turn.", "38"),

        entry("Other sets", "Treasure groups and hoards",
            "Use at most one treasure group in addition to three monster groups. During refill, put treasure in the lowest open rank and keep drawing there until a monster covers it. Win the fight to take the monster and its treasure. Otherwise remove the treasure when the monster leaves.",
            "CoB p. 3 and RoC p. 4", ["Open question", "These books describe refills. The assistant also covers opening treasure with a monster when Towers is the base. Mixed-set precedence is unclear."]),
        entry("Other sets", "Guardian setup and the Bearer",
            "Keep the Bearer in its usual bottom packet. Shuffle a separate Guardian with ten more dungeon cards and place that packet directly above it. Put the rest on top. An earlier Bearer may act as the separate Guardian.",
            "8, 23 and RoC p. 3", ["Open question", "Multiple Guardians can share rank 0. The book does not explain how to assemble several Guardian packets."]),
        entry("Other sets", "Guardians and rank 0",
            "An undefeated Guardian stays after combat and cannot be moved or removed by effects. A normal Guardian reaching rank 1 emerges into rank 0. Refill the hall. Rank 0 has no Darkness. While a Guardian occupies it, nobody may fight the Bearer.",
            "23 and RoC p. 3"),
        entry("Other sets", "Summoner and thralls",
            "Use ten Thrall Summoners in the dungeon and keep the twelve thralls separate. Set the chosen Summoner aside and fight the top thrall in its rank. On victory, take both. On a loss, put the thrall under its deck and restore the Summoner.",
            "RoC pp. 2, 9", ["Open question", "The initial order of the summoned monster deck is unspecified."]),
        entry("Other sets", "Present and revealed cards",
            "Present means in hand at resolution, including newly drawn cards. An unspecified location defaults to present. Use cards revealed from the deck as instructed and discard them outside your hand. “This card” means the copy bearing that instruction.",
            "CoB p. 5"),
        entry("Other sets", "Numenera setup and solo play",
            "Stock 3 Regulars, 2 Longspears and 1 Torch per player. Return opening treasure to the bottom and draw again. Both solo difficulties start empty. After victory, Easy skips the draw and Hard refills. Put undefeated monsters into the monster score pile.",
            "Thunderstone Advance: Numenera · Setup and Solo Thunderstone",
            ["Community reference", "Based on a rules transcription. In Towers solo, an undefeated monster stays in the hall."]),
        entry("Other sets", "Starter Set opening",
            "For the Starter Set alone, use two rows of four village stacks, no extra basic supply and three random Bestial • Humanoid monsters in the opening hall.",
            "Thunderstone: Starter Set · Game Setup", ["Community reference", "The transcription uses Colossal – Giant. The catalog uses Behemoth • Giant. Mixed openings still need confirmation."]),
        entry("Other sets", "Worlds Collide and Isri",
            "The reported village supply is 3 Regulars, 2 Longspears and 1 Torch per player. The Isri family has an unusual distribution of 6 Throwers, 6 Bladespinners and 2 Helmsplitters.",
            "Worlds Collide · Hedron Keep review and community card inventory",
            ["Community reference", "These quantities still need verification against the physical set."]),
        entry("Other sets", "Into the Abyss level 4 heroes",
            "Nine full hero families have 6 / 4 / 2 / 1 cards. The other eleven level 4 cards upgrade matching Worlds Collide families.",
            "Into the Abyss · Will Miro’s designer card list, 15 August 2014",
            ["Open question", "Physical placement of level 4 cards and their use in reduced solo stacks remain unverified."]),
        entry("Other sets", "Abyssal • Horde and Doomspawn",
            "Use ten placeholders and keep the Doomspawn in a separate stack. Replace each placeholder revealed in the hall with the top Doomspawn.",
            "Into the Abyss · Community card inventory", ["Interpretation", "Order them from Health 4 on top through 13 on the bottom, following the Towers Horde example in Rules of Play, p. 21."]),

        ...rows(expansions, "Step | Required procedure in Siege | Source").map(([step, body, pages]) =>
            entry("Siege", "Siege " + step.toLowerCase(), body, pages,
                step === "Walls" ? ["Open question", "It is unclear whether overrun replaces individual assaults or how the two tokens for a full rank are distributed."] :
                step === "Outcome" ? ["Open question", "The final cleanup trigger and the result of a tied score remain unclear."] : undefined)),
        ...rows(terms, "Term | Meaning | Pages").map(([title, body, pages]) => entry("Glossary", title, body, pages)),
    ];
}
