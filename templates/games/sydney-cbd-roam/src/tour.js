// Generated from src/tour.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../vendor/three.module.min.js";
import { project, BBOX } from "./geo.js";
import { LANG } from "./i18n.js";
const LANDMARKS = [
  { id: "town-hall", zh: "\u6089\u5C3C\u5E02\u653F\u5385", en: "Sydney Town Hall", lat: -33.8731, lon: 151.2066 },
  { id: "qvb", zh: "\u7EF4\u591A\u5229\u4E9A\u5973\u738B\u5927\u53A6", en: "Queen Victoria Building", lat: -33.8712, lon: 151.2068 },
  { id: "sydney-tower", zh: "\u6089\u5C3C\u5854", en: "Sydney Tower Eye", lat: -33.8704, lon: 151.2085 },
  { id: "martin-place", zh: "\u9A6C\u4E01\u5E7F\u573A", en: "Martin Place", lat: -33.8677, lon: 151.2093 },
  { id: "hyde-park", zh: "\u6D77\u5FB7\u516C\u56ED", en: "Hyde Park", lat: -33.8712, lon: 151.2118 },
  { id: "circular-quay", zh: "\u73AF\u5F62\u7801\u5934", en: "Circular Quay", lat: -33.8615, lon: 151.2108 },
  { id: "the-rocks", zh: "\u5CA9\u77F3\u533A", en: "The Rocks", lat: -33.8597, lon: 151.2085 },
  { id: "barangaroo", zh: "\u5DF4\u5170\u52A0\u9C81", en: "Barangaroo", lat: -33.8598, lon: 151.202 },
  { id: "wynyard", zh: "\u6E29\u4E9A\u5FB7", en: "Wynyard", lat: -33.8657, lon: 151.2058 },
  { id: "darling-harbour", zh: "\u8FBE\u4EE4\u6E2F", en: "Darling Harbour", lat: -33.8708, lon: 151.2023 },
  { id: "opera-house", zh: "\u6089\u5C3C\u6B4C\u5267\u9662", en: "Sydney Opera House", lat: -33.858, lon: 151.2148 },
  // Placeholder shop on the East Circular Quay promenade (see jewelry.ts); beam stands on the promenade in front.
  { id: "jewelry-studio", zh: "\u73E0\u5B9D\u5DE5\u4F5C\u5BA4", en: "Jewelry Studio", lat: -33.859709, lon: 151.212656 }
];
const CHECKIN_RADIUS = 40;
class Tour {
  constructor(scene) {
    __publicField(this, "points");
    __publicField(this, "startedAt", performance.now());
    __publicField(this, "finishedAt", null);
    __publicField(this, "t", 0);
    this.points = LANDMARKS.map((l) => {
      const p = project(l.lon, l.lat);
      const mesh = makeMarker();
      mesh.position.set(p.x, 0, p.z);
      scene.add(mesh);
      return { id: l.id, name: LANG === "zh" ? l.zh : l.en, x: p.x, z: p.z, visited: false, mesh };
    });
  }
  static inBounds() {
    return LANDMARKS.every((l) => l.lat > BBOX.south && l.lat < BBOX.north && l.lon > BBOX.west && l.lon < BBOX.east);
  }
  get visitedCount() {
    return this.points.filter((p) => p.visited).length;
  }
  get done() {
    return this.visitedCount === this.points.length;
  }
  elapsedMs() {
    return (this.finishedAt ?? performance.now()) - this.startedAt;
  }
  nearestUnvisited(x, z) {
    let best = null;
    for (const p of this.points) {
      if (p.visited) continue;
      const d = Math.hypot(p.x - x, p.z - z);
      if (!best || d < best.dist) best = { point: p, dist: d };
    }
    return best;
  }
  /** Returns the landmark checked in this frame, if any. */
  update(dt, x, z) {
    this.t += dt;
    let hit = null;
    for (const p of this.points) {
      p.mesh.rotation.y += dt * 0.8;
      const s = 1 + Math.sin(this.t * 3 + p.x) * 0.06;
      p.mesh.scale.set(s, 1, s);
      if (!p.visited && Math.hypot(p.x - x, p.z - z) < CHECKIN_RADIUS) {
        p.visited = true;
        hit = p;
        p.mesh.visible = false;
      }
    }
    if (hit && this.done && this.finishedAt === null) this.finishedAt = performance.now();
    return hit;
  }
  reset() {
    for (const p of this.points) {
      p.visited = false;
      p.mesh.visible = true;
    }
    this.startedAt = performance.now();
    this.finishedAt = null;
  }
}
function makeMarker() {
  const g = new THREE.Group();
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 90, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 16760906, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false })
  );
  beam.position.y = 45;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(6, 0.5, 8, 32),
    new THREE.MeshBasicMaterial({ color: 16765806, fog: false })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.6;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(2.4), new THREE.MeshBasicMaterial({ color: 16773560, fog: false }));
  gem.position.y = 8;
  g.add(beam, ring, gem);
  return g;
}
function formatTime(ms) {
  const s = Math.floor(ms / 1e3);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export {
  CHECKIN_RADIUS,
  LANDMARKS,
  Tour,
  formatTime
};
