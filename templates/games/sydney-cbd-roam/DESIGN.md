# Sydney CBD Roam

A real-scale, stylised 3D Sydney CBD generated from OpenStreetMap data. Drive or walk the actual street grid between the Sydney Opera House, Circular Quay, Barangaroo, Darling Harbour and Hyde Park, visit a walk-in jewellery store on the East Circular Quay promenade, and complete the Landmark Tour.

## Rules

- You start in a car near George Street / Martin Place. WASD or arrow keys drive (Space brakes). Press F to get out and walk; press F again within ~5 m of the car to drive.
- On foot: WASD walks, Shift runs, click the view to lock the mouse and look around.
- Landmark Tour: twelve gold light beams mark Sydney Town Hall, Queen Victoria Building, Sydney Tower Eye, Martin Place, Hyde Park, Circular Quay, The Rocks, Barangaroo, Wynyard, Darling Harbour, the Sydney Opera House forecourt and the Jewelry Studio shop. Come within 40 m of a beam to check in. The HUD shows the nearest unvisited landmark and its distance; the minimap shows it as a gold dot pinned to the rim when off-map.
- Visiting all twelve ends the tour with your time (best time is kept in `localStorage` when the sandbox allows it). R or **Play again** restarts the tour; **Keep roaming** continues free play.
- **Jewelry Studio (珠宝工作室)** — placeholder brand. Press **J** (or the 💎 button) to teleport to its door on the East Circular Quay promenade, in front of the Opera Quays building (~-33.85971, 151.21280). Walk in through the glass doors: five glass display cases hold procedurally modelled jewellery (solitaire and halo diamond rings, a ruby ring, a sapphire pendant necklace on a bust, diamond drop earrings; MeshPhysicalMaterial metals and transmissive faceted gems, diamond IOR 2.42). Walk up to a case: the piece lifts and spins faster and a panel shows its name, material and a sample price (zh/en) with a **View online** button (placeholder `#` link). The minimap shows the shop as a pink diamond.
- The Sydney Opera House is the OSM podium (relation 9596872) with procedural sail-like shells placed from the OSM Concert Hall / Joan Sutherland Theatre geometry (not a replica).
- Buildings are solid (2D footprint collision grid); roads, parks and plazas are open.

## Structure (remix guide)

- `index.html` — HUD, overlays and touch buttons; loads `src/main.js` as a native ES module. No bundler.
- `src/main.js` — renderer, camera, input, game loop, Landmark Tour wiring and the `window.__omGame` test hook (`getState`, `getStats`, `sendAction({type:'teleport'|'toggleMode'|'restart'})`, `runSelfTests`).
- `src/world.js` — turns the OSM features into meshes (extruded buildings with `height`/`levels`, roads by highway class, parks, water) and builds the collision grid.
- `src/jewelry.js` — the jewellery store: shell, signage, collision walls with a door gap, display cases, jewellery geometry (brilliant-cut gem lathe, rings, necklace, earrings), studio env map, proximity panel logic. Move it by changing `STORE.lat/lon`.
- `src/opera.js` — Opera House sails and a hand-traced harbour patch north of the clipped OSM harbour polygons.
- `src/tour.js` — landmark list (lat/lon), markers and check-in logic. Add or replace landmarks here.
- `src/actors.js`, `src/sim/physics.js` — car and pedestrian models and kinematics. `src/sim/*` also contains a headless driving simulator / route planner (`?agent=1` exposes `window.__GYM__`).
- `src/geo.js` — projection (metres around George St / Martin Place, +Z south) and the chunked data loader.
- `src/i18n.js` — zh-CN / en strings (`?lang=en|zh`, default from the browser language).
- `data/city.json` + `data/city-*.json` — the OSM extract (bbox 151.198,-33.885 → 151.2195,-33.8535, extended north-east to Bennelong Point), split into <1 MiB chunks: 3,545 buildings, 9,618 road ways, 686 parks, 72 water areas. Coordinates rounded to 6 decimals.
- `vendor/` — Three.js r170 (MIT, same files as OpenGame's `game-kits/vendor`).

Ideas for remixes: place shops or GLB models at real addresses with `project(lon, lat)`, add taxi/delivery missions between landmarks, traffic and pedestrians, time-of-day lighting, or a Chinese-language tour guide.

## Data, licences and attribution

- Map data © OpenStreetMap contributors, available under the Open Database License (ODbL 1.0). See `data/ATTRIBUTION.md`. The in-game attribution line must stay visible in remixes; a remix that publishes a modified database must keep it under ODbL.
- Three.js © 2010-2024 three.js authors, MIT (`vendor/LICENSE-three.txt`).
- All geometry is procedurally generated from the data; no third-party game assets, logos or photogrammetry (no Google 3D Tiles) are included. The game needs no API keys and makes no network requests beyond its own folder.

## Origin and verification

Adapted from the standalone `sydney-cbd-roam` Three.js + Vite project (TypeScript sources transpiled 1:1 to readable ES modules; the Google Photorealistic 3D Tiles / Cesium pages and the Gaussian-splat proof of concept were removed). Verified in headless Chrome (SwiftShader): the city loads offline in ~1–2 s, scripted W input moves the car, the self-tests pass and a teleport + drive checks in a landmark. Frame rate on real GPUs was not measured.
