// Generated from src/collision.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key2, value) => key2 in obj ? __defProp(obj, key2, { enumerable: true, configurable: true, writable: true, value }) : obj[key2] = value;
var __publicField = (obj, key2, value) => __defNormalProp(obj, typeof key2 !== "symbol" ? key2 + "" : key2, value);
const CELL = 24;
function key(cx, cz) {
  return `${cx}:${cz}`;
}
class CollisionGrid {
  constructor() {
    __publicField(this, "cells", new Map());
    __publicField(this, "bounds", { minX: 0, maxX: 0, minZ: 0, maxZ: 0 });
  }
  add(obs) {
    const x0 = Math.floor(obs.minX / CELL);
    const x1 = Math.floor(obs.maxX / CELL);
    const z0 = Math.floor(obs.minZ / CELL);
    const z1 = Math.floor(obs.maxZ / CELL);
    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const k = key(cx, cz);
        let list = this.cells.get(k);
        if (!list) {
          list = [];
          this.cells.set(k, list);
        }
        list.push(obs);
      }
    }
  }
  nearby(x, z, radius) {
    const x0 = Math.floor((x - radius) / CELL);
    const x1 = Math.floor((x + radius) / CELL);
    const z0 = Math.floor((z - radius) / CELL);
    const z1 = Math.floor((z + radius) / CELL);
    const out = [];
    const seen = new Set();
    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const list = this.cells.get(key(cx, cz));
        if (!list) continue;
        for (const o of list) {
          if (seen.has(o)) continue;
          seen.add(o);
          out.push(o);
        }
      }
    }
    return out;
  }
  /**
   * Push a circle out of building footprints. Returns true if a hit occurred.
   */
  resolve(x, z, radius) {
    let px = x;
    let pz = z;
    let hit = false;
    let nx = 0;
    let nz = 0;
    for (let pass = 0; pass < 3; pass++) {
      const list = this.nearby(px, pz, radius + 2);
      let moved = false;
      for (const o of list) {
        if (px + radius < o.minX || px - radius > o.maxX || pz + radius < o.minZ || pz - radius > o.maxZ) {
          continue;
        }
        const res = circleVsPolygon(px, pz, radius, o.verts);
        if (res) {
          px += res.nx * res.depth;
          pz += res.nz * res.depth;
          nx = res.nx;
          nz = res.nz;
          hit = true;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return { x: px, z: pz, hit, nx, nz };
  }
}
function pointInPoly(x, z, verts) {
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const xi = verts[i].x, zi = verts[i].z;
    const xj = verts[j].x, zj = verts[j].z;
    const intersect = zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function circleVsPolygon(x, z, radius, verts) {
  let bestD = Infinity;
  let bx = 0, bz = 0;
  const n = verts.length;
  for (let i = 0; i < n; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % n];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const apx = x - a.x;
    const apz = z - a.z;
    const ab2 = abx * abx + abz * abz || 1;
    const t = Math.max(0, Math.min(1, (apx * abx + apz * abz) / ab2));
    const cx = a.x + abx * t - x;
    const cz = a.z + abz * t - z;
    const d2 = cx * cx + cz * cz;
    if (d2 < bestD) {
      bestD = d2;
      bx = cx;
      bz = cz;
    }
  }
  const inside = pointInPoly(x, z, verts);
  const dist = Math.sqrt(bestD);
  if (!inside && dist >= radius) return null;
  let nx, nz, depth;
  if (dist < 1e-6) {
    nx = 0;
    nz = 1;
    depth = radius;
  } else if (inside) {
    nx = -bx / dist;
    nz = -bz / dist;
    depth = dist + radius;
  } else {
    nx = -bx / dist;
    nz = -bz / dist;
    depth = radius - dist;
  }
  return { nx, nz, depth };
}
export {
  CollisionGrid
};
