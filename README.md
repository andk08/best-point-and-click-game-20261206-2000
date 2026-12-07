[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/andk08/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/andk08/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Warung Mie Tengah Malam

A complete, original point and click game that plays offline in a desktop
browser. Past midnight in a Jakarta alley, Pak Darno keeps his noodle stall
open for everyone who is lost — including Nara, a small spirit who has
forgotten the way home. Warm her up, light her paper lantern, and walk her
home before dawn.

## How to play

- **Click the glowing things**: the noodle pot, the hanging lantern, and
  Nara herself. Pak Darno answers when you click him, too.
- **The puzzle follows the story**: cook your dry noodles in the pot, give
  the hot bowl to Nara, take the paper lantern she trusts you with, borrow
  the stall lantern's flame for one old coin, and bring the lit lantern back
  to her. Every step comes from a line somebody just said — never from
  combining everything with everything.
- **The NPCs remember**: Darno and Nara answer differently after each step,
  and the dialogue keeps track of what you have already done.
- **Inventory**: the strip at the bottom holds what you carry. Click an
  item to select it; click a hotspot to use it.
- Keyboard: `1`–`4` jump to the hotspots, `Space`/`Enter` advances dialogue,
  `M` mutes the synthesized sounds.

The game ends when Nara finds her way home — then you can play again.

## Run it

No build step, no dependencies, no network requests. Serve `game/` with any
static server and open `index.html` in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

All art is drawn in code on a canvas, all sounds are synthesized with
WebAudio — no assets, no downloads.

## Layout

- `game/index.html` — the page, one canvas, one module script.
- `game/src/config.js` — canvas size, palette, hotspot and bar geometry, items.
- `game/src/state.js` — inventory, story flags, dialogue queue.
- `game/src/story.js` — the puzzle and every dialogue line, step by step.
- `game/src/art.js` — the painted scene: sky, rooftops, stall, pot, lantern,
  Darno, Nara, steam and fireflies.
- `game/src/inventory.js` — the inventory strip and the drawn item icons.
- `game/src/audio.js` — synthesized sound effects (WebAudio, no files).
- `game/src/input.js` — mouse and keyboard, hit-testing the same layout.
- `game/src/render.js` — each frame: scene, hotspots, dialogue, inventory,
  ending overlay.
- `game/src/shots.js` — the four screenshot scenes, staged by playing the
  real story forward (`?shot=cover|mie|lampion|pulang`).
- `game/src/main.js` — boot and the game loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game in a browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

`1-cover.jpg` — the opening: the stall, Darno, Nara, three glowing
hotspots, Darno's greeting and two objects in the inventory strip.
`2-mie.jpg` — the noodles cooked, a hot bowl in the strip.
`3-lampion.jpg` — the paper lantern lit from the stall lantern.
`4-pulang.jpg` — the ending: Nara walks home in the lantern light.

---

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.
