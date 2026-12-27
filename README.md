# Thunderstone Assistant

Prepare a game of **Thunderstone Advance** with the cards you own. Generate a random setup from any of the seven sets in the catalog, pick one of 10 official scenarios, browse the cards or look up a rule during play.

## Install on your device

Open the site over HTTPS. Select **Install** in the header when available, or use your browser’s **Install app** or **Add to Home Screen** menu option.

On iPhone or iPad, open the site in Safari and tap **Share → Add to Home Screen**. Turn on **Open as Web App** if shown, then tap **Add**.

The Thunderstone icon opens the randomizer in a standalone window. You still need a connection to load the app.

## Prepare a game

- **My Collection.** Open `/collection` to mark the base sets and expansions you own. Editing the collection selects those boxes in the randomizer. Change the selection for an individual game without changing ownership. **Use my sets** restores the collection, while **Reset** also resets the other game settings. With an empty collection, the default is Towers of Ruin.
- **First game.** On the home page, choose *First Game Setup* from the *Towers of Ruin* scenarios. Follow the displayed instructions to prepare the table.
- **Random setup.** Choose one or more base sets from *Towers of Ruin*, *Worlds Collide*, *Numenera* and *Starter Set*. Add any of *Caverns of Bane*, *Root of Corruption* and *Into the Abyss*. Choose the player count, board and setup method, then select **Randomize**. For mixed collections, the setup sheet shows each card's set and uses the first selected base in the order listed here for the board and basic supplies.
- **Setup analysis.** The setup dialog warns about scarce Light, limited Magic Attack and tough monster combinations. Expand **Estimated difficulty** to see which heroes and village cards can help. The [estimate](documentation/rules/gap-analysis.md#setup-analysis) updates after each reroll and leaves the draw unchanged. Challenges keep their chapter ratings. Epic shows **Variable** because you shuffle the stacks yourself.
- **Share a setup.** Choose **Share setup** in the setup dialog to copy a link. Opening it shows the same random draw, official scenario or challenge with the same player count. The link includes the results of locked draws and rerolls. Each player starts with a fresh checklist and no active locks. Closing the shared setup returns to the recipient’s own settings.
- **Replay a seed.** Keep the generated **Seed** or enter your own. Use **Copy seed** to save just the seed. Enter the entire seed, including any parts after `~`, with the same sets and game settings to reproduce a draw. Choose **New seed** to replace it before drawing.
- **Lock cards.** In a random setup, select any hero, monster group or village card to keep it across draws. Choose **Randomize again** to generate a new seed and redraw the rest. Select a locked card to release it, or choose **Unlock all**. Closing the dialog clears all locks.
- **Reroll one card.** Select the circular arrow beside a random draw to replace just that card. The arrow is disabled for locked cards and when no other eligible card fits. Manually chosen extras and fixed scenarios stay as selected.
- **Prepare Table.** Open a generated setup, official scenario or challenge and choose **Prepare Table**. Check off each stack or card as you retrieve it. Supply totals include starting decks. **Back to setup** keeps your checks and locks. Rerolling one card keeps checks for the cards still in the setup. **Clear checks** resets the checklist without changing the game.
- **Board.** In **Prepare Table**, switch from **Checklist** to **Board** to see where the selected stacks go. Select a stack to check it off in both views. The diagram shows village stock after dealing starting decks. The hall shows how to deal the opening ranks. Your physical shuffle determines which monsters appear.
- **Card lookup.** Open **Card Catalog** at `/catalog`. Search by name, filter by set, card type or class, and group results by family to compare related cards. Alternate monster names work too. For example, searching for *Undead • Soulstolen* finds *Undead • Horde*. Turn on **My collection only** to see cards from your boxes.
- **Rules lookup.** Open **Rules** at `/rules`. Search by keyword or card name, or browse a topic. Try *Phoenix*, *solo scoring* or *4-4-4*. Turn on **Clarifications only** to see card rulings and entries with errata, interpretations or other notes. Each result includes its source. Use **Reset filters** to browse the full reference again.

The app saves your collection and randomizer settings in this browser’s local storage without an account. Clearing site data removes them. If storage is unavailable, edits last until you reload or close the tab. Closing the setup dialog clears the game, locks and checklist. **Randomize again** starts a fresh checklist and keeps locked cards.

## Run locally

Use Node.js 22.18 or later and npm to run both the app and the TypeScript tests. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the randomizer](http://localhost:3000) or [the catalog](http://localhost:3000/catalog).

## Development

The app uses Next.js App Router, React, TypeScript and Material UI.

| Command | Purpose |
| --- | --- |
| `node --test` | Check rules search, official scenarios, random selection, collections and local storage |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Deploy to GitHub Pages

1. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
2. Push the [deployment workflow](.github/workflows/deploy.yml) and app changes to `master`.
3. Open **Actions → Deploy to GitHub Pages**. Follow the site link in the successful deployment. To redeploy manually, select **Run workflow** on `master`.

Each push to `master` runs the tests, builds the static site and publishes only `out/`. GitHub supplies the site's base path to the build through `PAGES_BASE_PATH`. No custom secrets or `gh-pages` branch are needed.

For regular local development, leave `PAGES_BASE_PATH` unset. This keeps `npm run dev` and `npm run build` followed by `npm start` at the domain root.

## Cards and setup rules

The [card catalog](public/cards.json) and [official scenarios](public/game-setups.json) supply the data used by the [randomizer](src/app/(assistant)/randomizer/setup.ts). The [tests](tests/randomizer.test.mjs) check that scenario cards resolve within the required sets.

Start with the [rules index](documentation/rules/README.md) for setup and play. The [verification record](documentation/rules/questions.md) distinguishes official rulings, community evidence, recommendations and open questions. Before changing card data or selection logic, compare the [implementation gap analysis](documentation/rules/gap-analysis.md) with the relevant rulebook and record any [unresolved rulings](documentation/rules/questions.md#unresolved).

The [rules reference](src/app/(assistant)/rules/reference.ts) reads the Markdown tables for card rulings, turn actions, glossary terms, monster levels and Siege at build time. Edit those tables to update the corresponding results. For other topics, keep the short answers and source citations in `reference.ts` aligned with the guides. [Search](src/app/(assistant)/rules/search.ts) runs locally in the browser.

## License

[MIT](LICENSE)
