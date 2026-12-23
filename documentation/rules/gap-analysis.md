# Gap analysis and acceptance scenarios

The assistant selects cards and provides a **setup sheet**. Players assemble and shuffle the physical decks, move monsters, resolve combat and score the game. The [historical catalog audits](archive/catalog-audits.md) describe an earlier version of the data.

Printed pages cite *Thunderstone Advance: Rules of Play* (Towers of Ruin) unless otherwise identified. CoB means *Thunderstone Advance: Caverns of Bane*. RoC means *Thunderstone Advance: Root of Corruption*. See the [source index](README.md#releases-and-sources) and [verification record](questions.md).

## What runs today

- The [assistant layout](../../src/app/(assistant)/layout.tsx) builds a selection pool from [cards.json](../../public/cards.json). The [randomizer](../../src/app/(assistant)/randomizer/setup.ts) uses catalog levels, village classes and eligible families. The generic counts in [options.json](../../public/options.json) do not control draws.
- First use defaults to two players, Wilderness, Standard and Towers of Ruin. [Preferences](../../src/app/(assistant)/preferences.tsx) store ownership and active sets separately in the browser. Editing ownership or resetting the randomizer selects all owned boxes, falling back to Towers when the collection is empty. Random draws use only the active selection.
- All seven sets contribute cards. When several base sets are selected, the first available in the order Towers of Ruin, Worlds Collide, Numenera, Starter Set determines board options, supplies and solo defaults. This priority is an app choice. An expansion-only pool cannot generate a game.
- The [setup browser](../../src/app/(assistant)/randomizer/setup-browser.tsx) separates printed scenarios from homebrew challenges. The [setup sheet](../../src/app/(assistant)/randomizer/setup-dialog.tsx) uses each fixed selection’s own sets, board, cards and extras. Only the player count carries over. See [method compatibility](variants.md#setup-compatibility-in-the-app).

## Implementation and test coverage

Run `node --test` from the repository root with Node.js 22.18 or later. The last column describes assertions in the [randomizer tests](../../tests/randomizer.test.mjs) and [preference tests](../../tests/preferences.test.mjs). Physical procedures and displayed instructions require separate checks.

| Feature | Current behavior | Rule basis or status | Automated coverage |
|---|---|---|---|
| Towers player count | Accepts 1–5. One player activates solo settings. | [Box verified](questions.md#officially-confirmed), solo p. 38 | Accepts 1–5 and rejects 0 and 6 |
| Standard selection | Draws four hero families, eight village stacks, one group of each level and one Bearer. | pp. 6–9. [All nine levels](questions.md#community-corroborated) agree with public references. Only Dragon • Fire is pictured on p. 8. | All nine Towers levels, set combinations, counts, distinctness, slot limits and infeasible pools |
| Monster lookup | [Catalog search](../../src/app/(assistant)/catalog/catalog.tsx) also indexes the two Caverns labels, Djinn • Efreet, Colossal – Giant and Ultraterrestrial. The randomizer still draws one entry per family. | [Printed aliases](expansions.md#printed-names-and-catalog-lookup) and [later transcriptions](questions.md#additional-releases) | Alias resolution, reverse lookup, set identity and no duplicate entries |
| [Rules lookup](../../src/app/(assistant)/rules/page.tsx) | The Rules page searches answers, card rulings, notes and sources. It supports topic browsing and a clarifications filter. | See the [verification record](questions.md) for evidence behind advice, house rules and unresolved points. | [Rules tests](../../tests/rules.test.mjs) cover the reference, sources, matching, ranking and clarifications filter. |
| Ten [printed setups](../../public/game-setups.json) | Preserves fixed selections even with repeated monster levels. Two [Caverns aliases](expansions.md#printed-names-and-catalog-lookup) resolve component names. | pp. 7–8, 35–36, CoB pp. 6–7, RoC pp. 10–11 | Names, boards, Bearers, required sets, card types, counts, special extras and first-game levels. Full lists still need comparison with print. |
| Solo advice | The optional filter skips entries marked `solo: false`. Towers adds a reminder to remove Imp and Dire Wolf. The sheet suggests how to handle [gaps](solo.md#closing-a-gap) and Deepstrider if present. | CoB p. 5 recommends omissions. The separate ability restriction on p. 38 always applies in Towers solo. | Filter on and off, locked cards and rerolls. Familiar removal and movement are manual. |
| Warrior and Nightmare supplies | Sheet starts the hall full, uses 3/2/1 cards per hero and 4 per selected village stack, and keeps 3 of each basic. | Reduced stacks and full hall on p. 38. [Basic quantities](questions.md#setup-decisions) remain unresolved. | Checklist and board tests cover reduced hero and village totals and the opening hall. |
| Nightmare opposition | Standard draws three groups covering levels 2 and 3. Random Dungeon permits repeats within that pool. | Level restriction p. 38. Group count and mix are app choices. | Standard level mix, locked redraws and eligible rerolls |
| Random Dungeon | Allows repeated levels and uses a standard Bearer packet. | pp. 8, 10, 37. The packet size is an app choice. | Repeated levels and locks. Packet assembly is manual. |
| 4-4-4 | Draws one group per level. Sheet suggests the remaining pile above the nine-card Bearer packet. | p. 37. [Recommended final step](questions.md#variants-and-scoring) follows Numenera. | Level selection, locks and rerolls |
| Epic Thunderstone | Draws a Bearer and skips the three randomizer decks. The optional 17 / 17 / 16 / 16 hero split appears when Towers is the only selected box. | pp. 5, 37. The [remainder rule](variants.md#epic-thunderstone) is a house rule. | Bearer and empty hero, monster and village selections |
| Treasure and Guardians | Treasure leaves all three group slots available. A Guardian cannot double as the Bearer. | CoB p. 3, RoC pp. 3–4 | Treasure draws, role separation, clearing incompatible extras and rerolls |
| Siege | Requires Root of Corruption and 3–5 players. Draws two groups per level and a Guardian. | RoC p. 5. [Wall damage and endgame questions](questions.md#expansion-verification) remain open. | Player counts, required set, board, six groups, Guardian and absence of Bearer and treasure |
| Setup seeds | The same seed, catalog and settings reproduce the drawn cards. Randomize again generates a new seed. Locked redraws and individual rerolls extend the seed. | App feature | Automatic and custom seeds, all setup methods, locked redraws, rerolls and invalid seeds |
| Share setup | A link opens the setup dialog with the seed and game settings, or a preset and player count. The recipient keeps their saved preferences. | App feature | [Link tests](../../tests/setup-link.test.mjs) cover deployment paths, special characters, random draws, presets, challenges and invalid links. |
| Locks and individual rerolls | Retains locked cards and replaces only the requested slot on a single reroll. | App feature | Eligibility, duplicates, reserved slots, fixed selections, extras and exhausted pools |
| [Prepare Table](../../src/app/(assistant)/randomizer/prepare-table.tsx) | Check off cards, groups and supplies for the current setup. A single reroll keeps checks for remaining items. A new draw or closing the dialog clears the checklist. | App feature | [Checklist tests](../../tests/table-cards.test.mjs) cover selections, side decks, supply totals, fixed and variant setups and a monster replacement. |
| [Board view](../../src/app/(assistant)/randomizer/table-board.tsx) | Shows the opening hall and village stock. Checks are shared with the checklist. Unrestricted stacks that exceed the printed spaces appear beside the board. | [Board diagram](setup.md#reading-the-boards), pp. 6, 8–9, 18, 37–38 and RoC p. 5. Overflow placement is an app choice. | [Board tests](../../tests/board-layout.test.mjs) cover printed slots, fixed setups, solo openings, Epic, Siege, Starter Set, overflow and checklist coverage. |
| [The Ash Road](../../src/app/(assistant)/randomizer/challenges.ts) | Four Towers chapters offer progressively fewer village stacks with Light. | Homebrew | Difficulty sequence, Light counts, boards, levels and valid selections |
| [Setup analysis](#setup-analysis) | Rates the current setup and warns about resource shortages and difficult opposition. | App advice | [Analysis tests](../../tests/setup-analysis.test.mjs) cover sources, enemy effects, ratings, rerolls, shared links and variants. |
| Collection and settings | Saves ownership separately from options and recovers from unusable storage. | App feature | Reload, ownership edits, invalid preferences and storage failures |

### Setup analysis

The [analysis](../../src/app/(assistant)/randomizer/setup-analysis.ts) offers play advice. It never changes the draw or the selected solo difficulty. *Thunderstone Advance: Rules of Play* recommends matching resources to the opposition on p. 10. The app chooses the following thresholds. Card text takes priority under the First Rule on p. 12.

Count each selected level 1 hero family and village stack once for each resource it can provide. Include conditional bonuses when the selected stacks supply the necessary traits, such as a Wizard for Force Blast. Exclude basic Torches, later upgrades, Trophies, treasure and bonuses restricted to specific enemies. The count measures options, without predicting purchases, equipment, XP or the contents of a hand.

| Factor | Points toward the estimate |
|---|---|
| Board and settings | Add 1 each for Dungeon, a Guardian, and Warrior, Nightmare or Hard solo play. |
| Monster levels | Add 1 for no level 1 groups and 1 if more than a third of the groups are level 3. |
| Light | Add 1 per source short of three. Below three, add 1 if an enemy reduces Light or requires Darkness to be cleared. Add 1 if an enemy cancels non-hero Light and no level 1 hero supplies it. |
| Magic Attack | Add 1 for zero sources. If an enemy requires Magic Attack, ignores Physical Attack or penalizes attacks without magic, add 2 more for zero sources or 1 for a single source. |

**Easy** scores 0, **Moderate** 1–2, **Hard** 3–4 and **Expert** 5 or more. The Ash Road keeps its authored ratings. Epic shows **Variable** because the app has no named stacks to assess. See *Thunderstone Advance: Rules of Play*, pp. 18, 24–25, 28 and 37–38 for Darkness, traits, boards and variants.

### Additional releases

Only hero families containing level 1 enter the draw. The eleven standalone level 4 upgrades in Into the Abyss can supplement matching Worlds Collide families. Worlds Collide and Into the Abyss each add two Guardians. Numenera adds settings, treasure and separate solo difficulties. The Starter Set can use a smaller village layout.

The tests cover catalog counts, Isri’s 6 / 6 / 2 distribution, all twenty Into the Abyss hero entries, selected Guardians, Starter Set restrictions, Numenera settings and difficulty changes. The sheet identifies Isri’s exception at full supply, suggests Doomspawn order and distinguishes Numenera solo losses from Towers. See [release evidence and outstanding questions](questions.md#additional-releases) for the limits of these checks.

## Proposed validation and test scenarios

These are engineering checks. Some exercise the selection logic, others require reading the setup sheet or playing with the physical components.

| Given | Expected result | Rule basis |
|---|---|---|
| Standard Towers, players 0 through 6 | Accept 1–5. Reject 0 and 6 as outside the box range. With 1 (Solo Play), 3 and 5 players, prepare 12 cards per player and stock 3, 9 and 15 of each basic respectively. | Towers box and pp. 5, 7–9, 38 |
| Repeated monster levels or missing cards | Skip repeated levels. Report an infeasible setup if any level or the Bearer is missing, fewer than four hero types are available or fewer than eight village stacks fit. | pp. 6, 8–9 |
| Three early item draws | Accept two, skip the third and continue to eight stacks. Allow zero of a subtype if eight other stacks fit. | pp. 8–9 |
| Base Bearer packet | Positions 21 and 31 are legal before dealing. Position 20 fails. Reveal the identity and keep the position hidden. | pp. 5, 8 |
| Dungeon versus Wilderness | Fill 3 or 4 ranks respectively in standard multiplayer. At rank 3 with 1 Light apply −4 or −2 Attack respectively. Ignore setup Raid and Breach. | pp. 8, 18, 21, 28 |
| Horde in Tower of Corruption | Count ten placeholders in the deck. The first two hall reveals of placeholders become Health 4 and 5 Soulstolen from the side stack. | pp. 5, 8, 21, 35 |
| Fixed setup | Compare every hero, village stack, monster group, board, Bearer and extra with the [four base](variants.md#fixed-setups) and [six expansion](expansions.md#printed-scenarios) tables. | pp. 7–8, 35–36, CoB pp. 6–7, RoC pp. 10–11 |
| Solo difficulty | Solo Play opens empty and deals to the highest rank at first turn end. Warrior and Nightmare open full with reduced stacks. Nightmare excludes level 1. | p. 38 |
| Solo fight and movement | Leave an undefeated monster in place. A removal defers refill and protects rank 1 that turn. A full hall with no removal ejects rank 1 into the face-down score pile on a normal push. | p. 38 |
| Solo gap on Dungeon | With A in rank 1 and B in rank 3, draw into rank 3. B moves to rank 2 and A stays in rank 1. | [Recommended interpretation](solo.md#closing-a-gap) of p. 38 |
| Bearer reaches rank 1 | Multiplayer ends at turn end. Solo continues until defeat or escape, advancing remaining monsters even with an empty deck. A tied solo score loses. | pp. 24, 38 |
| Epic with three players | From the top count 12 level 1, 10 level 2, 6 level 3, then 4 level 3 shuffled with the Bearer. Adding a second box should hide the Towers-only split. | pp. 5, 37 and [house rule](variants.md#epic-thunderstone) |
| 4-4-4 on either board | Reserve four level 2 and four level 3 with the Bearer. Open with three level 1 monsters on Dungeon or four on Wilderness. For Towers alone, shuffle the remaining 19 or 18 respectively above the bottom nine. | pp. 5, 28, 37 and [recommended order](questions.md#variants-and-scoring) |
| Missing components | The Map can appear without Deepstrider. Horde needs both placeholders and Soulstolen. The app tracks boxes, so players must check individual copies. | pp. 5, 8–9, 21, 29, 31 |
| Ichor Pit or Monster Problems | Reproduce the [worked examples](expansions.md#worked-dungeon-examples). Expect 37 dungeon cards with the Soulstolen separate, or 32 with the twelve thralls separate. Avoid double-counting Ambusher reprints. | CoB pp. 2–3, 6, RoC pp. 2–3, 9–10 |
| Siege with 3, 4 or 5 players | Prepare 4, 5 or 5 files respectively, five wall tokens per file and one face-down card in rank 3 per file. Take 15 monsters per level, then add the Guardian. | RoC p. 5 |
