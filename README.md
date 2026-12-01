# 🌻 Sunny Hollow Garden

[![best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kongkong070/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kongkong070/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser.
Plant seeds, water the beds, shoo away aphids, harvest ripe crops, and sell
them at the market — earn 150 coins before the 28-day season ends.

## How to play

- **Plant** (key `2`, or `Q`/`W`/`E`/`R`/`T` to pick a seed): click an empty
  bed. Each crop has its own grow time, seed price and sale price.
- **Water** (key `1`): click a planted bed with the watering can. Crops only
  grow in watered soil, and moisture dries out overnight.
- **Harvest** (key `3`): click a ripe crop to put it in the basket.
- **Shovel** (key `4`): clear pests, weeds, or a planted bed.
- **Sell** (`S`): sell everything in the basket for coins.
- **End Day** (`Space`): crops grow, the season may turn, and pests may visit.
- **Mute** (`M`): toggle the synth sounds and melody.

## Depth

- **Five crops** on different schedules: Lettuce (2 days), Carrot (3),
  Sunflower (3), Tomato (4), Pumpkin (6) — quick cash now or a slow, heavy
  pumpkin later.
- **Seasons**: Spring, Summer, Autumn, Winter — seven days each. A crop in
  its favourite season grows twice as fast; Winter slows everything else.
- **Water and soil carry between days**: moisture left at dusk is still
  there at dawn, but it dries a little every night.
- **Pests and weeds**: aphids stop a plant growing until you shoo them off;
  weeds need pulling.
- **Goal**: sell 150 coins of crops by Day 28.

## Structure

- `game/index.html` — the page, one canvas, no network requests.
- `game/src/crops.js` — the crop catalogue and the season calendar.
- `game/src/state.js` — the game state: beds, coins, inventories, calendar.
- `game/src/garden.js` — planting, watering, harvesting, selling, ending days.
- `game/src/render.js` — everything drawn on the canvas, beds to calendar.
- `game/src/audio.js` — synth sound effects and melody (Web Audio, no files).
- `game/src/input.js` — mouse and keyboard handling.
- `game/src/shots.js` — deterministic staged gardens for the screenshots.
- `game/src/main.js` — bootstrap and render loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's vendored library.

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
