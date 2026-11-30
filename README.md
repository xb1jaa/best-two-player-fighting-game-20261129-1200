# Lantern Brawl

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/xb1jaa/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/xb1jaa/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard)

A complete, original two-player fighting game that plays offline in a desktop browser from its own files. Ember, keeper of the pier lanterns, duels Tide, the wave duelist, on a floating lantern pier at dusk. First to two rounds wins.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). No network, no build step.

| | Move | Jump | Block | Quick jab | Heavy kick |
|---|---|---|---|---|---|
| **P1 — Ember** | A / D | W | S | F | G |
| **P2 — Tide** | ← / → | ↑ | ↓ | , | . |

- **Jab** — fast, short reach, 5 damage.
- **Heavy kick** — slower wind-up, long reach, 11 damage, big knockback.
- **Block** — hold to guard; blocked hits deal 1 chip damage. A block only stops attacks from the front.
- **Rounds** — best of 3, 60-second timer. A timeout goes to the fighter with more health.
- Enter starts a match, R restarts, D toggles a demo bout (AI vs AI), M mutes.

## What is inside

- `game/index.html` — the page and canvas.
- `game/src/config.js` — every tuning number in one place.
- `game/src/input.js` — keyboard intents with edge detection.
- `game/src/fighter.js` — fighter physics and state machine.
- `game/src/combat.js` — hit resolution, hit-stop, sparks and rings.
- `game/src/stage.js` — the lantern pier: dusk sky, moon, sea, swaying lanterns, drifting embers.
- `game/src/render.js` — procedural fighter art, health bars, banners, title screen.
- `game/src/audio.js` — synthesized WebAudio effects, no audio files.
- `game/src/demo.js` — the demo AI that plays both sides.
- `game/src/main.js` — match loop, rounds, timer, screenshot states.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

`?shot=title`, `?shot=fight`, `?shot=hit` and `?shot=ko` stage the game for its four screenshots: title screen, mid-fight, a heavy kick landing, and a round ending with a winner.

## License

MIT — see `LICENSE`.
