// Input for Sunny Hollow Garden: mouse clicks on plots and sidebar buttons,
// and keyboard shortcuts for tools, selling, ending the day and restarting.

import { CROP_ORDER } from './crops.js';
import { COLS, ROWS } from './state.js';
import { plotRect, hitSidebar } from './render.js';
import { plantSeed, waterPlot, harvestPlot, clearPlot, sellBasket, buySeed, endDay, say } from './garden.js';
import { playSound, ensureAudio, startMelody, stopMelody } from './audio.js';

/** Convert a pointer event into canvas coordinates (the canvas is 1280x720). */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

/** Which plot (if any) sits under a canvas point. */
export function plotAt(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function applyTool(state, index) {
  if (state.tool === 'seed') return plantSeed(state, index) ? 'plant' : null;
  if (state.tool === 'water') return waterPlot(state, index) ? 'water' : null;
  if (state.tool === 'harvest') return harvestPlot(state, index) ? 'harvest' : null;
  if (state.tool === 'shovel') return clearPlot(state, index) ? 'plant' : null;
  return null;
}

/** Handle a click at canvas coordinates. Returns nothing; plays sounds itself. */
export function handleClick(state, x, y) {
  ensureAudio();
  if (state.muted) stopMelody();
  else startMelody();
  if (state.over) return;
  const side = hitSidebar(x, y);
  if (side) {
    if (side.kind === 'tool') {
      state.tool = side.id;
      say(state, `Tool: ${side.id}. Click a bed to use it.`);
    } else if (side.kind === 'buy') {
      if (buySeed(state, side.id)) playSound('coin');
    } else if (side.kind === 'sell') {
      if (sellBasket(state)) playSound('coin');
    } else if (side.kind === 'endday') {
      endDay(state, Math.random);
      playSound(state.over ? (state.won ? 'win' : 'lose') : 'day');
    }
    return;
  }
  const index = plotAt(x, y);
  if (index >= 0) {
    const sound = applyTool(state, index);
    if (sound) playSound(sound);
  }
}

/** Handle a key press. `restart` is called with a fresh state when the player restarts. */
export function handleKey(state, key, restart) {
  const lower = key.toLowerCase();
  if (lower === 'r' && state.over) {
    restart();
    return;
  }
  if (state.over) return;
  if (lower === ' ') {
    endDay(state, Math.random);
    playSound(state.over ? (state.won ? 'win' : 'lose') : 'day');
    return;
  }
  if (lower === 's') {
    if (sellBasket(state)) playSound('coin');
    return;
  }
  if (lower === 'm') {
    state.muted = !state.muted;
    if (state.muted) stopMelody();
    else {
      ensureAudio();
      startMelody();
    }
    say(state, state.muted ? 'Sound off. Press M to turn it back on.' : 'Sound on!');
    return;
  }
  const tools = { 1: 'water', 2: 'seed', 3: 'harvest', 4: 'shovel' };
  if (tools[lower]) {
    state.tool = tools[lower];
    say(state, `Tool: ${tools[lower]}.`);
    return;
  }
  const cropIndex = ['q', 'w', 'e', 'r', 't'].indexOf(lower);
  if (cropIndex >= 0) {
    state.selectedCrop = CROP_ORDER[cropIndex];
    state.tool = 'seed';
    say(state, `Seeds: ${CROP_ORDER[cropIndex]} selected. Click an empty bed.`);
  }
}
