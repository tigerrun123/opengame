# Verification

- Headless Chrome (SwiftShader, 1280x720): city loads from local files, no console errors or failed requests.
- Holding W for 3 s moves the car ~16 m (speed ~80 km/h); `runSelfTests()` returns all true
  (cityLoaded, buildingsExtruded, roadsIndexed, landmarksInsideMap, projectionSane, collisionBlocksBuildings, attributionVisible).
- `sendAction({type:'teleport', landmark:'town-hall'})` then driving checks in the landmark (tour 1/10).
- Not measured: real-GPU frame rate, touch feel on physical phones, audio (the game has no sound).
