// Renderer for Sunny Hollow Garden: draws the whole game on one canvas — the
// top bar with the season calendar, the seed shop on the left, the beds in the
// middle, the harvest basket on the right, and the watering can at the cursor.

import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, stageName } from './crops.js';
import { COLS, ROWS, GOAL_COINS, LAST_DAY, basketCount, basketValue } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const GARDEN_X = 268;
const GARDEN_Y = 96;
const PLOT_W = 112;
const PLOT_H = 118;
const GAP_X = 12;
const GAP_Y = 14;

/** Pixel rectangle of a plot, so input.js can hit-test clicks. */
export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GARDEN_X + col * (PLOT_W + GAP_X),
    y: GARDEN_Y + row * (PLOT_H + GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Which sidebar button (if any) sits under a point: seed rows, tool buttons, sell, end day. */
export function hitSidebar(x, y) {
  if (x >= 16 && x <= 244) {
    const tools = [
      { id: 'water', y: 150 }, { id: 'seed', y: 196 },
      { id: 'harvest', y: 242 }, { id: 'shovel', y: 288 },
    ];
    for (const t of tools) {
      if (y >= t.y && y <= t.y + 40) return { kind: 'tool', id: t.id };
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const rowY = 386 + i * 58;
      if (y >= rowY && y <= rowY + 54) return { kind: 'buy', id: CROP_ORDER[i] };
    }
  }
  if (x >= 1016 && x <= 1264) {
    if (y >= 560 && y <= 604) return { kind: 'sell' };
    if (y >= 616 && y <= 668) return { kind: 'endday' };
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8dd9';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(-14, -16, 6, 12);
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -14);
  ctx.lineTo(28, -8);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath();
  ctx.arc(27, -13, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd0ff';
  ctx.beginPath();
  ctx.arc(30, -6, 2, 0, Math.PI * 2);
  ctx.arc(33, 0, 2, 0, Math.PI * 2);
  ctx.arc(29, 4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = '#e8dcc3';
    ctx.beginPath();
    ctx.arc(-6, -4, 3, 0, Math.PI * 2);
    ctx.arc(6, -2, 3, 0, Math.PI * 2);
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = '#3f9e4d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = '#69b34c';
    ctx.beginPath();
    ctx.ellipse(-7, -14, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, -14, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-11, -20, 12, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(11, -20, 12, 6, 0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -28, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const fruitR = stage === 3 ? 9 : 5;
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(6, -2);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
    } else if (crop.id === 'sunflower') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13, -30 + Math.sin(a) * 13, 6, 3, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(0, -30, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'lettuce') {
      ctx.beginPath();
      ctx.arc(0, -12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c4e89a';
      ctx.beginPath();
      ctx.arc(0, -16, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -14, fruitR, 0, Math.PI * 2);
      ctx.arc(9, -10, fruitR, 0, Math.PI * 2);
      if (stage === 3) ctx.arc(0, -24, fruitR, 0, Math.PI * 2);
      ctx.fill();
      if (crop.id === 'pumpkin') {
        ctx.strokeStyle = '#c96a12';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-8, -14, fruitR, -1.2, 1.2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPlot(ctx, state, index) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const wet = plot.water > 0;
  ctx.fillStyle = wet ? '#6b4a2f' : '#8a6a45';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = wet ? '#5a3d26' : '#75573a';
  roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 26, 8);
  ctx.fill();
  // Soil ridges.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + 6 + i * 22);
    ctx.lineTo(r.x + r.w - 10, r.y + 6 + i * 22);
    ctx.stroke();
  }
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    drawPlant(ctx, crop, plot.stage, r.x + r.w / 2, r.y + r.h - 34, 1);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      plot.stage === 3 ? `${crop.name} — Ripe!` : `${crop.name} ${stageName(plot.stage)}`,
      r.x + r.w / 2, r.y + r.h - 8,
    );
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h - 8);
  }
  // Water bar.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 8, r.y + r.h - 24, r.w - 16, 5);
  ctx.fillStyle = '#4db2ff';
  ctx.fillRect(r.x + 8, r.y + r.h - 24, (r.w - 16) * (plot.water / 100), 5);
  if (plot.pest) {
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 18, r.y + 16, 5, 0, Math.PI * 2);
    ctx.arc(r.x + r.w - 28, r.y + 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('APHIDS!', r.x + 8, r.y + 20);
  }
  if (plot.weed) {
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 30);
    ctx.lineTo(r.x + 10, r.y + 14);
    ctx.moveTo(r.x + 18, r.y + 30);
    ctx.lineTo(r.x + 18, r.y + 12);
    ctx.moveTo(r.x + 22, r.y + 30);
    ctx.lineTo(r.x + 26, r.y + 16);
    ctx.stroke();
  }
  if (plot.stage === 3) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('✦', r.x + r.w - 8, r.y + 44);
  }
}

function drawCalendar(ctx, state) {
  const x0 = 860;
  const y0 = 10;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, x0 - 8, y0 - 2, 412, 48, 10);
  ctx.fill();
  const current = seasonOf(state.day);
  SEASONS.forEach((season, i) => {
    const sx = x0 + i * 100;
    const active = season.id === current.id;
    ctx.fillStyle = active ? season.color : 'rgba(255,255,255,0.18)';
    roundRect(ctx, sx, y0 + 4, 92, 20, 6);
    ctx.fill();
    ctx.fillStyle = active ? '#20301c' : '#e8f0e0';
    ctx.font = `${active ? 'bold ' : ''}12px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(season.name, sx + 46, y0 + 18);
    for (let d = 0; d < SEASON_LENGTH; d++) {
      const dayNum = i * SEASON_LENGTH + d + 1;
      const dx = sx + 10 + d * 11;
      const dy = y0 + 34;
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fillStyle = dayNum < state.day ? season.color : 'rgba(255,255,255,0.25)';
      ctx.fill();
      if (dayNum === state.day) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  });
}
/** Draw the whole game for the current state. `mouse` is {x, y} in canvas pixels. */
export function drawGame(ctx, state, mouse) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#aee3f5');
  sky.addColorStop(0.35, '#cdeec2');
  sky.addColorStop(1, '#8fce7d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1210, 100, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(1210, 100, 38, 0, Math.PI * 2);
  ctx.fill();
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(330, 42, 46, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(360, 36, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(700, 30, 40, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top bar.
  ctx.fillStyle = 'rgba(32,64,32,0.85)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunny Hollow Garden', 16, 40);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`🪙 ${state.coins} coins`, 430, 40);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('Goal: sell 150 coins by Day 28', 560, 40);
  drawCalendar(ctx, state);

  // Left panel: tools + seed shop.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 12, 76, 236, 632, 12);
  ctx.fill();
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tools  (keys 1–4)', 24, 100);
  const tools = [
    { id: 'water', label: '💧 Watering Can', key: '1' },
    { id: 'seed', label: '🌱 Plant Seeds', key: '2' },
    { id: 'harvest', label: '🧺 Harvest', key: '3' },
    { id: 'shovel', label: '🪏 Shovel / Clear', key: '4' },
  ];
  tools.forEach((t, i) => {
    const y = 150 + i * 46;
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2f7d32' : '#e8f0e0';
    roundRect(ctx, 20, y, 220, 40, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#fff' : '#20301c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${t.label}`, 30, y + 25);
    ctx.fillStyle = active ? '#cfe8c9' : '#7a8a72';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`[${t.key}]`, 232, y + 25);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Seed Shop  (click to buy)', 24, 366);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 386 + i * 58;
    const selected = state.selectedCrop === id;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4f8f0';
    roundRect(ctx, 20, y, 220, 54, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#d5e0cc';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawPlant(ctx, crop, 3, 46, y + 40, 0.7);
    ctx.fillStyle = '#20301c';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${crop.name}  ×${state.seeds[id]}`, 66, y + 18);
    ctx.fillStyle = '#5a6b52';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.growDays}d · ${crop.seedPrice}🪙 → sells ${crop.sellPrice}🪙`, 66, y + 34);
    ctx.fillStyle = '#7a8a72';
    ctx.fillText(crop.blurb, 66, y + 49);
  });
  ctx.fillStyle = '#5a6b52';
  ctx.font = '12px sans-serif';
  ctx.fillText('Tip: plant in its favourite season (2× growth).', 24, 694);

  // Garden beds.
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i);
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Your Beds — click a plot with the chosen tool', GARDEN_X, 88);

  // Right panel: harvest basket + day controls.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 1012, 76, 256, 632, 12);
  ctx.fill();
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Harvest Basket', 1028, 100);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 116 + i * 40;
    drawPlant(ctx, crop, 3, 1046, y + 24, 0.55);
    ctx.fillStyle = '#20301c';
    ctx.font = '14px sans-serif';
    ctx.fillText(`${crop.name}`, 1066, y + 18);
    ctx.textAlign = 'right';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`×${state.harvest[id]}  (${state.harvest[id] * crop.sellPrice}🪙)`, 1252, y + 18);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Basket value: ${basketValue(state)} coins  (${basketCount(state)} crops)`, 1028, 336);
  const goalShare = Math.min(1, state.soldTotal / GOAL_COINS);
  ctx.fillStyle = '#d5e0cc';
  roundRect(ctx, 1028, 348, 224, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, 1028, 348, 224 * goalShare, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#5a6b52';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Season goal: ${state.soldTotal} / ${GOAL_COINS} coins sold`, 1028, 384);
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Season', 1028, 416);
  ctx.font = '14px sans-serif';
  const season = seasonOf(state.day);
  ctx.fillText(`${season.name} — Day ${state.day} of ${LAST_DAY}`, 1028, 438);
  ctx.fillStyle = '#5a6b52';
  ctx.fillText(`${CROPS[season.bonus].name} grows 2× fast now!`, 1028, 458);
  ctx.fillStyle = '#20301c';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Garden Notes', 1028, 496);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#5a6b52';
  state.log.slice(0, 3).forEach((line, i) => {
    ctx.fillText(`• ${line.slice(0, 42)}`, 1028, 518 + i * 18);
  });
  // Sell + End Day buttons.
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, 1028, 560, 224, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell Basket  [S]', 1140, 588);
  ctx.fillStyle = state.over ? '#9aa5b1' : '#e07b39';
  roundRect(ctx, 1028, 616, 224, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(state.over ? 'Season Over' : '☀ End Day  [Space]', 1140, 648);
  ctx.textAlign = 'left';

  // Message bar.
  ctx.fillStyle = 'rgba(32,64,32,0.9)';
  roundRect(ctx, GARDEN_X, 668, 732, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText(state.message.slice(0, 90), GARDEN_X + 14, 693);

  // Game over overlay.
  if (state.over) {
    ctx.fillStyle = 'rgba(20,40,20,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.won ? '🌻 Harvest Festival!' : '🌧 Season Over', VIEW_W / 2, 300);
    ctx.font = '22px sans-serif';
    ctx.fillText(
      state.won
        ? `You sold ${state.soldTotal} coins of crops — Sunny Hollow blooms!`
        : `You sold ${state.soldTotal} of ${GOAL_COINS} coins. Press R to plant again!`,
      VIEW_W / 2, 350,
    );
    ctx.font = '16px sans-serif';
    ctx.fillText('Press R to start a new season', VIEW_W / 2, 390);
    ctx.textAlign = 'left';
  }

  // Custom cursor: the tool in hand.
  if (mouse && !state.over) {
    if (state.tool === 'water') {
      drawWateringCan(ctx, mouse.x + 8, mouse.y - 6, 1.15, -0.5);
    } else if (state.tool === 'seed') {
      drawPlant(ctx, CROPS[state.selectedCrop], 1, mouse.x, mouse.y - 4, 1);
      ctx.fillStyle = '#20301c';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(CROPS[state.selectedCrop].name, mouse.x, mouse.y + 18);
      ctx.textAlign = 'left';
    } else if (state.tool === 'harvest') {
      ctx.fillStyle = '#b07a3e';
      ctx.beginPath();
      ctx.ellipse(mouse.x, mouse.y, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a5222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y - 2, 10, Math.PI, 0);
      ctx.stroke();
    } else if (state.tool === 'shovel') {
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(mouse.x - 10, mouse.y + 10);
      ctx.lineTo(mouse.x + 8, mouse.y - 8);
      ctx.stroke();
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath();
      ctx.moveTo(mouse.x + 8, mouse.y - 8);
      ctx.lineTo(mouse.x + 18, mouse.y - 2);
      ctx.lineTo(mouse.x + 12, mouse.y + 8);
      ctx.closePath();
      ctx.fill();
    }
  }
}
