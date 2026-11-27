// Staged screenshot scenes behind ?shot=title|farm|kitchen|escaped.
// Each one plays the real rules forward from a fresh world, steered by a
// simple autopilot that looks ahead at the next hazard and jumps, slides
// or hides, so the frame is what a real run looks like and the same seed
// always gives the same frame.
import { ESCAPE_DISTANCE, GROUND_Y, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER } from './world.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 5;
const FARM_SECONDS = 14;
const SAMPLE = 1 / 30;

// The autopilot: 1 = jump, 0 = nothing, -1 = slide/hide this step.
function autopilot(state) {
  const t = state.turkey;
  const boxX = t.x;
  const boxW = 66;
  // Nearest hazard ahead of the turkey's nose.
  let threat = null;
  let threatDist = Infinity;
  for (const o of state.obstacles) {
    if (o.kind === 'haystack') continue;
    const d = o.x - (boxX + boxW);
    if (d > -20 && d < threatDist) {
      threat = o;
      threatDist = d;
    }
  }
  for (const k of state.knives) {
    if (k.y > GROUND_Y - 40) continue;
    const d = k.x - (boxX + boxW);
    if (d > -60 && d < threatDist) {
      threat = k;
      threatDist = d;
    }
  }
  if (!threat) return 0;
  // Jump timing: the turkey's belly drops back below an obstacle's top
  // 0.85 s into the jump, so it must still be up when the hazard's tail
  // clears its box. Jump when the hazard is closer than
  // (0.85 * speed - width - turkey width).
  const jumpDist = state.speed * 0.85 - (threat.w || 50) - 66;
  if (threat.kind === 'branch') {
    return threatDist < state.speed * 0.5 ? -1 : 0;
  }
  if (threat.kind === 'flame') {
    // A vent that is off now can fire while the turkey passes over it:
    // jump over every flame, on or off.
    return threatDist < jumpDist ? 1 : 0;
  }
  if (threat.kind === 'knife') {
    // Only a knife falling on the turkey's own x matters, and only once it
    // starts falling: jump then, so the turkey is up while it lands.
    const overlap = Math.abs(threat.x + 13 - (t.x + 33)) < 50;
    return overlap && threat.warn < 0.12 ? 1 : 0;
  }
  if (threatDist < jumpDist && t.onGround) return 1;
  return 0;
}

function runFor(world, seconds, pilot) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const move = pilot ? autopilot(world.state) : 0;
    const slide = move === -1;
    const jump = move === 1 ? 1 : 0;
    const events = world.step(STEP, jump, slide, false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, 0, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'farm') {
    world.state.gap = 42;
    runFor(world, FARM_SECONDS, true);
    // Freeze the frame mid-jump so the cover shows the turkey in the air:
    // launch it by hand if the autopilot happens to be running on the
    // ground, then let the real sim carry it to near the top of the jump.
    const t = world.state.turkey;
    if (t.onGround) {
      t.vy = -1150;
      t.onGround = false;
    }
    for (let i = 0; i < 0.35 / STEP; i += 1) world.step(STEP, 0, false, false);
    world.state.gap = 38;
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'kitchen') {
    world.state.gap = 42;
    // Run until the kitchen stage, then a few more seconds inside it.
    let guard = 0;
    while (world.state.distance < 700 && guard < 60 / STEP) {
      const move = autopilot(world.state);
      const events = world.step(STEP, move === 1 ? 1 : 0, move === -1, false);
      guard += 1;
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    runFor(world, 6, true);
    world.state.gap = 45;
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'escaped') {
    world.state.gap = 55;
    let guard = 0;
    while (world.state.distance < ESCAPE_DISTANCE && guard < 240 / STEP) {
      const move = autopilot(world.state);
      const events = world.step(STEP, move === 1 ? 1 : 0, move === -1, false);
      guard += 1;
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
