// Garden actions: everything the player can do to a plot, and what happens when
// a day ends. Each function returns true when it did something, so the caller
// knows whether to play a sound or show a message.

import { CROPS, growthRate, seasonOf } from './crops.js';
import { GOAL_COINS, LAST_DAY, emptyPlot } from './state.js';

/** Push a line into the message log, keeping only the last few. */
export function say(state, text) {
  state.message = text;
  state.log.unshift(text);
  if (state.log.length > 4) state.log.length = 4;
}

/** Plant the selected seed in an empty plot. Costs one seed from inventory. */
export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  const cropId = state.selectedCrop;
  if (state.seeds[cropId] <= 0) {
    say(state, `No ${CROPS[cropId].name} seeds left — buy more from the shop!`);
    return false;
  }
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.progress = 0;
  plot.stage = 0;
  plot.water = 30;
  say(state, `Planted ${CROPS[cropId].name}. Water it to help it grow!`);
  return true;
}

/** Water a plot: raises soil moisture to full. */
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return false;
  if (plot.water >= 100) {
    say(state, 'That soil is already soaked.');
    return false;
  }
  plot.water = 100;
  say(state, `Watered the ${CROPS[plot.crop].name}. Glug glug!`);
  return true;
}

/** Harvest a ripe crop into the basket. */
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.stage < 3) return false;
  const cropId = plot.crop;
  state.harvest[cropId]++;
  state.harvestedTotal++;
  state.plots[index] = emptyPlot();
  say(state, `Harvested a ${CROPS[cropId].name}! Sell it from the basket.`);
  return true;
}

/** Shoo a pest off a plot, or pull a weed out of it. */
export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  if (plot.pest) {
    plot.pest = false;
    say(state, 'Shooed the aphids away!');
    return true;
  }
  if (plot.weed) {
    plot.weed = false;
    say(state, 'Pulled the weed out.');
    return true;
  }
  if (plot.crop) {
    state.plots[index] = emptyPlot();
    say(state, 'Cleared the plot.');
    return true;
  }
  return false;
}

/** Sell everything in the harvest basket for coins. */
export function sellBasket(state) {
  let value = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    value += state.harvest[id] * CROPS[id].sellPrice;
    count += state.harvest[id];
    state.harvest[id] = 0;
  }
  if (count === 0) {
    say(state, 'The basket is empty — harvest something first!');
    return false;
  }
  state.coins += value;
  state.soldTotal += value;
  say(state, `Sold ${count} crops for ${value} coins!`);
  return true;
}

/** Buy one seed of a crop from the shop. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    say(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`);
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId]++;
  state.selectedCrop = cropId;
  state.tool = 'seed';
  say(state, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  return true;
}

/** End the day: crops grow in watered soil, moisture dries, pests and weeds may
 *  appear, the season may turn, and day 28 ends the game. */
export function endDay(state, random) {
  if (state.over) return;
  const season = seasonOf(state.day);
  for (const plot of state.plots) {
    if (plot.crop && plot.stage < 3) {
      if (plot.pest || plot.weed) {
        // A troubled plant does not grow today.
      } else if (plot.water > 0) {
        plot.progress += growthRate(plot.crop, state.day);
        plot.stage = Math.min(3, Math.floor((plot.progress / CROPS[plot.crop].growDays) * 4));
        if (plot.progress >= CROPS[plot.crop].growDays) plot.stage = 3;
      }
    }
    plot.water = Math.max(0, plot.water - 40);
  }
  // Overnight visitors: a pest on a random growing crop, a weed on a random plot.
  const growing = state.plots.map((p, i) => (p.crop && p.stage < 3 ? i : -1)).filter((i) => i >= 0);
  if (growing.length > 0 && random() < 0.45) {
    const target = growing[Math.floor(random() * growing.length)];
    state.plots[target].pest = true;
  }
  if (random() < 0.3) {
    const target = Math.floor(random() * state.plots.length);
    state.plots[target].weed = true;
  }
  state.day++;
  if (state.day > LAST_DAY) {
    state.over = true;
    state.won = state.soldTotal >= GOAL_COINS;
    say(state, state.won
      ? `Season over — you earned ${state.soldTotal} coins. Sunny Hollow blooms!`
      : `Season over — ${state.soldTotal} coins of ${GOAL_COINS}. Try again!`);
    return;
  }
  const next = seasonOf(state.day);
  if (next.id !== season.id) {
    say(state, `${next.name} has arrived! ${CROPS[next.bonus].name} grows twice as fast now.`);
  } else {
    say(state, `Day ${state.day} dawns. The garden waits for you.`);
  }
}
