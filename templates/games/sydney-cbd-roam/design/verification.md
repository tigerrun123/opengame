# Verification

- Headless Chrome (SwiftShader, 1280x720): city loads from local files, no console errors or failed requests.
- Holding W for 3 s moves the car ~16 m (speed ~80 km/h); `runSelfTests()` returns all true
  (cityLoaded, buildingsExtruded, roadsIndexed, landmarksInsideMap, projectionSane, collisionBlocksBuildings, attributionVisible).
- `sendAction({type:'teleport', landmark:'town-hall'})` then driving checks in the landmark (tour 1/10).
- Not measured: real-GPU frame rate, touch feel on physical phones, audio (the game has no sound).

## Jewelry Studio + Opera House update (2026-11-29)

- OSM extract extended to Bennelong Point (api/0.6/map, 4 tiles): +62 buildings (incl. Sydney Opera House relation 9596872), +240 road ways, +11 parks; every chunk still < 1 MiB.
- `runSelfTests()` adds `storeWallsSolid`, `storeEnterable`, `storeItems` (all true in headless Chrome).
- Scripted walk: J teleports to the door; holding W walks through the door (`store.inside` true), a case panel appears when passing within 2.6 m, the service counter blocks further movement.
- `sendAction({type:'teleport', landmark:'jewelry-studio'})` works; the shop checks in as a tour landmark.
- Fixed z-fighting between the ground plane and the flat OSM layers (ground lowered 8 cm; polygon offsets).
- Not measured: real-GPU / phone frame rate (three extra point lights and a transmission pass when the camera is within 45 m of the shop).
