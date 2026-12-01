// Screenshot staging for Sunny Hollow Garden: `?shot=start`, `?shot=mid` or
// `?shot=harvest` sets up a fixed, deterministic garden so the screenshots show
// the game at its best — beds at several growth stages, the watering can in
// hand, the seed and harvest inventories, and the season calendar.

import { newGame, emptyPlot } from './state.js';

/** Plant a crop in a plot at a given stage, with full water. */
function stagePlot(state, index, crop, stage) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.progress = [0, 0.6, 1.8, 3][stage] || 0;
  plot.water = stage === 3 ? 40 : 100;
}

/** Build the garden shown by a screenshot preset. Returns the state to render. */
export function presetFor(shot) {
  const state = newGame();
  if (shot === 'start') {
    state.tool = 'water';
    state.selectedCrop = 'lettuce';
    stagePlot(state, 0, 'lettuce', 0);
    stagePlot(state, 1, 'lettuce', 1);
    stagePlot(state, 6, 'carrot', 0);
    stagePlot(state, 7, 'carrot', 1);
    stagePlot(state, 12, 'sunflower', 0);
    state.message = 'Day 1 of Spring — plant your first seeds, then water them!';
    return { state, mouse: { x: 560, y: 300 } };
  }
  if (shot === 'mid') {
    state.day = 6;
    state.coins = 34;
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    state.seeds.tomato = 4;
    stagePlot(state, 0, 'lettuce', 3);
    stagePlot(state, 1, 'lettuce', 2);
    stagePlot(state, 2, 'carrot', 1);
    stagePlot(state, 3, 'carrot', 2);
    stagePlot(state, 6, 'sunflower', 2);
    stagePlot(state, 7, 'sunflower', 3);
    stagePlot(state, 8, 'tomato', 1);
    stagePlot(state, 9, 'tomato', 2);
    stagePlot(state, 12, 'pumpkin', 1);
    stagePlot(state, 13, 'pumpkin', 2);
    stagePlot(state, 14, 'lettuce', 1);
    state.plots[3].pest = true;
    state.plots[12].weed = true;
    state.harvest.lettuce = 2;
    state.harvest.carrot = 1;
    state.message = 'Day 6 — Summer is coming! Water the beds and shoo the aphids.';
    return { state, mouse: { x: 700, y: 330 } };
  }
  if (shot === 'harvest') {
    state.day = 15;
    state.coins = 96;
    state.tool = 'harvest';
    state.selectedCrop = 'pumpkin';
    state.soldTotal = 84;
    stagePlot(state, 0, 'pumpkin', 3);
    stagePlot(state, 1, 'pumpkin', 3);
    stagePlot(state, 2, 'tomato', 3);
    stagePlot(state, 3, 'tomato', 2);
    stagePlot(state, 6, 'sunflower', 3);
    stagePlot(state, 7, 'sunflower', 2);
    stagePlot(state, 8, 'carrot', 3);
    stagePlot(state, 9, 'carrot', 2);
    stagePlot(state, 12, 'lettuce', 3);
    stagePlot(state, 13, 'lettuce', 2);
    stagePlot(state, 14, 'pumpkin', 2);
    stagePlot(state, 15, 'tomato', 3);
    state.harvest.pumpkin = 3;
    state.harvest.tomato = 4;
    state.harvest.sunflower = 2;
    state.harvest.carrot = 3;
    state.harvest.lettuce = 5;
    state.harvestedTotal = 17;
    state.message = 'Day 15 — Autumn harvest! Sell the basket before the season ends.';
    return { state, mouse: { x: 480, y: 280 } };
  }
  return { state, mouse: { x: 640, y: 360 } };
}

/** Read the shot name from the page URL, or null for normal play. */
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return shot === 'start' || shot === 'mid' || shot === 'harvest' ? shot : null;
}
