<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Design and React

Prioritize the use of MUI components, and the creation of reusable components over single-use elements.

## Game rules and randomizer changes

Start with the [rules index](documentation/rules/README.md). Official rulebooks in [documentation/sources/](documentation/sources/) are the primary source of truth for their named editions and releases. For Towers of Ruin, use *Thunderstone Advance: Rules of Play* and observe its First Rule on printed p. 12 when card text conflicts with a general rule.

Check the applicable setup method, board, player count and difficulty before changing selection logic or catalog data. Cite the rulebook title and printed page when documenting a rule. Keep optional variants, play hints and implementation deductions identifiable. Verify other editions and expansions against their own official sources.

Use the [gap analysis](documentation/rules/gap-analysis.md) to distinguish catalog defaults from implemented behavior. Record conflicting wording, unreadable evidence and missing rulings in [open questions](documentation/rules/questions.md) until verified.
