# Plan — Sydney CBD Roam

- Core loop: drive / walk the real Sydney CBD street grid; Landmark Tour gives a goal (10 check-ins, timed).
- Target: desktop landscape (keyboard + mouse), phones via touch buttons.
- Runtime: modular local ES modules (`src/*.js`) with Three.js r170 from `vendor/`; no `logic.js` (real-time sandbox). Verify with `window.__omGame.runSelfTests()` and playtest.
- Data: chunked OSM extract in `data/` (ODbL, attribution must remain visible).
