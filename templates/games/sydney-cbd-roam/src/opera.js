// Generated from src/opera.ts (sydney-cbd-roam). Edit freely.
import * as THREE from "../vendor/three.module.min.js";
import { project } from "./geo.js";
const HALLS = [
  { name: "Concert Hall", c: [151.214991, -33.856802], front: [151.215018, -33.856401], scale: 1 },
  { name: "Joan Sutherland Theatre", c: [151.215556, -33.856856], front: [151.215715, -33.856598], scale: 0.9 }
];
const OPERA_PODIUM_HEIGHT = 9;
function buildOperaHouse() {
  const group = new THREE.Group();
  group.name = "opera-house-sails";
  const mat = new THREE.MeshLambertMaterial({ color: "#f5f2ea", emissive: "#3a3833", side: THREE.DoubleSide });
  const ribMat = new THREE.MeshLambertMaterial({ color: "#d9d3c5", side: THREE.DoubleSide });
  for (const h of HALLS) {
    const c = project(h.c[0], h.c[1]);
    const f = project(h.front[0], h.front[1]);
    const ax = new THREE.Vector2(f.x - c.x, f.z - c.z).normalize();
    const front = { x: f.x - ax.x * 2, z: f.z - ax.y * 2 };
    const s = h.scale;
    const shells = [
      { off: 0, len: 34, h: 50, w: 17 },
      { off: 24, len: 30, h: 42, w: 16 },
      { off: 46, len: 26, h: 31, w: 14 }
    ];
    for (const sh of shells) {
      const o = { x: front.x - ax.x * sh.off * s, z: front.z - ax.y * sh.off * s };
      group.add(new THREE.Mesh(shellGeometry(o, ax, sh.len * s, sh.h * s, sh.w * s), mat));
      group.add(new THREE.Mesh(ridgeGeometry(o, ax, sh.len * s, sh.h * s), ribMat));
    }
    const backO = { x: front.x - ax.x * 92 * s, z: front.z - ax.y * 92 * s };
    const back = new THREE.Vector2(-ax.x, -ax.y);
    group.add(new THREE.Mesh(shellGeometry(backO, back, 20 * s, 22 * s, 12 * s), mat));
  }
  const b = project(151.214686, -33.857532);
  const bAx = new THREE.Vector2(-0.35, -0.94).normalize();
  group.add(new THREE.Mesh(shellGeometry({ x: b.x + bAx.x * 8, z: b.z + bAx.y * 8 }, bAx, 16, 20, 11), mat));
  group.position.y = OPERA_PODIUM_HEIGHT - 0.2;
  return group;
}
function shellGeometry(front, ax, len, height, width) {
  const px = -ax.y, pz = ax.x;
  const U = 22, V = 14;
  const pos = [];
  const idx = [];
  for (let j = 0; j <= V; j++) {
    const v = j / V;
    const h = height * Math.pow(v, 0.75);
    const w = width / 2 * (0.25 + 0.75 * Math.sin(v * Math.PI / 2));
    const along = -len + v * len;
    for (let i = 0; i <= U; i++) {
      const t = i / U * 2 - 1;
      const a = Math.abs(t);
      const y = h * Math.pow(1 - a, 0.62);
      const lean = y / Math.max(1, height) * len * 0.12;
      const x = front.x + ax.x * (along + lean) + px * w * t;
      const z = front.z + ax.y * (along + lean) + pz * w * t;
      pos.push(x, y, z);
    }
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
    const a = j * (U + 1) + i, b2 = a + 1, c = a + U + 1, d = c + 1;
    idx.push(a, c, b2, b2, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function ridgeGeometry(front, ax, len, height) {
  const pts = [];
  for (let j = 0; j <= 16; j++) {
    const v = j / 16;
    const y = height * Math.pow(v, 0.75) + 0.15;
    const lean = y / Math.max(1, height) * len * 0.12;
    const along = -len + v * len + lean;
    pts.push(new THREE.Vector3(front.x + ax.x * along, y, front.z + ax.y * along));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.35, 5, false);
}
const HARBOUR = [
  [151.21059, -33.856245],
  [151.21045, -33.857421],
  [151.213501, -33.85847],
  [151.213685, -33.858307],
  [151.213836, -33.858126],
  [151.213966, -33.857882],
  [151.214106, -33.857403],
  [151.214204, -33.857367],
  [151.214312, -33.85724],
  [151.21455, -33.856227],
  [151.21521, -33.856155],
  [151.215935, -33.856499],
  [151.215956, -33.856589],
  [151.220089, -33.862594],
  [151.220673, -33.8614],
  [151.221431, -33.858687],
  [151.222296, -33.856245],
  [151.222296, -33.851633],
  [151.209747, -33.851633],
  [151.209985, -33.853939],
  [151.210396, -33.854708],
  [151.210634, -33.855431]
];
function buildHarbour(outline) {
  if (outline.length < 3) return null;
  const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, -p.z)));
  const g = new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: "#2b7c9a", polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  m.position.y = 0.05;
  return m;
}
export {
  HARBOUR,
  OPERA_PODIUM_HEIGHT,
  buildHarbour,
  buildOperaHouse
};
