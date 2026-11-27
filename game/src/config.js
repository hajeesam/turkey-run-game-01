// Tuning and stage table for Turkey Run: Escape the Thanksgiving Table.
// One file, one job: every number the sim and the renderer share lives here.
export const STEP = 1 / 60;
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const BEST_KEY = 'turkey-run-best';

// Physics of the turkey.
export const GRAVITY = 2400;
export const JUMP_SPEED = 1150;
export const SLIDE_SECONDS = 0.7;
export const TURKEY_WIDTH = 66;
export const TURKEY_HEIGHT = 58;
export const TURKEY_SLIDE_HEIGHT = 34;

// The run: 1000 metres to freedom, speed grows with distance.
export const ESCAPE_DISTANCE = 1000;
export const BASE_SPEED = 270;
export const MAX_SPEED = 560;
export const START_LIVES = 3;
export const START_GAP = 72;
export const CORN_SCORE = 50;
export const FEATHER_SCORE = 150;
export const METRE_SCORE = 2;

// The farmer: gap 0..100. 100 = far behind and safe, 0 = caught.
export const GAP_MAX = 100;
export const GAP_CORNER = 25;
export const GAP_CLEAN_PER_SECOND = 6;
export const GAP_HIT_LOSS = 18;
export const GAP_CORN_GAIN = 3;
export const GAP_FOUND_LOSS = 30;
export const SUSPICION_MAX = 100;

// Stages of the escape: farmyard, barn, kitchen. Distance in metres.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    sky: ['#F7C873', '#F9E3A8'],
    ground: '#B07A3F',
    grass: '#7CB342',
    drain: 1.0,
    spawnGapSeconds: [1.25, 1.6],
    kinds: ['fence', 'bale', 'branch', 'haystack'],
  },
  {
    name: 'BARN',
    from: 350,
    sky: ['#E88A4A', '#F2C184'],
    ground: '#8A5A2B',
    grass: '#8A9A3B',
    drain: 2.0,
    spawnGapSeconds: [1.15, 1.45],
    kinds: ['fence', 'bale', 'pumpkin', 'branch', 'haystack', 'knife'],
  },
  {
    name: 'KITCHEN',
    from: 700,
    sky: ['#D95D39', '#F4A261'],
    ground: '#9C6644',
    grass: '#C08552',
    drain: 3.0,
    spawnGapSeconds: [1.05, 1.35],
    kinds: ['fence', 'pumpkin', 'branch', 'knife', 'flame', 'haystack'],
  },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const candidate of STAGES) {
    if (distance >= candidate.from) stage = candidate;
  }
  return stage;
}

export function speedFor(distance) {
  const t = Math.min(1, distance / ESCAPE_DISTANCE);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t;
}
