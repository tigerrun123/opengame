// Generated from src/sim/city.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import {
  asLine,
  asPolygons,
  BBOX,
  ORIGIN,
  project
} from "../geo.js";
import { CollisionGrid } from "../collision.js";
const SKIP_HIGHWAYS = new Set([
  "corridor",
  "proposed",
  "construction",
  "abandoned",
  "elevator"
]);
function buildCityState(data) {
  const collision = new CollisionGrid();
  const extent = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
  const roads = [];
  for (const feature of data.features) {
    const kind = feature.properties.kind;
    if (kind === "building") {
      addBuildings(feature, collision, extent);
    } else if (kind === "road") {
      const hw = feature.properties.highway ?? "unclassified";
      if (SKIP_HIGHWAYS.has(hw)) continue;
      if (feature.properties.tunnel === "yes") continue;
      const line = asLine(feature);
      if (!line || line.length < 2) continue;
      const pts = line.map(([lon, lat]) => ({
        ...project(lon, lat),
        name: feature.properties.name,
        highway: hw,
        oneway: feature.properties.oneway
      }));
      roads.push(pts);
    }
  }
  if (!Number.isFinite(extent.minX)) {
    const sw = project(BBOX.west, BBOX.south);
    const ne = project(BBOX.east, BBOX.north);
    extent.minX = sw.x;
    extent.maxX = ne.x;
    extent.minZ = ne.z;
    extent.maxZ = sw.z;
  }
  collision.bounds = { ...extent };
  const start = pickDriveSpawn(roads, collision);
  const streets = new StreetIndex(roads);
  return {
    collision,
    roads,
    extent,
    start,
    streets,
    counts: data.meta?.counts ?? {}
  };
}
function addBuildings(feature, collision, extent) {
  const polys = asPolygons(feature);
  const height = feature.properties.height ?? null;
  const name = feature.properties.name ?? null;
  for (const rings of polys) {
    const outer = projectRing(rings[0]);
    if (outer.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of outer) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    extent.minX = Math.min(extent.minX, minX);
    extent.maxX = Math.max(extent.maxX, maxX);
    extent.minZ = Math.min(extent.minZ, minZ);
    extent.maxZ = Math.max(extent.maxZ, maxZ);
    const obs = { minX, maxX, minZ, maxZ, verts: outer, name, height };
    collision.add(obs);
  }
}
function projectRing(ring) {
  const pts = ring.map(([lon, lat]) => project(lon, lat));
  if (pts.length >= 2) {
    const a = pts[0], b = pts[pts.length - 1];
    if (Math.hypot(a.x - b.x, a.z - b.z) < 0.05) pts.pop();
  }
  return pts;
}
function footprintClearance(collision, x, z, search = 40) {
  const near = collision.nearby(x, z, search);
  let min = search;
  for (const o of near) {
    const dx = Math.max(o.minX - x, 0, x - o.maxX);
    const dz = Math.max(o.minZ - z, 0, z - o.maxZ);
    const inside = x >= o.minX && x <= o.maxX && z >= o.minZ && z <= o.maxZ;
    const d = inside ? 0 : Math.hypot(dx, dz);
    if (d < min) min = d;
  }
  return min;
}
function pickDriveSpawn(roads, collision) {
  const target = project(ORIGIN.lon, ORIGIN.lat);
  const candidates = [];
  for (const road of roads) {
    if (road.length < 2) continue;
    const name = road[0]?.name ?? "";
    const hw = road[0]?.highway ?? "";
    if (!/George Street/i.test(name)) continue;
    if (["footway", "path", "steps", "cycleway", "corridor"].includes(hw)) continue;
    for (let i = 0; i < road.length - 1; i++) {
      const a = road[i];
      const b = road[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      if (len < 1) continue;
      const steps = Math.max(1, Math.ceil(len / 6));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        const dOrig = Math.hypot(x - target.x, z - target.z);
        if (dOrig > 180) continue;
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        if (dz > 0) {
          dx = -dx;
          dz = -dz;
        }
        const heading = Math.atan2(dx, -dz);
        const backX = x - Math.sin(heading) * 10;
        const backZ = z + Math.cos(heading) * 10;
        const side = footprintClearance(collision, x, z);
        const behind = footprintClearance(collision, backX, backZ);
        const midHit = collision.resolve(x, z, 1.2).hit;
        const backHit = collision.resolve(backX, backZ, 2.2).hit;
        let score = side + behind * 1.6 - dOrig * 0.12;
        if (midHit) score -= 80;
        if (backHit) score -= 50;
        if (z > 20 && z < 130) score += 18;
        candidates.push({ score, x, z, heading, name, highway: hw });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] ?? snapToRoad(roads, ORIGIN.lon, ORIGIN.lat, { preferNames: ["George Street"], drivable: true });
}
function snapToRoad(roads, lon, lat, opts = {}) {
  const target = project(lon, lat);
  let best = null;
  const prefer = new Set(opts.preferNames ?? []);
  for (const road of roads) {
    if (road.length < 2) continue;
    const name = road[0].name ?? "";
    const hw = road[0].highway;
    const isFoot = ["footway", "path", "steps", "cycleway", "corridor"].includes(hw);
    if (opts.drivable && isFoot) continue;
    for (let i = 0; i < road.length; i++) {
      const p = road[i];
      const d = Math.hypot(p.x - target.x, p.z - target.z);
      let score = d;
      if (prefer.has(name)) score -= 60;
      if (!isFoot) score -= 8;
      if (!best || score < best.score) {
        const a = road[Math.max(0, i - 1)];
        const b = road[Math.min(road.length - 1, i + 1)];
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        if (dz > 0) {
          dx = -dx;
          dz = -dz;
        }
        const heading = Math.atan2(dx, -dz);
        best = { score, x: p.x, z: p.z, heading, name, highway: hw };
      }
    }
  }
  return best ?? { x: target.x, z: target.z, heading: 0 };
}
const STREET_CELL = 20;
class StreetIndex {
  constructor(roads) {
    __publicField(this, "cells", new Map());
    for (const road of roads) {
      const n = road[0]?.name;
      if (!n) continue;
      for (const p of road) {
        const k = `${Math.floor(p.x / STREET_CELL)}:${Math.floor(p.z / STREET_CELL)}`;
        let list = this.cells.get(k);
        if (!list) {
          list = [];
          this.cells.set(k, list);
        }
        list.push({ x: p.x, z: p.z, name: n });
      }
    }
  }
  nearest(x, z, maxDist = 40) {
    const r = Math.ceil(maxDist / STREET_CELL);
    const cx = Math.floor(x / STREET_CELL);
    const cz = Math.floor(z / STREET_CELL);
    let best = maxDist;
    let name = "";
    for (let iz = cz - r; iz <= cz + r; iz++) {
      for (let ix = cx - r; ix <= cx + r; ix++) {
        const list = this.cells.get(`${ix}:${iz}`);
        if (!list) continue;
        for (const p of list) {
          const d = Math.hypot(p.x - x, p.z - z);
          if (d < best) {
            best = d;
            name = p.name;
          }
        }
      }
    }
    return name;
  }
}
function nearestStreet(roads, x, z) {
  return new StreetIndex(roads).nearest(x, z);
}
export {
  StreetIndex,
  buildCityState,
  nearestStreet,
  pickDriveSpawn,
  snapToRoad
};
