// The simulation: the turkey, the farmer who hunts it, and the farmyard,
// barn and kitchen it runs through. Pure logic, no drawing and no input:
// step(dt, move) advances the world, move is -1/0/1 (slide/hide is a
// separate flag). Events come back as a bitmask so the shell can play
// sounds and change screens.
import {
  BASE_SPEED,
  CORN_SCORE,
  ESCAPE_DISTANCE,
  FEATHER_SCORE,
  GAP_CLEAN_PER_SECOND,
  GAP_CORN_GAIN,
  GAP_CORNER,
  GAP_FOUND_LOSS,
  GAP_HIT_LOSS,
  GAP_MAX,
  GRAVITY,
  GROUND_Y,
  JUMP_SPEED,
  METRE_SCORE,
  SLIDE_SECONDS,
  STAGES,
  START_GAP,
  START_LIVES,
  STEP,
  SUSPICION_MAX,
  TURKEY_HEIGHT,
  TURKEY_SLIDE_HEIGHT,
  TURKEY_WIDTH,
  TURKEY_X,
  VIEW_WIDTH,
  speedFor,
  stageFor,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_FEATHER = 16;
export const EVENT_ALARM = 32;

const SPAWN_X = 1420;

function makeObstacle(kind, x, random) {
  const base = { kind, x, passed: false, seed: random.next() };
  switch (kind) {
    case 'fence':
      return { ...base, y: GROUND_Y - 74, w: 46, h: 74 };
    case 'bale':
      return { ...base, y: GROUND_Y - 62, w: 84, h: 62 };
    case 'pumpkin':
      return { ...base, y: GROUND_Y - 56, w: 56, h: 56, roll: 0 };
    case 'branch':
      // Low branch: jump into it, slide under it.
      return { ...base, y: GROUND_Y - 96, w: 90, h: 34 };
    case 'flame':
      // Oven vent: fire jets on a timer. on = dangerous, off = safe to pass.
      return { ...base, y: GROUND_Y - 110, w: 70, h: 110, cycle: random.range(0, 1.6), period: 1.6 };
    case 'haystack':
      // Not a hazard: hold DOWN beside it to hide from the farmer.
      return { ...base, y: GROUND_Y - 88, w: 110, h: 88 };
    default:
      return { ...base, y: GROUND_Y - 60, w: 50, h: 60 };
  }
}

function makeKnife(x, random) {
  return { kind: 'knife', x, y: -90, vy: 0, w: 26, h: 64, warn: 0.55, passed: false, seed: random.next() };
}

function makePickup(kind, x, y) {
  return { kind, x, y, taken: false, bob: 0 };
}

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    lives: START_LIVES,
    gap: START_GAP,
    suspicion: 0,
    hidden: false,
    shield: false,
    speed: BASE_SPEED,
    stage: STAGES[0],
    farmerState: 'chase',
    turkey: {
      x: TURKEY_X,
      y: GROUND_Y - TURKEY_HEIGHT,
      vy: 0,
      onGround: true,
      sliding: false,
      slideLeft: 0,
      runPhase: 0,
      invincible: 0,
    },
    obstacles: [],
    knives: [],
    pickups: [],
    particles: [],
    spawnScrolled: 0,
    nextGapPx: 520,
    timeSinceHit: 99,
    shake: 0,
    over: false,
    escaped: false,
    cause: '',
  };

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x, y,
        vx: random.range(-160, 160),
        vy: random.range(-260, -40),
        life: random.range(0.3, 0.7),
        maxLife: 0.7,
        color,
        size: random.range(3, 7),
      });
    }
  }

  function spawnPattern() {
    const stage = state.stage;
    const kind = random.pick(stage.kinds);
    if (kind === 'knife') {
      state.knives.push(makeKnife(TURKEY_X + random.range(-40, 260), random));
      return;
    }
    const x = SPAWN_X;
    state.obstacles.push(makeObstacle(kind, x, random));
    // Corn trails reward the jump over (or the slide under) the obstacle.
    const cornY = kind === 'branch' ? GROUND_Y - 24 : GROUND_Y - 150;
    if (random.next() < 0.75) {
      for (let i = 0; i < 3; i += 1) {
        state.pickups.push(makePickup('corn', x - 40 + i * 46, cornY + random.range(-8, 8)));
      }
    }
    if (random.next() < 0.16) {
      state.pickups.push(makePickup('feather', x + 130, GROUND_Y - 170));
    }
    // One obstacle per pattern: two patterns too close together make an
    // impossible wall, so spacing is enforced by distance, not by time.
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.sliding ? TURKEY_SLIDE_HEIGHT : TURKEY_HEIGHT;
    return { x: t.x, y: t.y + (TURKEY_HEIGHT - height), w: TURKEY_WIDTH, h: height };
  }

  function hitTurkey() {
    const t = state.turkey;
    if (t.invincible > 0 || state.over) return 0;
    if (state.shield) {
      state.shield = false;
      t.invincible = 1.2;
      burst(t.x + 30, t.y + 20, '#FFD54F', 14);
      return EVENT_HIT;
    }
    state.lives -= 1;
    state.gap = Math.max(0, state.gap - GAP_HIT_LOSS);
    state.timeSinceHit = 0;
    state.shake = 0.35;
    t.invincible = 1.6;
    burst(t.x + 30, t.y + 20, '#E74C3C', 16);
    if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      state.cause = state.gap <= 0 ? 'caught' : 'caught';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.lives = START_LIVES;
    state.gap = START_GAP;
    state.suspicion = 0;
    state.hidden = false;
    state.shield = false;
    state.speed = BASE_SPEED;
    state.stage = STAGES[0];
    state.farmerState = 'chase';
    state.turkey.x = TURKEY_X;
    state.turkey.y = GROUND_Y - TURKEY_HEIGHT;
    state.turkey.vy = 0;
    state.turkey.onGround = true;
    state.turkey.sliding = false;
    state.turkey.slideLeft = 0;
    state.turkey.runPhase = 0;
    state.turkey.invincible = 0;
    state.obstacles = [];
    state.knives = [];
    state.pickups = [];
    state.particles = [];
    state.spawnScrolled = 0;
    state.nextGapPx = 520;
    state.timeSinceHit = 99;
    state.shake = 0;
    state.over = false;
    state.escaped = false;
    state.cause = '';
  }

  // move: 1 = jump pressed this step, 0 = nothing. slideHeld: DOWN held.
  // demo: the title screen runs the world as a backdrop with no player.
  function step(dt, move, slideHeld, demo) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    const t = state.turkey;
    state.speed = speedFor(state.distance);
    state.stage = stageFor(state.distance);

    // --- Turkey movement ---
    if (!demo) {
      if (move === 1 && t.onGround && !t.sliding) {
        t.vy = -JUMP_SPEED;
        t.onGround = false;
      }
      if (slideHeld && t.onGround && !t.sliding) {
        t.sliding = true;
        t.slideLeft = SLIDE_SECONDS;
      }
    }
    if (t.sliding) {
      t.slideLeft -= dt;
      if (t.slideLeft <= 0) t.sliding = false;
    }
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY_HEIGHT) {
      t.y = GROUND_Y - TURKEY_HEIGHT;
      t.vy = 0;
      t.onGround = true;
    } else {
      t.onGround = false;
    }
    if (t.onGround && !t.sliding) t.runPhase += dt * state.speed * 0.045;
    if (t.invincible > 0) t.invincible -= dt;
    if (state.shake > 0) state.shake -= dt;
    state.timeSinceHit += dt;

    // --- Distance, score, stage ---
    const metres = (state.speed * dt) / 34;
    state.distance += metres;
    state.score += Math.floor(metres * METRE_SCORE);
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.cause = 'escaped';
      state.score += 1000;
      return EVENT_ESCAPED;
    }

    // --- Hiding in a haystack ---
    const nearHay = state.obstacles.some(
      (o) => o.kind === 'haystack' && Math.abs(o.x + o.w / 2 - (t.x + TURKEY_WIDTH / 2)) < 90,
    );
    state.hidden = Boolean(!demo && slideHeld && t.onGround && nearHay);
    if (state.hidden) {
      state.suspicion += dt * 26;
      if (state.suspicion >= SUSPICION_MAX) {
        // Found! The farmer drags the turkey out of the hay.
        state.suspicion = 0;
        state.hidden = false;
        state.gap = Math.max(0, state.gap - GAP_FOUND_LOSS);
        state.shake = 0.4;
        events |= EVENT_ALARM;
        if (state.gap <= 0) {
          state.over = true;
          state.cause = 'caught';
          return events | EVENT_OVER;
        }
      }
    } else {
      state.suspicion = Math.max(0, state.suspicion - dt * 40);
    }

    // --- The farmer: chase, search, corner ---
    const wasCorner = state.farmerState === 'corner';
    if (state.hidden) {
      state.farmerState = 'search';
      state.gap = Math.max(0, state.gap - dt * 4);
    } else if (state.gap <= GAP_CORNER) {
      state.farmerState = 'corner';
      state.gap = Math.max(0, state.gap - dt * 3);
    } else {
      state.farmerState = 'chase';
      if (state.timeSinceHit > 2) state.gap = Math.min(GAP_MAX, state.gap + GAP_CLEAN_PER_SECOND * dt);
    }
    state.gap = Math.max(0, state.gap - state.stage.drain * dt);
    if (state.farmerState === 'corner' && !wasCorner) events |= EVENT_ALARM;
    if (state.gap <= 0) {
      state.over = true;
      state.cause = 'caught';
      return events | EVENT_OVER;
    }

    // --- Spawning, by distance scrolled: the gap is a fixed TIME at the
    // current speed, so the turkey always has more than one jump's airtime
    // between patterns, whatever the speed is.
    state.spawnScrolled += state.speed * dt;
    if (state.spawnScrolled >= state.nextGapPx) {
      spawnPattern();
      state.spawnScrolled = 0;
      const [min, max] = state.stage.spawnGapSeconds;
      state.nextGapPx = state.speed * random.range(min, max);
    }

    // --- Move the world left past the turkey ---
    const dx = state.speed * dt;
    for (const o of state.obstacles) {
      o.x -= dx;
      if (o.kind === 'pumpkin') o.roll += dx * 0.02;
      if (o.kind === 'flame') o.cycle += dt;
    }
    for (const k of state.knives) {
      if (k.warn > 0) k.warn -= dt;
      else {
        k.vy += 2400 * dt;
        k.y += k.vy * dt;
      }
    }
    for (const p of state.pickups) {
      p.x -= dx;
      p.bob += dt * 5;
    }
    for (const p of state.particles) {
      p.x -= dx * 0.4;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);
    state.knives = state.knives.filter((k) => k.y < GROUND_Y + 40);
    state.pickups = state.pickups.filter((p) => p.x > -40 && !p.taken);

    // --- Collisions ---
    const box = turkeyBox();
    for (const o of state.obstacles) {
      if (o.passed) continue;
      const flameOn = o.kind === 'flame' ? (o.cycle % o.period) < o.period * 0.55 : true;
      if (o.kind === 'haystack' || (o.kind === 'flame' && !flameOn)) continue;
      const overlap = box.x < o.x + o.w - 8 && box.x + box.w > o.x + 8 && box.y < o.y + o.h && box.y + box.h > o.y + 6;
      if (overlap) {
        o.passed = true;
        events |= hitTurkey();
        if (state.over) return events;
      } else if (o.x + o.w < box.x && !o.passed) {
        o.passed = true;
        state.score += 10;
      }
    }
    for (const k of state.knives) {
      if (k.passed || k.warn > 0) continue;
      const overlap = box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
      if (overlap) {
        k.passed = true;
        events |= hitTurkey();
        if (state.over) return events;
      } else if (k.y > GROUND_Y) {
        k.passed = true;
        burst(k.x, GROUND_Y, '#B0BEC5', 8);
      }
    }
    for (const p of state.pickups) {
      if (p.taken) continue;
      const py = p.y + Math.sin(p.bob) * 4;
      const overlap = box.x < p.x + 26 && box.x + box.w > p.x && box.y < py + 26 && box.y + box.h > py;
      if (overlap) {
        p.taken = true;
        if (p.kind === 'corn') {
          state.score += CORN_SCORE;
          state.gap = Math.min(GAP_MAX, state.gap + GAP_CORN_GAIN);
          burst(p.x + 13, py + 13, '#FFD54F', 8);
          events |= EVENT_PICKUP;
        } else {
          state.score += FEATHER_SCORE;
          state.shield = true;
          burst(p.x + 13, py + 13, '#FFD54F', 14);
          events |= EVENT_FEATHER;
        }
      }
    }
    return events;
  }

  return { state, step, reset, STEP };
}
