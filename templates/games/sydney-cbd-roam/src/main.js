// Generated from src/main.ts (sydney-cbd-roam). Edit freely.
import * as THREE from "../vendor/three.module.min.js";
import { loadCity, project } from "./geo.js";
import { buildWorld } from "./world.js";
import {
  CarController,
  WalkerController,
  clampPitch,
  createCar,
  createPedestrian
} from "./actors.js";
import { Hud } from "./hud.js";
import { t, LANG } from "./i18n.js";
import { Tour, formatTime, LANDMARKS } from "./tour.js";
import { Simulator, TASKS } from "./sim/engine.js";
import { snapToRoad } from "./sim/city.js";
import { buildJewelryStore, itemLabel, STORE } from "./jewelry.js";
import { buildOperaHouse, buildHarbour, HARBOUR } from "./opera.js";
import { applyAnisotropy, loadFacadeMaterials, setFacadeNight } from "./facades.js";
const canvas = document.getElementById("view");
const loader = document.getElementById("loader");
const hudRoot = document.getElementById("hud");
const keys = new Set();
let storeKeyPressed = false;
window.addEventListener("keydown", (e) => {
  keys.add(e.code);
  if (e.code === "KeyJ" && !e.repeat) storeKeyPressed = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyW", "KeyA", "KeyS", "KeyD"].includes(
    e.code
  )) {
    e.preventDefault();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
function readInput() {
  const accel = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
  const steer = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
  return { accel, steer, sprint: keys.has("ShiftLeft") || keys.has("ShiftRight") };
}
function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(10471652, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  return renderer;
}
function makeSky() {
  const uniforms = {
    topColor: { value: new THREE.Color("#7eb6e4") },
    midColor: { value: new THREE.Color("#d4e6f4") },
    bottomColor: { value: new THREE.Color("#f3d2a0") }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      void main() {
        float h = normalize(vWorld).y;
        vec3 col = mix(bottomColor, midColor, smoothstep(-0.15, 0.12, h));
        col = mix(col, topColor, smoothstep(0.08, 0.65, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  return new THREE.Mesh(new THREE.SphereGeometry(1800, 24, 16), mat);
}
function makeSun() {
  const sun = new THREE.DirectionalLight(16773332, 2.2);
  sun.position.set(-380, 420, 160);
  return sun;
}
function makeDayEnv(renderer, sky, sunPos) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky.clone());
  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(110, 16, 12),
    new THREE.MeshBasicMaterial({ color: 16774880 })
  );
  sunBall.position.copy(sunPos);
  envScene.add(sunBall);
  const tex = pmrem.fromScene(envScene, 0, 0.1, 2500).texture;
  sunBall.geometry.dispose();
  sunBall.material.dispose();
  envScene.clear();
  pmrem.dispose();
  return tex;
}
async function boot() {
  const loaderSub = loader.querySelector(".loader-sub");
  loaderSub.textContent = t("loading");
  setupTouch();
  const renderer = makeRenderer();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#9fc8e4");
  scene.fog = new THREE.Fog(12967146, 300, 1900);
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 4e3);
  camera.position.set(0, 8, 16);
  const hemi = new THREE.HemisphereLight(13691130, 9075292, 1.2);
  const sun = makeSun();
  const amb = new THREE.AmbientLight(15660287, 0.5);
  scene.add(hemi);
  scene.add(sun);
  scene.add(amb);
  const sky = makeSky();
  scene.add(sky);
  scene.environment = makeDayEnv(renderer, sky, sun.position);
  scene.environmentIntensity = 1.05;
  const data = await loadCity((d, total) => loaderSub.textContent = t("loadingChunk", { d, t: total }));
  loaderSub.textContent = t("building");
  await new Promise((r) => setTimeout(r, 0));
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const facades = await loadFacadeMaterials(anisotropy);
  applyAnisotropy(facades, anisotropy);
  const world = buildWorld(data, facades);
  scene.add(world.group);
  const harbour = buildHarbour(HARBOUR.map(([lon, lat]) => project(lon, lat)));
  if (harbour) scene.add(harbour);
  scene.add(buildOperaHouse());
  const store = buildJewelryStore(renderer, world.collision);
  scene.add(store.group);
  const carMesh = createCar();
  const walkMesh = createPedestrian();
  scene.add(carMesh, walkMesh);
  const car = new CarController(carMesh, world.start.x, world.start.z, world.start.heading);
  const walker = new WalkerController(
    walkMesh,
    world.start.x + Math.cos(world.start.heading) * 2.3,
    world.start.z + Math.sin(world.start.heading) * 2.3,
    world.start.heading
  );
  walkMesh.visible = false;
  const hud = new Hud(world);
  hud.setStore(store.center);
  let driving = true;
  hud.setMode(true);
  const tour = new Tour(scene);
  const tourCount = document.getElementById("tour-count");
  const tourNext = document.getElementById("tour-next");
  const tourTime = document.getElementById("tour-time");
  const toast = document.getElementById("toast");
  const winEl = document.getElementById("win");
  let toastTimer = 0;
  let tick = 0;
  let phase = "loading";
  document.getElementById("tour-title").textContent = t("tourTitle");
  document.getElementById("win-title").textContent = t("winTitle");
  document.getElementById("restart").textContent = t("restart");
  document.getElementById("keep").textContent = t("keepRoaming");
  document.getElementById("restart").addEventListener("click", () => restartTour());
  document.getElementById("keep").addEventListener("click", () => {
    winEl.hidden = true;
  });
  function readBest() {
    try {
      const v = Number(localStorage.getItem("sydney-cbd-tour-best"));
      return v > 0 ? v : null;
    } catch {
      return null;
    }
  }
  function saveBest(ms) {
    try {
      const b = readBest();
      if (!b || ms < b) localStorage.setItem("sydney-cbd-tour-best", String(Math.round(ms)));
    } catch {
    }
  }
  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    toastTimer = 2.4;
  }
  function restartTour() {
    tour.reset();
    car.x = world.start.x;
    car.z = world.start.z;
    car.heading = world.start.heading;
    car.speed = 0;
    car.sync();
    driving = true;
    walkMesh.visible = false;
    hud.setMode(true);
    camInitialized = false;
    winEl.hidden = true;
    phase = "explore";
  }
  const toStoreBtn = document.getElementById("to-store");
  toStoreBtn.textContent = t("toStore");
  toStoreBtn.addEventListener("click", (e) => {
    e.preventDefault();
    goToStore();
    toStoreBtn.blur();
  });
  const panel = document.getElementById("shop-panel");
  const panelName = document.getElementById("shop-name");
  const panelMat = document.getElementById("shop-mat");
  const panelPrice = document.getElementById("shop-price");
  const panelLink = document.getElementById("shop-link");
  document.getElementById("shop-brand").textContent = LANG === "zh" ? `${STORE.zh} \xB7 ${STORE.en}` : `${STORE.en} \xB7 ${STORE.zh}`;
  panelLink.textContent = t("viewOnline");
  panelLink.href = "#";
  panelLink.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(t("storeSoon"));
  });
  let nearItem = null;
  let shownItem = null;
  function showPanel(it) {
    if (it === shownItem) return;
    shownItem = it;
    if (!it) {
      panel.hidden = true;
      return;
    }
    const l = itemLabel(it);
    panelName.textContent = l.name;
    panelMat.textContent = l.mat;
    panelPrice.textContent = `${t("priceSample")}: ${l.price}`;
    panel.hidden = false;
  }
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  let camInitialized = false;
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  const night = params.get("night") === "1";
  if (night) {
    setFacadeNight(facades, true);
    sun.intensity = 0.18;
    sun.color.set(8952268);
    hemi.intensity = 0.28;
    amb.intensity = 0.08;
    amb.color.set(3359846);
    scene.background = new THREE.Color("#0b1220");
    scene.fog = new THREE.Fog(725536, 80, 900);
    renderer.setClearColor(725536, 1);
    renderer.toneMappingExposure = 0.85;
  }
  let fixedCam = null;
  function placeWalker(x, z, yaw, pitch = 0.12) {
    driving = false;
    walker.x = x;
    walker.z = z;
    walker.yaw = yaw;
    walker.pitch = pitch;
    walker.speed = 0;
    walker.sync();
    walkMesh.visible = true;
    carMesh.visible = true;
    hud.setMode(false);
    camInitialized = false;
  }
  function goToStore() {
    const parked = world.collision.resolve(store.bounds.minX - 9, store.bounds.maxZ - 2, car.radius);
    car.x = parked.x;
    car.z = parked.z;
    car.heading = 0;
    car.speed = 0;
    car.sync();
    placeWalker(store.entrance.x, store.entrance.z, store.entrance.yaw, 0.1);
    showToast(t("storeWelcome"));
  }
  function applyShot() {
    const b = store.bounds;
    if (shot === "jewelry-ext") {
      placeWalker(b.minX - 4, store.center.z + 2, Math.PI / 2 + 0.3);
      fixedCam = { pos: new THREE.Vector3(b.minX - 47, 3.6, b.maxZ + 11), look: new THREE.Vector3(b.minX + 63, 13, b.minZ - 96), fov: 56 };
      return;
    }
    if (shot === "jewelry-int") {
      placeWalker(b.minX + 2.6, store.center.z + 0.6, Math.PI / 2 + 0.25);
      fixedCam = { pos: new THREE.Vector3(b.minX + 0.9, 2.6, b.maxZ - 1.2), look: new THREE.Vector3(b.maxX - 3, 1, store.center.z - 3), fov: 70 };
      return;
    }
    if (shot === "jewelry-ring") {
      const it = store.items[0];
      placeWalker(it.x + 1.3, it.z + 0.4, -Math.PI / 2);
      fixedCam = { pos: new THREE.Vector3(it.x + 0.6, 1.72, it.z + 0.4), look: new THREE.Vector3(it.x, 1.38, it.z), fov: 42 };
      return;
    }
    if (shot === "jewelry-map") {
      goToStore();
      return;
    }
    if (shot === "opera-top" || shot === "store-top") {
      const look = shot === "store-top" ? store.center : project(151.214, -33.858);
      const h = shot === "store-top" ? 260 : 900;
      fixedCam = { pos: new THREE.Vector3(look.x, h, look.z + 1), look: new THREE.Vector3(look.x, 0, look.z), fov: 55 };
      return;
    }
    if (shot === "opera") {
      const look = project(151.2152, -33.8568);
      fixedCam = { pos: new THREE.Vector3(look.x - 260, 70, look.z + 120), look: new THREE.Vector3(look.x, 18, look.z), fov: 55 };
      return;
    }
    if (shot === "street") {
      const p = project(151.20715, -33.8682);
      placeWalker(p.x, p.z, 0.02, 0.1);
      fixedCam = { pos: new THREE.Vector3(p.x - 2, 2.6, p.z + 6), look: new THREE.Vector3(p.x + 6, 36, p.z - 90), fov: 60 };
      return;
    }
    if (shot === "townhall") {
      const p = project(151.2067, -33.87375);
      placeWalker(p.x, p.z, 0.02, 0.06);
      fixedCam = { pos: new THREE.Vector3(p.x + 1, 2.8, p.z + 4), look: new THREE.Vector3(p.x - 6, 18, p.z - 45), fov: 62 };
      return;
    }
    if (shot === "quay") {
      const storePt = project(151.2128, -33.85971);
      fixedCam = { pos: new THREE.Vector3(storePt.x - 58, 7.5, storePt.z + 28), look: new THREE.Vector3(storePt.x + 18, 16, storePt.z - 55), fov: 58 };
      return;
    }
    if (shot === "aerial") {
      const look = project(151.2095, -33.8665);
      camera.position.set(40, 420, -620);
      camera.lookAt(look.x, 40, look.z);
      if (!night) scene.fog = new THREE.Fog(13690096, 480, 3e3);
      return;
    }
    if (shot === "drive") {
      const p = project(151.21205, -33.8694);
      car.x = p.x;
      car.z = p.z;
      car.heading = 0.12;
      car.speed = 16;
      car.sync();
      driving = true;
      walkMesh.visible = false;
      carMesh.visible = true;
      hud.setMode(true);
    }
    if (shot === "walk") {
      const p = project(151.21165, -33.8702);
      driving = false;
      const parked = project(151.21205, -33.8694);
      car.x = parked.x;
      car.z = parked.z;
      car.heading = 0.12;
      car.speed = 0;
      car.sync();
      walker.x = p.x;
      walker.z = p.z;
      walker.yaw = 0.08;
      walker.pitch = 0.16;
      walker.sync();
      walkMesh.visible = true;
      carMesh.visible = true;
      hud.setMode(false);
    }
  }
  applyShot();
  function updateCamera(dt) {
    if (shot === "aerial") return;
    if (fixedCam) {
      if (fixedCam.fov && camera.fov !== fixedCam.fov) {
        camera.fov = fixedCam.fov;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(fixedCam.pos);
      camera.lookAt(fixedCam.look);
      return;
    }
    if (driving) {
      const back = 8.6;
      const up = 3.6;
      const desired = new THREE.Vector3(
        car.x - Math.sin(car.heading) * back,
        up,
        car.z + Math.cos(car.heading) * back
      );
      const look = new THREE.Vector3(
        car.x + Math.sin(car.heading) * 5.5,
        1.15,
        car.z - Math.cos(car.heading) * 5.5
      );
      if (!camInitialized) {
        camPos.copy(desired);
        camTarget.copy(look);
        camInitialized = true;
      } else {
        camPos.lerp(desired, 1 - Math.exp(-6 * dt));
        camTarget.lerp(look, 1 - Math.exp(-8 * dt));
      }
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
    } else {
      const indoors = store.isInside(walker.x, walker.z, -0.6);
      const dist = indoors ? 3.6 : 5.4;
      const yaw = walker.yaw;
      const pitch = walker.pitch;
      const cp = Math.cos(pitch);
      const desired = new THREE.Vector3(
        walker.x - Math.sin(yaw) * dist * cp,
        1.55 + Math.sin(pitch) * dist,
        walker.z + Math.cos(yaw) * dist * cp
      );
      if (indoors) {
        const b = store.bounds;
        desired.x = THREE.MathUtils.clamp(desired.x, b.minX - 3.5, b.maxX - 0.45);
        desired.z = THREE.MathUtils.clamp(desired.z, b.minZ + 0.45, b.maxZ - 0.45);
        desired.y = Math.min(Math.max(desired.y + 0.45, 2.1), desired.x < b.minX + 0.3 ? 2.6 : STORE.height - 1.2);
      }
      const look = new THREE.Vector3(walker.x, 1.45, walker.z);
      if (!camInitialized) {
        camPos.copy(desired);
        camTarget.copy(look);
        camInitialized = true;
      } else {
        camPos.lerp(desired, 1 - Math.exp(-9 * dt));
        camTarget.lerp(look, 1 - Math.exp(-12 * dt));
      }
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
    }
  }
  function tryToggleMode() {
    if (driving) {
      const left = 2.2;
      walker.x = car.x + Math.cos(car.heading) * left;
      walker.z = car.z + Math.sin(car.heading) * left;
      const cleared = world.collision.resolve(walker.x, walker.z, walker.radius);
      walker.x = cleared.x;
      walker.z = cleared.z;
      walker.yaw = car.heading;
      walker.pitch = 0.12;
      walker.sync();
      walkMesh.visible = true;
      driving = false;
      hud.setMode(false);
      camInitialized = false;
    } else {
      const d = Math.hypot(walker.x - car.x, walker.z - car.z);
      if (d < 5.5) {
        driving = true;
        walkMesh.visible = false;
        hud.setMode(true);
        camInitialized = false;
      }
    }
  }
  let fHeld = false;
  canvas.addEventListener("click", () => {
    if (!driving) canvas.requestPointerLock();
  });
  window.addEventListener("mousemove", (e) => {
    if (driving || document.pointerLockElement !== canvas) return;
    walker.yaw -= e.movementX * 22e-4;
    walker.pitch = clampPitch(walker.pitch + e.movementY * 18e-4);
  });
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });
  const agentMode = params.get("agent") === "1" && shot !== "aerial";
  const sim = new Simulator(world.city);
  function syncFromSim() {
    car.x = sim.car.x;
    car.z = sim.car.z;
    car.heading = sim.car.heading;
    car.speed = sim.car.speed;
    car.sync();
    walker.x = sim.walker.x;
    walker.z = sim.walker.z;
    walker.yaw = sim.walker.yaw;
    walker.pitch = sim.walker.pitch;
    walker.speed = sim.walker.speed;
    walker.sync();
    driving = sim.mode === "drive";
    walkMesh.visible = !driving;
    carMesh.visible = true;
    hud.setMode(driving);
    camInitialized = false;
    const p = sim.pose();
    hud.update(p.x, p.z, p.speed, p.heading, driving);
    updateCamera(0.05);
    renderer.render(scene, camera);
  }
  if (agentMode) {
    const gym = {
      reset(task, seed = 0) {
        const obs = sim.reset(task, seed);
        syncFromSim();
        return obs;
      },
      step(action = {}) {
        const result = sim.step(action);
        syncFromSim();
        return result;
      },
      observe() {
        return sim.observe();
      },
      plan() {
        return sim.plan();
      },
      screenshot() {
        return canvas.toDataURL("image/png");
      },
      tasks() {
        return simResetTasks();
      }
    };
    window.__GYM__ = gym;
  }
  function simResetTasks() {
    return TASKS.map((x) => ({ id: x.id, title: x.title, description: x.description }));
  }
  const selfTests = () => {
    const p = project(151.2066, -33.8731);
    const sample = world.collision.nearby(0, 0, 600).filter((b) => b.verts.length >= 3).slice(0, 30);
    const pushedOut = sample.filter((b) => {
      const cx = b.verts.reduce((acc, v) => acc + v.x, 0) / b.verts.length;
      const cz = b.verts.reduce((acc, v) => acc + v.z, 0) / b.verts.length;
      const r = world.collision.resolve(cx, cz, 0.5);
      return Math.hypot(r.x - cx, r.z - cz) > 0.01;
    }).length;
    return {
      cityLoaded: data.features.length > 1e4,
      buildingsExtruded: (world.counts.building ?? 0) > 1e3,
      roadsIndexed: world.roads.length > 1e3,
      landmarksInsideMap: Tour.inBounds() && tour.points.length === LANDMARKS.length,
      projectionSane: Math.abs(p.x) < 1500 && Math.abs(p.z) < 1500,
      collisionBlocksBuildings: pushedOut >= Math.min(10, sample.length) && sample.length > 0,
      storeWallsSolid: world.collision.resolve(store.bounds.maxX - 0.1, store.center.z, 0.38).hit,
      storeEnterable: !world.collision.resolve(store.center.x - 2, store.center.z, 0.38).hit && !world.collision.resolve(store.bounds.minX + 0.1, store.center.z, 0.38).hit,
      storeItems: store.items.length === 5,
      attributionVisible: /OpenStreetMap/.test(document.querySelector(".attribution")?.textContent ?? "")
    };
  };
  window.__omGame = {
    getState: () => ({
      phase,
      result: phase === "win" ? "win" : void 0,
      tick,
      selfId: "player-1",
      players: { "player-1": { x: driving ? car.x : walker.x, z: driving ? car.z : walker.z, mode: driving ? "drive" : "walk", speed: driving ? car.speed : walker.speed, connected: true } },
      tour: { visited: tour.visitedCount, total: tour.points.length, elapsedMs: Math.round(tour.elapsedMs()) },
      store: { inside: store.isInside(driving ? car.x : walker.x, driving ? car.z : walker.z), nearItem: nearItem?.id ?? null },
      lang: LANG
    }),
    getStats: () => ({ tick, features: data.features.length, buildings: world.counts.building ?? 0, fps, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    sendAction: (action) => {
      if (action?.type === "toggleMode") {
        tryToggleMode();
        return { ok: true };
      }
      if (action?.type === "restart") {
        restartTour();
        return { ok: true };
      }
      if (action?.type === "teleport" && action.landmark === STORE.id) {
        goToStore();
        return { ok: true };
      }
      if (action?.type === "teleport") {
        const target = tour.points.find((p) => p.id === action.landmark);
        if (!target) return { ok: false, reason: "unknown landmark" };
        const lm = LANDMARKS.find((l) => l.id === target.id);
        const spot = snapToRoad(world.city.roads, lm.lon + 6e-4, lm.lat, { drivable: true });
        car.x = spot.x;
        car.z = spot.z;
        car.heading = spot.heading;
        car.speed = 0;
        car.sync();
        camInitialized = false;
        driving = true;
        walkMesh.visible = false;
        hud.setMode(true);
        return { ok: true };
      }
      return { ok: false, reason: "unknown action" };
    },
    runSelfTests: selfTests
  };
  phase = "explore";
  if (shot === "jewelry-ring" || shot === "jewelry-int") {
    setTimeout(() => showPanel(store.items[0]), 0);
  }
  loader.classList.add("done");
  hudRoot.hidden = false;
  const clock = new THREE.Clock();
  let frames = 0;
  let fps = 0;
  let fpsFrames = 0;
  let fpsTime = 0;
  function frame() {
    const dt = clock.getDelta();
    const input = readInput();
    input.handbrake = keys.has("Space");
    if (keys.has("KeyF")) {
      if (!fHeld) tryToggleMode();
      fHeld = true;
    } else fHeld = false;
    if (keys.has("KeyR")) {
      keys.delete("KeyR");
      restartTour();
    }
    if (storeKeyPressed || keys.has("KeyJ")) {
      storeKeyPressed = false;
      keys.delete("KeyJ");
      goToStore();
    }
    if (!agentMode && shot !== "aerial") {
      if (driving) car.update(dt, input, world.collision, world.extent);
      else walker.update(dt, input, world.collision, world.extent);
    }
    car.sync();
    walker.sync();
    updateCamera(dt);
    const followX = driving ? car.x : walker.x;
    const followZ = driving ? car.z : walker.z;
    const followSpeed = driving ? car.speed : walker.speed;
    const followHead = driving ? car.heading : walker.yaw;
    hud.update(followX, followZ, followSpeed, followHead, driving);
    tick++;
    const hit = tour.update(dt, followX, followZ);
    if (hit) {
      showToast(t("tourGot", { n: hit.name }));
      if (tour.done) {
        phase = "win";
        saveBest(tour.elapsedMs());
        const best = readBest();
        document.getElementById("win-body").textContent = t("winBody", { c: tour.points.length, t: formatTime(tour.elapsedMs()) }) + (best ? "  " + t("best", { t: formatTime(best) }) : "");
        winEl.hidden = false;
      }
    }
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toast.hidden = true;
    }
    tourCount.textContent = `${tour.visitedCount}/${tour.points.length}`;
    tourTime.textContent = formatTime(tour.elapsedMs());
    const next = tour.nearestUnvisited(followX, followZ);
    tourNext.textContent = next ? t("tourNext", { n: next.point.name, d: Math.round(next.dist) }) : t("winTitle");
    hud.setTarget(next ? next.point : null);
    nearItem = store.update(dt, followX, followZ, camera.position);
    if (driving) nearItem = null;
    showPanel(nearItem);
    renderer.render(scene, camera);
    frames++;
    fpsFrames++;
    fpsTime += dt;
    if (fpsTime >= 0.5) {
      fps = fpsFrames / fpsTime;
      fpsFrames = 0;
      fpsTime = 0;
      window.__SYDNEY_STATS__ = {
        fps: Math.round(fps * 10) / 10,
        calls: renderer.info.render.calls,
        tris: renderer.info.render.triangles
      };
    }
    if (frames === 3) window.__SYDNEY_READY__ = true;
    requestAnimationFrame(frame);
  }
  updateCamera(0.016);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
boot().catch((err) => {
  console.error(err);
  window.__SYDNEY_ERROR__ = String(err);
  loader.querySelector(".loader-sub").textContent = t("failed") + String(err);
});
function setupTouch() {
  const pad = document.getElementById("touch");
  if (!pad) return;
  if (!matchMedia("(pointer: coarse)").matches && !new URLSearchParams(location.search).has("touch")) return;
  pad.hidden = false;
  pad.querySelectorAll("[data-key]").forEach((btn) => {
    const code = btn.dataset.key;
    const down = (e) => {
      e.preventDefault();
      keys.add(code);
      btn.classList.add("on");
    };
    const up = (e) => {
      e.preventDefault();
      keys.delete(code);
      btn.classList.remove("on");
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", up);
  });
}
