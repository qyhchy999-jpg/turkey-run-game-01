// Turkey Run — every number that tunes the game lives here, in one place.
// The turkey runs left to right through three places: the farmyard, the barn
// and the kitchen. Distance is measured in metres; the escape is won at
// ESCAPE_DISTANCE. Speeds are in pixels per second on a 960x540 field.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 468;

export const ESCAPE_DISTANCE = 1000;
export const METERS_PER_PIXEL = 0.055;

export const PLAYER = {
  x: 190,
  width: 58,
  height: 52,
  duckHeight: 34,
  gravity: 2350,
  jumpSpeed: 830,
  // A short hop while already in the air costs one life of patience, not a
  // life: the turkey can flap once more, but only while it is still rising.
  flapSpeed: 560,
  dashSeconds: 0.22,
  dashBoost: 260,
  dashCooldown: 1.6,
  invincibleSeconds: 1.1,
};

export const FARMER = {
  startGap: 150,
  maxGap: 170,
  // The farmer closes in when the turkey stumbles and falls behind when the
  // turkey eats. A clean run slowly opens the gap again.
  hitLoss: 52,
  cornGain: 5,
  featherGain: 22,
  dashGain: 14,
  recoverPerSecond: 2.5,
  warnGap: 62,
};

export const DIFFICULTY = {
  baseSpeed: 235,
  speedPerMetre: 0.16,
  maxSpeed: 520,
  // Obstacles arrive by distance: the first gap is generous, then the gaps
  // shrink as the turkey gets deeper into the escape.
  firstGapMetres: 26,
  minGapMetres: 13,
  maxGapMetres: 30,
};

export const SCORE = {
  corn: 25,
  feather: 100,
  stageBonus: 150,
  nearMiss: 15,
};

// One row per place the turkey runs through. The palette, the props and the
// hazards all change when the stage changes, and the banner names the place.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    skyTop: '#ffd98a',
    skyBottom: '#ff9e56',
    sun: '#fff3c4',
    ground: '#8a5a2b',
    groundTop: '#b5773a',
    grass: '#7da13c',
    accent: '#c94f2e',
    hazards: ['fence', 'haybale', 'puddle', 'pumpkin'],
  },
  {
    name: 'THE BARN',
    from: 300,
    skyTop: '#e8a55c',
    skyBottom: '#a35a2e',
    sun: '#ffe9a8',
    ground: '#6e4520',
    groundTop: '#96683a',
    grass: '#c9a13b',
    accent: '#8a2f23',
    hazards: ['crate', 'pitchfork', 'lantern', 'haybale', 'pumpkin'],
  },
  {
    name: 'THE KITCHEN',
    from: 700,
    skyTop: '#f7c873',
    skyBottom: '#d97b4f',
    sun: '#fff6d8',
    ground: '#5c3a26',
    groundTop: '#8a5a35',
    grass: '#b5762e',
    accent: '#b3271e',
    hazards: ['oven', 'knife', 'pot', 'pitchfork', 'lantern'],
  },
];

export const COLORS = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#a06a35',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#c0392b',
  turkeyTail: '#b5762e',
  turkeyTailDark: '#7a4a1d',
  farmerShirt: '#3e6b8e',
  farmerOveralls: '#33506e',
  farmerSkin: '#e8b98a',
  farmerHat: '#7a5a2e',
  corn: '#ffd23e',
  cornHusk: '#5e9e34',
  feather: '#f5d76e',
  heart: '#e74c3c',
  heartEmpty: '#5a3a2e',
};
