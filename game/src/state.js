// Game state for Sunny Hollow Garden: one object holds the whole garden, the
// player's coins and inventories, the calendar, and the message log. Nothing here
// touches the canvas; render.js draws this state, garden.js changes it.

import { CROPS, CROP_ORDER, SEASON_LENGTH } from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;
export const GOAL_COINS = 150;
export const LAST_DAY = SEASONS_TOTAL_DAYS();

function SEASONS_TOTAL_DAYS() {
  return SEASON_LENGTH * 4;
}

/** A fresh empty plot: no crop, dry soil, nothing bothering it. */
export function emptyPlot() {
  return { crop: null, progress: 0, stage: 0, water: 0, pest: false, weed: false };
}

/** A fresh game: some starter seeds, a few coins, day 1 of Spring. */
export function newGame() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    harvest[id] = 0;
  }
  seeds.lettuce = 6;
  seeds.carrot = 4;
  seeds.sunflower = 3;
  seeds.tomato = 2;
  seeds.pumpkin = 1;
  return {
    day: 1,
    coins: 12,
    seeds,
    harvest,
    plots,
    tool: 'water',
    selectedCrop: 'lettuce',
    soldTotal: 0,
    harvestedTotal: 0,
    message: 'Welcome to Sunny Hollow! Plant seeds, water them, harvest when ripe.',
    log: [],
    over: false,
    won: false,
    muted: false,
  };
}

/** How far along a plot's crop is, as a share of its grow time. */
export function plotProgressShare(plot) {
  if (!plot.crop) return 0;
  return Math.min(1, plot.progress / CROPS[plot.crop].growDays);
}

/** Coins sitting in the harvest basket if everything were sold now. */
export function basketValue(state) {
  let value = 0;
  for (const id of CROP_ORDER) value += state.harvest[id] * CROPS[id].sellPrice;
  return value;
}

/** Total harvested crops in the basket. */
export function basketCount(state) {
  let count = 0;
  for (const id of CROP_ORDER) count += state.harvest[id];
  return count;
}
