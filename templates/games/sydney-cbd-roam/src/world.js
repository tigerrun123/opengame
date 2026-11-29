// Generated from src/world.ts (sydney-cbd-roam). Edit freely.
import * as THREE from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import {
  asLine,
  asPolygons,
  BBOX,
  project,
  signedArea
} from "./geo.js";
import { OPERA_PODIUM_HEIGHT } from "./opera.js";
import { buildCityState, nearestStreet as nearestStreetIndexed } from "./sim/city.js";
import {
  ROOF_TILE_M,
  SHOP_H,
  SHOP_TILE_M,
  WALL_TILE_M,
  addWallQuad,
  classifyFacade,
  finishAccum,
  newAccum,
  setRoofUv
} from "./facades.js";
const ROAD_WIDTH = {
  motorway: 16,
  motorway_link: 8,
  trunk: 13,
  trunk_link: 8,
  primary: 12,
  primary_link: 7,
  secondary: 10.5,
  secondary_link: 6.5,
  tertiary: 9,
  tertiary_link: 6,
  residential: 7.5,
  unclassified: 7.5,
  living_street: 8,
  service: 5,
  pedestrian: 10,
  footway: 2.2,
  path: 2,
  cycleway: 2.4,
  steps: 2.2,
  track: 3.2,
  corridor: 2
};
function buildWorld(data, facades) {
  const city = buildCityState(data);
  const group = new THREE.Group();
  const collision = city.collision;
  const extent = city.extent;
  const ground = makeGround();
  group.add(ground);
  const parkGeoms = [];
  const waterGeoms = [];
  const wallAcc = new Map();
  const shopAcc = newAccum();
  const roofGeoms = { tiles: [], concrete: [] };
  const roadMajor = [];
  const roadMinor = [];
  const roadFoot = [];
  const markings = [];
  const roads = city.roads;
  const skipHighways = new Set(["corridor", "proposed", "construction", "abandoned", "elevator"]);
  for (const feature of data.features) {
    const kind = feature.properties.kind;
    if (kind === "park") {
      const g = flatPolygons(feature, 0.02);
      if (g) parkGeoms.push(g);
    } else if (kind === "water") {
      const g = flatPolygons(feature, 0.01);
      if (g) waterGeoms.push(g);
    } else if (kind === "building") {
      extrudeBuilding(feature, wallAcc, roofGeoms, shopAcc);
    } else if (kind === "road") {
      const hw = feature.properties.highway ?? "unclassified";
      if (skipHighways.has(hw)) continue;
      if (feature.properties.tunnel === "yes") continue;
      const line = asLine(feature);
      if (!line || line.length < 2) continue;
      const pts = line.map(([lon, lat]) => project(lon, lat));
      const lanes = feature.properties.lanes ? parseFloat(feature.properties.lanes) : NaN;
      const width = Number.isFinite(lanes) && lanes > 0 ? Math.min(22, Math.max(4, lanes * 3.4)) : ROAD_WIDTH[hw] ?? 7;
      const layer = parseFloat(feature.properties.layer ?? "0") || 0;
      const y = feature.properties.bridge === "yes" || layer > 0 ? 0.04 + Math.max(layer, 1) * 5.5 : hw === "footway" || hw === "path" || hw === "steps" || hw === "cycleway" ? 0.055 : 0.04;
      const ribbon = makeRibbon(pts, width, y);
      if (!ribbon) continue;
      const major = ["motorway", "trunk", "primary", "secondary", "tertiary"].some(
        (k) => hw.startsWith(k)
      );
      const foot = ["footway", "path", "steps", "cycleway", "pedestrian"].includes(hw);
      if (major) roadMajor.push(ribbon);
      else if (foot) roadFoot.push(ribbon);
      else roadMinor.push(ribbon);
      if (major && width >= 8 && pts.length >= 2) {
        const mark = makeRibbon(pts, 0.18, y + 0.015);
        if (mark) markings.push(mark);
      }
    }
  }
  const flat = (o) => ({ polygonOffset: true, polygonOffsetFactor: o, polygonOffsetUnits: o });
  addMerged(group, parkGeoms, new THREE.MeshLambertMaterial({ color: "#3f8f54", ...flat(4) }));
  addMerged(group, waterGeoms, new THREE.MeshLambertMaterial({ color: "#2b7c9a", ...flat(2) }));
  addMerged(group, roadFoot, new THREE.MeshLambertMaterial({ color: "#6d6860" }));
  addMerged(group, roadMinor, new THREE.MeshLambertMaterial({ color: "#3a3a3c" }));
  addMerged(group, roadMajor, new THREE.MeshLambertMaterial({ color: "#2b2c30" }));
  addMerged(group, markings, new THREE.MeshLambertMaterial({ color: "#d6c281" }));
  if (facades) {
    for (const style of Object.keys(WALL_TILE_M)) {
      const acc = wallAcc.get(style);
      if (!acc) continue;
      const geom = finishAccum(acc);
      if (geom) {
        const mesh = new THREE.Mesh(geom, facades.walls[style]);
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    }
    const shopGeom = finishAccum(shopAcc);
    if (shopGeom) {
      const mesh = new THREE.Mesh(shopGeom, facades.shop);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    for (const style of Object.keys(ROOF_TILE_M)) {
      addMerged(group, roofGeoms[style], facades.roofs[style]);
    }
  }
  return { group, collision, roads, counts: data.meta.counts, extent, start: city.start, city };
}
function addMerged(group, geoms, material) {
  if (!geoms.length) return;
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  if (!merged) return;
  merged.computeVertexNormals();
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  group.add(mesh);
}
function makeGround() {
  const sw = project(BBOX.west, BBOX.south);
  const ne = project(BBOX.east, BBOX.north);
  const w = Math.abs(ne.x - sw.x) + 400;
  const d = Math.abs(sw.z - ne.z) + 400;
  const geom = new THREE.PlaneGeometry(w, d);
  geom.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(
    geom,
    new THREE.MeshLambertMaterial({ color: "#5a564c", polygonOffset: true, polygonOffsetFactor: 8, polygonOffsetUnits: 8 })
  );
  const cx = (sw.x + ne.x) / 2;
  const cz = (sw.z + ne.z) / 2;
  mesh.position.set(cx, -0.08, cz);
  mesh.receiveShadow = true;
  return mesh;
}
function projectRing(ring) {
  const pts = ring.map(([lon, lat]) => project(lon, lat));
  if (pts.length >= 2) {
    const a = pts[0], b = pts[pts.length - 1];
    if (Math.hypot(a.x - b.x, a.z - b.z) < 0.05) pts.pop();
  }
  return pts;
}
function shapeFromRings(rings) {
  if (!rings.length) return null;
  const outer = projectRing(rings[0]);
  if (outer.length < 3) return null;
  if (signedArea(outer) > 0) outer.reverse();
  const shape = new THREE.Shape();
  shape.moveTo(outer[0].x, -outer[0].z);
  for (let i = 1; i < outer.length; i++) shape.lineTo(outer[i].x, -outer[i].z);
  shape.closePath();
  for (let h = 1; h < rings.length; h++) {
    const holePts = projectRing(rings[h]);
    if (holePts.length < 3) continue;
    if (signedArea(holePts) < 0) holePts.reverse();
    const hole = new THREE.Path();
    hole.moveTo(holePts[0].x, -holePts[0].z);
    for (let i = 1; i < holePts.length; i++) hole.lineTo(holePts[i].x, -holePts[i].z);
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}
function flatPolygons(feature, y) {
  const polys = asPolygons(feature);
  const geoms = [];
  for (const rings of polys) {
    const shape = shapeFromRings(rings);
    if (!shape) continue;
    try {
      const g = new THREE.ShapeGeometry(shape);
      g.rotateX(-Math.PI / 2);
      g.translate(0, y, 0);
      geoms.push(g);
    } catch {
    }
  }
  if (!geoms.length) return null;
  if (geoms.length === 1) return geoms[0];
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  return merged;
}
function getOrCreate(map, style) {
  let acc = map.get(style);
  if (!acc) {
    acc = newAccum();
    map.set(style, acc);
  }
  return acc;
}
function orientedRings(rings) {
  const out = [];
  for (let h = 0; h < rings.length; h++) {
    const pts = projectRing(rings[h]);
    if (pts.length < 3) continue;
    const area = signedArea(pts);
    if (h === 0) {
      if (area > 0) pts.reverse();
    } else if (area < 0) {
      pts.reverse();
    }
    out.push(pts);
  }
  return out;
}
function addRingWalls(acc, ring, y0, y1, scaleU, scaleV, tint, vMode = "world") {
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    addWallQuad(acc, a.x, a.z, b.x, b.z, y0, y1, scaleU, scaleV, tint, vMode);
  }
}
function extrudeBuilding(feature, wallAcc, roofGeoms, shopAcc) {
  const polys = asPolygons(feature);
  const isOpera = feature.properties.osm === "relation/9596872";
  const pick = classifyFacade(feature);
  const height = isOpera ? OPERA_PODIUM_HEIGHT : Math.max(3, feature.properties.height ?? 12);
  const minH = Math.max(0, feature.properties.minHeight ?? 0);
  const top = Math.max(minH + 2.4, height);
  const shop = pick.shop && !isOpera && top - minH > SHOP_H + 2.4;
  const shopTop = shop ? minH + SHOP_H : minH;
  const wallScale = WALL_TILE_M[pick.wall];
  const walls = getOrCreate(wallAcc, pick.wall);
  for (const rings of polys) {
    const oriented = orientedRings(rings);
    if (!oriented.length) continue;
    for (const ring of oriented) {
      if (shop) {
        addRingWalls(shopAcc, ring, minH, shopTop, SHOP_TILE_M.u, SHOP_TILE_M.v, pick.tint, "band");
        addRingWalls(walls, ring, shopTop, top, wallScale.u, wallScale.v, pick.tint);
      } else {
        addRingWalls(walls, ring, minH, top, wallScale.u, wallScale.v, pick.tint);
      }
    }
    const shape = shapeFromRings(rings);
    if (!shape) continue;
    try {
      const geom = new THREE.ShapeGeometry(shape);
      geom.rotateX(-Math.PI / 2);
      geom.translate(0, top + 0.02, 0);
      setRoofUv(geom, ROOF_TILE_M[pick.roof], pick.tint);
      roofGeoms[pick.roof].push(geom);
    } catch {
    }
  }
}
function makeRibbon(pts, width, y) {
  if (pts.length < 2 || width <= 0) return null;
  const half = width * 0.5;
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    let dx = next.x - prev.x;
    let dz = next.z - prev.z;
    const len = Math.hypot(dx, dz);
    if (len < 1e-5) {
      dx = 0;
      dz = 1;
    } else {
      dx /= len;
      dz /= len;
    }
    let px = -dz;
    let pz = dx;
    if (i > 0 && i < pts.length - 1) {
      const inX = pts[i].x - prev.x;
      const inZ = pts[i].z - prev.z;
      const outX = next.x - pts[i].x;
      const outZ = next.z - pts[i].z;
      const inL = Math.hypot(inX, inZ);
      const outL = Math.hypot(outX, outZ);
      if (inL > 1e-5 && outL > 1e-5) {
        const ix = inX / inL, iz = inZ / inL;
        const ox = outX / outL, oz = outZ / outL;
        let mx = -iz - oz;
        let mz = ix + ox;
        mx = -iz + -oz;
        mz = ix + ox;
        const ml = Math.hypot(mx, mz);
        if (ml > 1e-5) {
          mx /= ml;
          mz /= ml;
          const dot = mx * -dz + mz * dx;
          const miter = Math.min(4, 1 / Math.max(0.25, Math.abs(dot)));
          px = mx * miter;
          pz = mz * miter;
        }
      }
    }
    left.push(new THREE.Vector3(pts[i].x + px * half, y, pts[i].z + pz * half));
    right.push(new THREE.Vector3(pts[i].x - px * half, y, pts[i].z - pz * half));
  }
  const positions = [];
  const indices = [];
  for (let i = 0; i < pts.length; i++) {
    positions.push(left[i].x, left[i].y, left[i].z);
    positions.push(right[i].x, right[i].y, right[i].z);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  return geom;
}
function pickStart(roads) {
  const target = project(151.20715, -33.86755);
  let best = null;
  for (const road of roads) {
    if (road.length < 2) continue;
    const name = road[0].name ?? "";
    const hw = road[0].highway;
    const isGeorge = name === "George Street";
    const drivable = !["footway", "path", "steps", "cycleway", "corridor"].includes(hw);
    for (let i = 0; i < road.length; i++) {
      const p = road[i];
      const d = Math.hypot(p.x - target.x, p.z - target.z);
      let score = d;
      if (isGeorge) score -= 80;
      if (name === "Martin Place") score -= 20;
      if (drivable) score -= 15;
      if (isGeorge && hw === "pedestrian") score -= 10;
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
        best = { score, x: p.x, z: p.z, heading };
      }
    }
  }
  return best ?? { x: 0, z: 0, heading: 0 };
}
function nearestStreet(roads, x, z) {
  return nearestStreetIndexed(roads, x, z);
}
export {
  buildWorld,
  nearestStreet
};
