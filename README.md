# Turkey Run — Escape the Thanksgiving Table

Giblet the turkey is on the menu tonight. Outrun Farmer Bram across the
farmyard, through the barn and past the kitchen oven — 1000 metres to
freedom in the woods.

## How to play

- **Space / ↑ / W / click** — jump (fences, hay bales, rolling pumpkins, oven jets)
- **↓ / S (hold)** — slide under low branches, or hide in a haystack
- **P** — pause, **M** — mute

## Systems

- **Farmer AI** — Farmer Bram chases from behind. Clean running and corn
  push him back; every stumble pulls him closer. Below 25 gap he corners
  you (red pulsing edges, heartbeat alarm). Hide in a haystack and he
  searches — but his suspicion fills, and if it maxes out he drags you out.
  Gap 0 = caught.
- **Three stages** — Farmyard (0–350 m), Barn (350–700 m), Kitchen
  (700–1000 m). Speed, spawn rate and the farmer's drain all grow; the
  kitchen adds timed oven flame jets and falling carving knives.
- **Pickups** — corn (+50, pushes the farmer back), golden feather
  (+150, a shield that absorbs one hit).
- **Lives & score** — 3 hearts, distance and pickups score, 1000 m =
  ESCAPED with a +1000 bonus. Best score is kept in localStorage.
- **Sound** — synthesized WebAudio effects, no audio files.

## Files

- `game/src/config.js` — tuning, stages, physics constants
- `game/src/random.js` — seeded RNG (deterministic `?seed=N` runs)
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects
- `game/src/world.js` — simulation: turkey, farmer AI, spawner, collisions
- `game/src/render.js` — all canvas drawing, HUD, screens
- `game/src/shots.js` — staged screenshot scenes (real sim + autopilot)
- `game/src/main.js` — boot, fixed-step loop, screens

Serve locally: `node serve.ts` (or any static server over `game/`), then
open http://localhost:8080. Screenshots are staged with
`?shot=title|farm|kitchen|escaped&seed=1`.
