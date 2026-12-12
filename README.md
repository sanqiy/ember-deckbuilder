# ember-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sanqiy/ember-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sanqiy/ember-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Emberfall — a roguelike deckbuilder that plays offline in a desktop browser. Climb the
nine floors of the Ashen Stair, build a deck of fire and ash, read every
enemy's intent before it lands, and face the Pyre Matriarch at the top.
Death ends the run — the next climb deals a different stair.

## How to play

Serve the `game/` folder with any static file server and open it, for
example `python3 -m http.server -d game 8080`, then visit the local page
in Chrome. No network requests, no build step, no dependencies.

- **Map** — click a glowing room (or use arrow keys + Enter) to climb.
  Battles, elites, shops, rests, events and treasure branch toward the boss.
- **Combat** — you have 3 Energy a turn and a hand of 5 cards. Click a card
  to play it; attacks ask you to click their target. Number keys `1`–`5`
  select cards, `Space`/`E` ends the turn. The bubble above each enemy is
  its intent: what it will do when your turn ends.
- **Build** — after each fight, draft 1 of 3 cards from a pool of 24
  (attacks, skills and powers, each with an upgraded form). Collect up to
  10 different relics, spend gold in shops, rest to heal or upgrade, and
  gamble on strange events.
- **Statuses** — Burn ticks down each turn, Weak softens attacks,
  Vulnerable makes hits land half again as hard, Strength feeds every blow.
- `D` views your deck, `?` opens help, `M` mutes the synth sound.

Add `?seed=1234` to the address for a reproducible run.

## What's inside

- `game/index.html` + `game/style.css` — the ember-lit stage and screens.
- `game/src/data.js` — 24 cards, 9 creatures with intent patterns, 10
  relics, 5 events.
- `game/src/art.js` — all illustration as code-drawn inline SVG.
- `game/src/audio.js` — WebAudio sound effects and campfire ambience.
- `game/src/game.js` — run state, map generation, combat rules, rendering,
  keyboard and mouse input.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — battle, map, reward and boss, rendered by the game.

MIT licensed; see `LICENSE`.

## Run it

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080 in Chrome
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
