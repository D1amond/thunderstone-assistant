import type { Setup } from "./setup";

export const series = "The Ash Road";

const chapters = [
    {
        name: "Lanterns at the Ford",
        challenge: {
            difficulty: "Easy",
            story: "Kobolds have stolen the ferryman’s lanterns. Light the crossing with Moonstones before the dead trees reach the riverbank.",
        },
        board: "Wilderness",
        heroes: ["Criochan", "Drua", "Glamercast", "Thundermage"],
        village: ["Battle-scarred Soldier", "Dancing Sword", "Filigree Amulet", "Innkeeper",
            "Longsword", "Mass Teleport", "Moonstone", "Summon Storm"],
        monsters: ["Kobold • Humanoid", "Ogre • Humanoid", "Undead • Treefolk"],
        bearer: "Stramst",
    },
    {
        name: "The Black Orchard",
        challenge: {
            difficulty: "Moderate",
            story: "Beyond the ford, the Corvaxis roost in a grove of walking corpses. Bring a Falcon Arbalest to pick them off at a distance.",
        },
        board: "Wilderness",
        heroes: ["Aird", "Drua", "Sternnkin", "Thundermage"],
        village: ["Bounty Hunter", "Dancing Sword", "Falcon Arbalest", "King Caelan's Writ",
            "Moonstone", "Pike", "Summon Storm", "Veteran Trainer"],
        monsters: ["Undead • Skeleton", "Corvaxis • Avian", "Undead • Treefolk"],
        bearer: "Belac",
    },
    {
        name: "Beneath the Roots",
        challenge: {
            difficulty: "Hard",
            story: "A staircase winds down through the roots to an efreet prison. Save your magic for the inmates who shrug off a fighter’s blows.",
        },
        board: "Dungeon",
        heroes: ["Caliginite", "Glamercast", "Sternnkin", "Veilminder"],
        village: ["Bandia's Wisdom", "Dwarven Bear Hammer", "Innkeeper", "Moonstone",
            "Pike", "Smuggler", "Snakehead Flail", "Summon Storm"],
        monsters: ["Undead • Skeleton", "Burnmarked • Fire", "Djinni • Efreet"],
        bearer: "Belac",
    },
    {
        name: "The Cinder Throne",
        challenge: {
            difficulty: "Expert",
            story: "Orseg guards the dragon roost beneath the prison. The Soulstolen press in behind you, and each Filigree Amulet burns out after a single turn.",
        },
        board: "Dungeon",
        heroes: ["Criochan", "Drua", "Veilminder", "Whetmage"],
        village: ["Bandia's Wisdom", "Battle-scarred Soldier", "Bounty Hunter", "Filigree Amulet",
            "Longsword", "Pike", "Royal Summons", "Snakehead Flail"],
        monsters: ["Undead • Horde", "Burnmarked • Fire", "Dragon • Fire"],
        bearer: "Orseg",
    },
];

export const challenges = chapters.map((chapter, index) => ({
    ...chapter,
    sets: ["ToR"],
    source: `Homebrew · ${series} · Chapter ${index + 1}`,
} satisfies Setup));
