# Presets and alternate setup methods

Printed pages refer to *Thunderstone Advance: Rules of Play* (Towers of Ruin) unless another book is named. Choose a fixed selection below or use an alternate method.

## Fixed setups

Use the named board, Bearer and cards in place of random draws. The four hero types and eight village names denote whole stacks. Continue with [table preparation](setup.md#prepare-the-table). For the six expansion scenarios, see [printed scenarios](expansions.md#printed-scenarios).

| Preset and source | Board and Bearer | Monster groups | Hero types | Village stacks |
|---|---|---|---|---|
| First Game Setup (pp. 7–8) | Wilderness · Stramst | Burnmarked • Fire, Ogre • Humanoid, Kobold • Humanoid | Bhoidwood, Criochan, Drua, Thundermage | Battle-scarred Soldier, Bounty Hunter, Falcon Arbalest, King Caelan’s Writ, Mass Teleport, Moonstone, Snakehead Flail, Summon Storm |
| Tower of Corruption (p. 35) | Wilderness · Stramst | Undead • Skeleton, Undead • Horde, Undead • Treefolk | Caliginite, Deepstrider, Sternnkin, Whetmage | Bandia’s Wisdom, Battle-scarred Soldier, Dwarven Bear Hammer, Filigree Amulet, Innkeeper, Longsword, Snakehead Flail, Veteran Trainer |
| Tower of Compulsion (p. 35) | Dungeon · Belac | Kobold • Humanoid, Corvaxis • Avian, Ogre • Humanoid | Aird, Bhoidwood, Thundermage, Veilminder | Battle-scarred Soldier, Bounty Hunter, Falcon Arbalest, Innkeeper, Longsword, Mass Teleport, Moonstone, Summon Storm |
| Tower of Contempt (p. 36) | Dungeon · Orseg | Burnmarked • Fire, Dragon • Fire, Djinni • Efreet | Criochan, Deepstrider, Drua, Glamercast | Dancing Sword, Innkeeper, King Caelan’s Writ, Mass Teleport, Pike, Ranger’s Wilderness Map, Royal Summons, Smuggler |

The p. 36 spelling of Djinni • Efreet is preserved here. The p. 5 inventory prints Djinn • Efreet. See [printed names and catalog lookup](expansions.md#printed-names-and-catalog-lookup).

## Setup compatibility in the app

These options describe the [randomizer](../../src/app/(assistant)/randomizer/setup.ts) and [fixed setup display](../../src/app/(assistant)/randomizer/setup-dialog.tsx) with Towers of Ruin as the base. “Unavailable” means the app offers no such option. Rules for combining variants remain [open](questions.md#play-and-variant-questions) unless a cited source settles them.

| Method | Players | Solo difficulty | Board | Treasure | Additional Guardian |
|---|---|---|---|---|---|
| Standard | 1–5 | Solo Play, Warrior, Nightmare | Either | Optional | Optional |
| Random Dungeon | 1–5 | Solo Play, Warrior, Nightmare | Either | Optional | Optional |
| Fixed setup | 1–5 | Solo Play only | As listed | As listed | As listed |
| 4-4-4 | 2–5 | Unavailable | Either | Unavailable | Unavailable |
| Epic Thunderstone | 2–5 | Unavailable | Either | Unavailable | Unavailable |
| Siege | 3–5 | Unavailable | Siege poster over Dungeon | Unavailable | One Guardian replaces the usual Bearer setup |

Optional extras require a suitable selected set. The app carries only the player count into a fixed setup. The Towers box confirms 1–5 players overall. The Siege player range and Guardian come from *Thunderstone Advance: Root of Corruption*, p. 5. Restricting 4-4-4 and Epic to multiplayer is an app choice. Printed solo and variant procedures appear on pp. 37–38.

## Optional ways to select cards

| Method | Instructions | Source |
|---|---|---|
| Themed | Choose a prepared casual or tournament setup. The book supplies the three named tower scenarios above. | pp. 10, 35–36 |
| Electronic | The authors recommend an intelligent randomizer to provide resources for the opposition. They give no algorithm, scoring threshold or compulsory card pairing. | p. 10 |
| Random Setup | Choose three random groups without regard to level. Shuffle the monsters together before constructing the dungeon deck. The result can vary widely in difficulty. | p. 10 |
| Random Dungeon | Choose three random groups, shuffle their monsters together and put a Bearer somewhere near the bottom. This description gives no numeric insertion interval. | p. 37 |
| Unrestricted village or custom game | The board guide may be set aside for a truly random village. Examples of custom selection include drafting dealt randomizers, less recently played cards, an all-undead theme and names beginning with vowels. These are options, not standard eligibility filters. | pp. 6, 8, 10 |

## Optional variants

- **4-4-4 Monster Setup.** Shuffle four random level 2 monsters and four random level 3 monsters with the Bearer. Fill the hall with random level 1 monsters, three on Dungeon or four on Wilderness. Shuffle all remaining monsters together. (pp. 28, 37) **Recommended final step.** Place the shuffled remainder on top of the nine-card Bearer packet. The [Numenera variant](questions.md#variants-and-scoring) makes this step explicit. Towers leaves it implied.
- **Familiar Choice.** On defeating a monster in the hall, reveal the top two familiars, keep one and shuffle the other back. This changes the normal familiar draw. (pp. 21, 37)
- **School of Hard Knocks.** Level 2 and higher heroes are available only through leveling up. Normally an exposed higher-level hero may be bought. (pp. 16–17, 37)
- **Avatars, promotional variant.** Give each player one each of Cleric, Fighter, Ranger, Thief and Wizard. Choose one secretly, reveal together, return the others to the box. Keep the level 1 avatar in front of its player and out of the personal deck. The player may pay its printed XP cost back to the pool to level it at any time, even during another player’s turn. (p. 38)

### Epic Thunderstone

**Village.** Use the collection without randomizers. Shuffle each village category separately and make equal face-up stacks within each category. Make three weapon stacks and two each of items, spells and villagers. Shuffle all level 1 heroes together into four equal face-up stacks. Level 2 heroes can only be reached by leveling. Basic cards and curses retain their usual rules. Each player gains a once-per-turn Village ability to name a card and move all copies of it on top of a village or hero stack to that stack’s bottom. (p. 37)

> **Optional house rule for Towers of Ruin alone.** Eleven families with six level 1 heroes each give 66 cards. Four stacks of 16 leave two over. Deal all 66 around four stacks, one card at a time, for **17 / 17 / 16 / 16**. The book supplies no remainder rule. [Other stack sizes and reserves](questions.md#play-and-variant-questions) remain open. (Derived from pp. 5, 37.)

**Dungeon.** Sort individual monsters by level. Shuffle four level 3 monsters with the Bearer for the bottom five. Stack another six level 3 monsters above them, then ten level 2, then four level 1 monsters per player on top. (p. 37)
