# Hanafuda English Enhanced

An **AI-assisted** English adaptation of [C-W-Z’s Hanafuda Koi-Koi](https://github.com/C-W-Z/hanafuda). The translation, interface changes, gameplay fixes and automated tests were developed with OpenAI Codex. Credit for the original game goes to C-W-Z.

## Play offline

Extract the complete folder and open `index.html` in a modern browser. No server, account or build step is required. Keep the same browser profile and path for local saves. Private browsing or storage restrictions may prevent saving.

- Choose Play to set the rules and difficulty. Tutor aims to help you, Casual uses simple moves, Tactical values card types, Strategic weighs combinations and Expert searches simulated games.
- Fair play is on by default. The search AI samples unseen cards and the game keeps the shuffled draw order after a legal deal. Turn off Fair play in Options for Classic mode, which permits hidden information and optional draw adjustments.
- Press **G** for the illustrated guide or **A** to access actions with Tab and Enter. Escape closes a panel. Options includes month labels and separate card and round volumes.
- The stop prompt shows the points at risk. Resume restores the latest saved decision or round end. History keeps 30 completed matches with round calculations. JSON export covers statistics and rules only.

## Changes and checks

This edition adds English menus and a responsive table. It fixes delayed deals, save validation, Strategic month selection and optional scoring. The cup remains an animal and can also count once as a plain. With cumulative brights enabled, each qualifying set scores once, including both four-bright sets within five brights.

Run `node tests/run.cjs 0 1 2 3 4` with modern Node.js for seeded offline matches. The harness simulates drawing and browser storage. It checks scoring examples, delayed deals, card integrity, resume, history and match totals.

## Credits

Original game © 2023 C-W-Z. See the [GNU GPL v3 license](LICENSE) and [original README](README.upstream.md). Original card artwork by [Louie Mantia](https://commons.wikimedia.org/wiki/User:Louiemantia) via [Sakura](https://en.wikipedia.org/wiki/Sakura_(card_game)), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The new wave background is separate from the original card artwork.
