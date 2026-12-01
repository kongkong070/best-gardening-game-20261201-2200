// Bootstrap for Sunny Hollow Garden: wires the canvas, the state, input and the
// render loop together. A `?shot=` URL shows a staged garden for screenshots;
// otherwise a fresh game starts on day 1.

import { newGame } from './state.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { canvasPoint, handleClick, handleKey } from './input.js';
import { presetFor, shotFromUrl } from './shots.js';
import { ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = newGame();
let mouse = { x: 640, y: 360 };
let staged = false;

const shot = shotFromUrl();
if (shot) {
  const preset = presetFor(shot);
  state = preset.state;
  mouse = preset.mouse;
  staged = true;
}

function restart() {
  state = newGame();
  mouse = { x: 640, y: 360 };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = canvasPoint(canvas, event);
});

canvas.addEventListener('pointerdown', (event) => {
  mouse = canvasPoint(canvas, event);
  ensureAudio();
  handleClick(state, mouse.x, mouse.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key, restart);
});

// The render loop: redraw every frame so the cursor, the water bars and the
// season calendar always match the state, even when nothing else changes.
function frame() {
  drawGame(ctx, state, staged ? mouse : mouse);
  if (status.textContent !== state.message) status.textContent = state.message;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
