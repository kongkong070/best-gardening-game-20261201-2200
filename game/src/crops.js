// Crop catalogue for Sunny Hollow Garden: what each seed grows into, how long it
// takes, what it sells for, and which season it loves. Growth is measured in days
// of watered soil; a crop in its favourite season grows twice as fast.

export const SEASON_LENGTH = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', bonus: 'lettuce' },
  { id: 'summer', name: 'Summer', color: '#f2b705', bonus: 'tomato' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', bonus: 'pumpkin' },
  { id: 'winter', name: 'Winter', color: '#8ecae6', bonus: 'carrot' },
];

export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', seedPrice: 2, sellPrice: 6, growDays: 2,
    season: 'spring', leaf: '#69b34c', fruit: '#a8d97a',
    blurb: 'Quick and leafy. Loves Spring.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', seedPrice: 3, sellPrice: 10, growDays: 3,
    season: 'winter', leaf: '#3f9e4d', fruit: '#ed8a3c',
    blurb: 'Hardy roots. Grows in any weather.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 4, sellPrice: 14, growDays: 3,
    season: 'summer', leaf: '#4c9a3f', fruit: '#f6c90e',
    blurb: 'Tall and sunny. Loves Summer.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 5, sellPrice: 16, growDays: 4,
    season: 'summer', leaf: '#2f7d32', fruit: '#e23b2e',
    blurb: 'Juicy and red. Loves Summer.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 8, sellPrice: 30, growDays: 6,
    season: 'autumn', leaf: '#3e7d3a', fruit: '#e8821e',
    blurb: 'Slow and heavy. Loves Autumn.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

/** The season a day number falls in. Days run 1..28, seven per season. */
export function seasonOf(day) {
  const index = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return SEASONS[index];
}

/** Growth multiplier for a crop on a given day: 2 in its season, 0.5 in Winter otherwise. */
export function growthRate(cropId, day) {
  const crop = CROPS[cropId];
  if (crop.season === seasonOf(day).id) return 2;
  if (seasonOf(day).id === 'winter' && crop.season !== 'winter') return 0.5;
  return 1;
}

/** Stage names shown under each plot: 0 seed, 1 sprout, 2 growing, 3 ripe. */
export function stageName(stage) {
  return ['Seed', 'Sprout', 'Growing', 'Ripe!'][stage] || 'Seed';
}
