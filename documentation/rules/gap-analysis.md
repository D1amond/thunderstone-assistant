# Gap analysis and acceptance scenarios

Page references identify the comparison rule in *Thunderstone Advance: Rules of Play* (Towers of Ruin) unless another book is named. Proposed validations and examples below are engineering deductions.

## What runs today

The [randomizer](../../src/app/(assistant)/page.tsx) builds a pool from the hero and monster families, village cards, Bearers, Guardians, treasure groups and settings in [cards.json](../../public/cards.json). The [selection logic](../../src/app/(assistant)/randomizer/setup.ts) uses catalog levels and village classes. It does not read the generic counts in `options.json`. The ten [official setups](../../public/game-setups.json) preserve their printed selections independently of the random filters. Each record cites its book and printed pages.

- On first use the app defaults to two players on Wilderness with Towers of Ruin. Five players is a one-box supply limit for Towers (pp. 5, 7–9). The optional solo filter uses catalog `solo: false` flags. *Caverns of Bane*, p. 5 supports the Towers and Caverns omissions, including the reminder about Imp and Dire Wolf.
- The browser stores owned sets and randomizer settings separately within the same preferences record. Editing the collection or resetting the randomizer selects all owned boxes, falling back to Towers of Ruin for an empty collection. Players can change the active sets independently. Only the active selection affects random draws.
- All seven sets contribute cards. The app requires a box with basics. When several are selected it takes board, supply and solo defaults from the first available in this order — Towers of Ruin, Worlds Collide, Numenera, Starter Set. This priority and applying variants across sets are implementation choices. See [additional release questions](questions.md#additional-releases) for source limits.
- Only families with a level 1 hero enter the draw. The eleven standalone level 4 cards in Into the Abyss can supplement matching Worlds Collide families. Numenera adds a choice of setting and treasure. Worlds Collide and Into the Abyss each add two Guardians.
- Standard Nightmare draws three groups, with both eligible levels represented. This is an app choice where p. 38 leaves the split open. Random Dungeon ignores level distribution within the eligible pool and uses the standard Bearer packet (pp. 8, 10, 37–38).
- The app offers 4-4-4 and Epic separately from solo. Epic provides physical setup instructions and skips the hero, village and monster draws (p. 37). Siege requires Root of Corruption and three to five players. Players use the six groups shown to assemble the physical deck (*Root of Corruption*, p. 5).
- The result is a setup sheet. Players shuffle the actual cards and manage hall movement, combat and scoring. See [open questions](questions.md) for unresolved physical details and variant combinations.

Run `node --test` with a Node.js version that supports native TypeScript stripping for selection, scenario and persistence checks.

## Original catalog assessment

The following audit predates the current family-based catalog and randomizer. Its counts and discrepancies describe the earlier data.

| Area | Evidence in the project | Assessment against the rulebook |
|---|---|---|
| Catalog scope | [cards.json](../../public/cards.json) has 14 set records, including Base, promos, other Advance sets and AD: Towers of Ruin. Its Towers record contains 11 hero types, 9 monster groups, 19 village names and 3 named bosses. | Enough group names to express the fixed selections, allowing for spelling. Default to the named release for a Towers rules profile. Compatibility does not provide setup rules for every set. (pp. 5, 28, 35–36) |
| Standard counts | [options.json](../../public/options.json) defaults to 4 heroes, 3 monsters, 8 village selections and 1 Thunderstone. The village subclass defaults cap items at 2 and weapons, villagers and spells at 3 each. | Numerically consistent with the standard group counts and free board spaces. No execution of sampling without replacement, slot rejection or per-level acceptance. Configurable limits allow departures. (pp. 6, 8–9) |
| Monster levels | Towers stores 1 for Kobold • Humanoid, Undead • Horde and Undead • Skeleton, 2 for Burnmarked • Fire, Corvaxis • Avian and Ogre • Humanoid, 3 for Dragon • Fire, Djinni • Efreet and Undead • Treefolk. | These are **catalog values**. The rulebook shows Dragon • Fire at level 3 on p. 8. The p. 5 manifest does not certify a complete level mapping. Validate the other group labels against physical randomizers before treating them as authoritative. |
| Bearer and special supplies | Belac, Orseg and Stramst are under `Thunderstone`. `Disease` contains one choice named `Curses`. Options also expose Guardian, Trap, Treasure and Setting. | Generic categories conflate different setup roles. A Towers result needs a revealed Bearer, fixed curse and familiar decks, XP and Shards. A selectable disease name cannot materialize 28 curses. Extra classic categories have no standard selection step here. (pp. 5–9, 23, 28) |
| Names | Towers has `Battle scarred Soldier` and `Djinni • Efreet`. | The first lacks the hyphen and capitalization of Battle-scarred Soldier. The second agrees with p. 36 but differs from p. 5. Keep source aliases for lookup and preset matching. (pp. 5, 7, 35–36) |
| Solo | A boolean Solo option of class `cardRequirement` refers to `solo`. Bhoidwood, Deepstrider and Ranger’s Wilderness Map have `solo: false` in Towers. | A blanket exclusion would enforce an unsupported card ban. Keep suitability advice distinct from the p. 38 ability restriction. No difficulty, hall initialization, turn-end movement or score pile model is evident. |
| Physical components | Towers entries are names, with monster level, village class or occasional solo flags. They omit basic decks, supplies, individual heroes/monsters, counts, Horde side stack, XP and familiar supply. | Flat selection lists cannot describe physical setup or Epic’s shuffled individual cards. A setup sheet can give physical instructions without simulating combat. (pp. 5–9, 21, 37–38) |
| Schema consistency | Most categories have `contents[].cards`. AD: Starter Set Heroes has `families`; Blackhand includes a nested card with `copies`, a keyword array and stats. Other families can have just a name. Village `class` is a short string. Names such as Chalice recur across sets. | A single flat iterator would miss families or fail. Use identifiers scoped by release and role, support partial metadata explicitly, and distinguish a group, card printing and physical copy. |
| Presets, board and variants | Neither JSON file models named preset membership, board sides, personal decks, stack order, bottom packets or variant-specific quantities. | Add mode-specific constraints and output enough instructions to reproduce a table. A general count slider cannot express a fixed scenario, a split deck, a supply dependent on player count, or hidden order. (pp. 7–9, 28, 35–38) |

## Proposed validation and test scenarios

| Given | Expected result | Rule basis |
|---|---|---|
| Standard Towers, repeated draws at one monster level | Skip duplicates until all three levels are represented. An unavailable level, fewer than four distinct hero types, no Bearer, or fewer than eight slot-compatible village types yields an explicit infeasible setup. Never retry indefinitely. | pp. 6, 8–9 |
| Three item randomizers appear before the eighth accepted village card | Accept the first two, skip the third, continue. Permit zero of a subtype if eight other stacks fit. Stop at eight distinct non-basic village types. Do not force every row full. | pp. 8–9, board figure p. 9 |
| One, three and five players | Deal 12 cards per player. Put respectively 3, 9 and 15 copies of **each** basic in the village. Five players exhaust the box’s starting-and-supply allocation. Flag a six-player one-box request as short of components. | pp. 5, 7–9 |
| Standard Bearer at either extreme of its packet | Both positions 21 and 31 are legal in a 31-card deck before dealing. Position 20 fails. Show the identity to players while keeping insertion position hidden. | pp. 5, 8 |
| Dungeon versus Wilderness opening | Fill 3 or 4 ranks respectively. At rank 3 with 1 Light and no modifiers, apply −4 or −2 Attack respectively. No setup Raid/Breach. | pp. 8, 18, 21, 28 |
| Horde in Tower of Corruption | Supply ten placeholders and ten ordered Soulstolen. Only ten entries contribute to deck length. An opening placeholder becomes Health 4; the next becomes Health 5. | pp. 5, 8, 21, 35 |
| Any named preset | Exact-match each row in [the preset table](variants.md), including board and named Bearer. Do not reject a preset because its groups repeat a catalog level. Random Dungeon likewise permits repeated levels. | pp. 7–8, 10, 35–37 |
| Solo start, Warrior start, Nightmare start | Solo opens empty; its first turn-end reveal goes to the highest rank. Warrior starts full with 3/2/1 hero supplies and four copies per village selection. Nightmare inherits these changes and excludes level 1 monster groups. Surface the unverified group split. | p. 38 |
| Failed solo fight, victory leaving a gap, full hall with no removal | Leave undefeated monster present. Defer refill after victory and protect rank 1 that turn. A full hall with no removal ejects rank 1 into the face-down score pile. | p. 38 |
| Bearer enters rank 1, or the solo deck runs out | Multiplayer ends at current turn end. Solo continues at rank 1 until defeat or escape. Continue moving monsters on empty-deck turns as specified. A tied solo score loses. | pp. 24, 38 |
| Epic with three players | From top to bottom expect 12 level 1, 10 level 2, 6 level 3, then a packet of 4 level 3 plus one Bearer. Generate mixed stacks from physical copies. Report unequal-division questions before asserting an exact layout. | p. 37 |
| 4-4-4 on either board | Reserve exactly four level 2 and four level 3 cards with the Bearer. Supply enough level 1 for every opening rank. Do not equate the variant name with a requirement for four hall ranks. | pp. 28, 37 |
| Optional synergies or restricted ownership | Missing Deepstrider does not invalidate the Map. Missing Horde components does prevent executing a Horde setup. For incomplete stock, identify the missing card/quantity instead of silently substituting another set. | pp. 5, 8–9, 21, 29, 31 |

## Original expansion catalog audit and acceptance cases

Source references below use the printed pages of *Caverns of Bane* and *Root of Corruption*. The following are proposed checks on generated setups.

| Catalog evidence or test input | Expected behavior and missing representation |
|---|---|
| Caverns has seven hero types, six groups, three Bearers, thirteen village types and one treasure label. Root has seven hero types, six groups, King Caelan, Archdruid, fifteen village types and one treasure label. | Counts support selection. Correct the Caverns catalog label Doomknight • Humanoid against Doomknight • Undead and Root’s Summon • Old World against Summoner • Old World before exact preset matching. The expansion records omit the new curses and physical side-deck contents. (CoB p. 2, RoC p. 2) |
| Treasure drawn before the third group | Keep drawing monsters. Include six treasure cards from exactly one group. Keep consecutive treasure attached to a single rank. A generic count option does not encode this draw procedure. (CoB pp. 2?3, RoC pp. 2, 4) |
| Monster Problems | Require both releases, a separate 12-thrall deck and the Guardian packet above Orseg?s packet. Reusing an earlier Bearer as a Guardian requires a role independent of its printed keyword. Do not double-count the 18 Ambusher replacement printings in an owned collection. (RoC pp. 2?3, 9?10) |
| Solo suitability | The three Towers solo flags have a published recommendation behind them. Also account for Tuath and the two familiars. Keep an advisory filter separate from the base ability restriction. (CoB p. 5) |
| Siege with three, four or five players | Validate six groups and 15 physical cards per level. Expect four, five or five files respectively, five wall tokens per file and one hidden opening card per file. Reject a two-player Siege as outside the printed range. The poster, Guardian packet, wall and pile state cannot be expressed by existing count controls. (RoC pp. 5?8) |
| Scenario regression | Compare all four hero stacks, eight village stacks, three group identities, board, Bearer and additional cards against each [expansion scenario](expansions.md). Check Ichor Pit for the Horde side stack and treasure, and Castle Hunt for Dun Ordha treasure. (CoB pp. 6?7, RoC pp. 10?11) |
