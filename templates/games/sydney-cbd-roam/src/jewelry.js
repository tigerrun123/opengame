// Generated from src/jewelry.ts (sydney-cbd-roam). Edit freely.
import * as THREE from "../vendor/three.module.min.js";
import { project } from "./geo.js";
import { LANG } from "./i18n.js";
const STORE = {
  id: "jewelry-studio",
  zh: "\u73E0\u5B9D\u5DE5\u4F5C\u5BA4",
  en: "Jewelry Studio",
  lat: -33.859709,
  lon: 151.212797,
  depth: 14,
  // x: front (west, promenade side) → back (east, building side)
  width: 16,
  // z: north → south
  height: 4.8,
  door: 2.8
};
const WALL_T = 0.25;
function buildJewelryStore(renderer, collision) {
  const c = project(STORE.lon, STORE.lat);
  const D = STORE.depth, W = STORE.width, H = STORE.height;
  const minX = c.x - D / 2, maxX = c.x + D / 2, minZ = c.z - W / 2, maxZ = c.z + W / 2;
  const group = new THREE.Group();
  group.name = "jewelry-studio";
  const env = makeJewelEnv(renderer);
  const frameMat = new THREE.MeshStandardMaterial({ color: "#1d2125", roughness: 0.45, metalness: 0.6 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#e9e1d3", roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#c9a14a", roughness: 0.3, metalness: 1, envMap: env, envMapIntensity: 1.2 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#cfe3ee",
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.16,
    envMap: env,
    envMapIntensity: 0.8,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const wallInMat = new THREE.MeshStandardMaterial({ color: "#f3ebdf", roughness: 0.85 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#faf6ef", roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ map: marbleTexture(), roughness: 0.22, metalness: 0, envMap: env, envMapIntensity: 0.35 });
  const lacquerMat = new THREE.MeshStandardMaterial({ color: "#f7f4ee", roughness: 0.35 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: "#1b2340", roughness: 0.95 });
  const awningMat = new THREE.MeshStandardMaterial({ color: "#14302a", roughness: 0.9, side: THREE.DoubleSide });
  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const solid = (x0, x1, z0, z1) => collision.add({
    minX: Math.min(x0, x1),
    maxX: Math.max(x0, x1),
    minZ: Math.min(z0, z1),
    maxZ: Math.max(z0, z1),
    verts: [{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }],
    name: STORE.en,
    height: H
  });
  box(D, 0.12, W, floorMat, c.x, 0.06, c.z);
  box(D, 0.1, W, ceilMat, c.x, H - 0.75, c.z);
  box(D + 0.4, 0.5, W + 0.4, frameMat, c.x, H + 0.2, c.z);
  box(WALL_T, H, W, stoneMat, maxX - WALL_T / 2, H / 2, c.z);
  box(0.02, H - 0.8, W - 0.6, wallInMat, maxX - WALL_T - 0.01, (H - 0.8) / 2, c.z);
  box(D, H, WALL_T, stoneMat, c.x, H / 2, maxZ - WALL_T / 2);
  box(D - 0.6, H - 0.8, 0.02, wallInMat, c.x, (H - 0.8) / 2, maxZ - WALL_T - 0.01);
  solid(maxX - WALL_T, maxX, minZ, maxZ);
  solid(minX, maxX, maxZ - WALL_T, maxZ);
  box(D, 0.55, WALL_T, stoneMat, c.x, 0.275, minZ + WALL_T / 2);
  box(D, H - 3.4, WALL_T, stoneMat, c.x, 3.4 + (H - 3.4) / 2, minZ + WALL_T / 2);
  box(D - 0.2, 2.85, 0.03, glassMat, c.x, 0.55 + 1.425, minZ + WALL_T / 2);
  for (let i = 0; i <= 4; i++) box(0.14, 2.85, 0.3, frameMat, minX + 0.1 + i * ((D - 0.2) / 4), 1.975, minZ + WALL_T / 2);
  solid(minX, maxX, minZ, minZ + WALL_T);
  const doorZ0 = c.z - STORE.door / 2, doorZ1 = c.z + STORE.door / 2;
  const fx = minX + WALL_T / 2;
  const segs = [[minZ, doorZ0], [doorZ1, maxZ]];
  for (const [z0, z1] of segs) {
    const len = z1 - z0, mid = (z0 + z1) / 2;
    box(WALL_T, 0.4, len, stoneMat, fx, 0.2, mid);
    box(0.03, 3, len - 0.2, glassMat, fx, 0.4 + 1.5, mid);
    for (const z of [z0 + 0.08, mid, z1 - 0.08]) box(0.3, 3.4, 0.14, frameMat, fx, 1.7, z);
    solid(minX, minX + WALL_T, z0, z1);
  }
  box(WALL_T, H - 3.4, W, frameMat, fx, 3.4 + (H - 3.4) / 2, c.z);
  box(0.32, 0.08, W, trimMat, minX - 0.02, 3.42, c.z);
  box(0.04, 2.9, 1.3, glassMat, minX + 0.45, 1.5, doorZ0 - 0.55);
  box(0.04, 2.9, 1.3, glassMat, minX + 0.45, 1.5, doorZ1 + 0.55);
  for (const z of [minZ, maxZ]) box(0.7, H + 0.3, 0.7, stoneMat, minX, (H + 0.3) / 2, z);
  const signTex = signTexture();
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.2), signMat);
  sign.position.set(minX - 0.17, 4.15, c.z);
  sign.rotation.y = -Math.PI / 2;
  group.add(sign);
  const signN = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.05), signMat);
  signN.position.set(c.x, 4.1, minZ - 0.02);
  signN.rotation.y = Math.PI;
  group.add(signN);
  const bladeMat = new THREE.MeshBasicMaterial({ map: bladeTexture(), toneMapped: false, side: THREE.DoubleSide });
  const blade = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), bladeMat);
  blade.position.set(minX - 0.9, 3, minZ + 1);
  group.add(blade);
  box(1.2, 0.05, 0.05, trimMat, minX - 0.6, 3.6, minZ + 1);
  for (const [z0, z1] of segs) {
    const len = z1 - z0 - 0.6, mid = (z0 + z1) / 2;
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(1.6, len), awningMat);
    aw.rotation.x = -Math.PI / 2;
    aw.position.set(minX - 0.75, 3.15, mid);
    aw.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), 0.32);
    group.add(aw);
    const valance = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.28), awningMat);
    valance.rotation.y = -Math.PI / 2;
    valance.position.set(minX - 1.5, 2.78, mid);
    group.add(valance);
  }
  box(1.6, 0.03, STORE.door + 0.4, new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 1 }), minX - 0.9, 0.075, c.z);
  const potMat = new THREE.MeshStandardMaterial({ color: "#2c2c2e", roughness: 0.6 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#2f6b3a", roughness: 0.9 });
  for (const z of [doorZ0 - 0.6, doorZ1 + 0.6]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.7, 14), potMat);
    pot.position.set(minX - 0.55, 0.35, z);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), leafMat);
    bush.position.set(minX - 0.55, 1, z);
    group.add(pot, bush);
    solid(minX - 0.9, minX - 0.2, z - 0.35, z + 0.35);
  }
  const downlightMat = new THREE.MeshBasicMaterial({ color: "#fff3dc", toneMapped: false });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), downlightMat);
    d.rotation.x = Math.PI / 2;
    d.position.set(minX + 1.8 + i * ((D - 3.6) / 3), H - 0.81, minZ + 2 + j * ((W - 4) / 3));
    group.add(d);
  }
  for (const [lx, lz] of [[c.x - 3, c.z - 3.5], [c.x - 3, c.z + 3.5], [c.x + 3.5, c.z]]) {
    const l = new THREE.PointLight(16766886, 22, 13, 1.6);
    l.position.set(lx, H - 1.1, lz);
    group.add(l);
  }
  const logoPanel = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }));
  logoPanel.position.set(maxX - WALL_T - 0.03, 2.75, c.z);
  logoPanel.rotation.y = -Math.PI / 2;
  group.add(logoPanel);
  box(0.06, 3, 6.2, trimMat, maxX - WALL_T - 0.04, 2.3, c.z).scale.set(1, 1, 1);
  box(0.04, 2.9, 6, new THREE.MeshStandardMaterial({ color: "#20283a", roughness: 0.8 }), maxX - WALL_T - 0.06, 2.3, c.z);
  logoPanel.position.x = maxX - WALL_T - 0.1;
  box(1, 1, 5, lacquerMat, maxX - 2.4, 0.5, c.z);
  box(1.1, 0.05, 5.1, trimMat, maxX - 2.4, 1.02, c.z);
  solid(maxX - 2.95, maxX - 1.85, c.z - 2.55, c.z + 2.55);
  for (const z of [c.z - 1.2, c.z + 1.2]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.65, 16), velvetMat);
    s.position.set(maxX - 3.4, 0.33, z);
    group.add(s);
  }
  const mats = jewelMaterials(env);
  const caseDefs = [
    { id: "solitaire", zh: "\u7ECF\u5178\u5355\u94BB\u6212\u6307", en: "Classic Solitaire Ring", matZh: "18K \u9EC4\u91D1 \xB7 1.0 \u514B\u62C9\u5706\u5F62\u660E\u4EAE\u5F0F\u5207\u5DE5\u94BB\u77F3", matEn: "18K yellow gold \xB7 1.0 ct round brilliant diamond", price: "A$ 8,900" },
    { id: "halo", zh: "\u5149\u73AF\u94C2\u91D1\u94BB\u6212", en: "Halo Platinum Ring", matZh: "\u94C2\u91D1 950 \xB7 \u4E3B\u94BB 0.8 \u514B\u62C9 + 12 \u9897\u914D\u94BB", matEn: "Platinum 950 \xB7 0.8 ct centre + 12 halo diamonds", price: "A$ 12,500" },
    { id: "pendant", zh: "\u84DD\u5B9D\u77F3\u540A\u5760\u9879\u94FE", en: "Sapphire Pendant Necklace", matZh: "18K \u73AB\u7470\u91D1\u94FE \xB7 \u6C34\u6EF4\u5F62\u84DD\u5B9D\u77F3", matEn: "18K rose gold chain \xB7 pear-cut sapphire", price: "A$ 5,600" },
    { id: "earrings", zh: "\u94BB\u77F3\u8033\u5760", en: "Diamond Drop Earrings", matZh: "18K \u767D\u91D1 \xB7 \u4E00\u5BF9 0.5 \u514B\u62C9\u94BB\u77F3", matEn: "18K white gold \xB7 pair of 0.5 ct diamonds", price: "A$ 6,200" },
    { id: "ruby", zh: "\u7EA2\u5B9D\u77F3\u9E21\u5C3E\u9152\u6212\u6307", en: "Ruby Cocktail Ring", matZh: "18K \u9EC4\u91D1 \xB7 \u692D\u5706\u5F62\u7EA2\u5B9D\u77F3", matEn: "18K yellow gold \xB7 oval ruby", price: "A$ 7,400" }
  ];
  const spots = [
    [minX + 1.5, c.z - 4.6],
    [minX + 1.5, c.z + 4.6],
    [c.x + 0.6, c.z - 2.4],
    [c.x + 0.6, c.z + 2.4],
    [c.x - 1.2, minZ + 1.6]
  ];
  const builders = [
    () => makeRing(mats.gold, mats.diamond, 0.12, false),
    () => makeRing(mats.platinum, mats.diamond, 0.12, true),
    () => makeNecklace(mats.rose, mats.sapphire, velvetMat),
    () => makeEarrings(mats.white, mats.diamond),
    () => makeRing(mats.gold, mats.ruby, 0.12, false, true)
  ];
  const items = [];
  const jewelGroup = new THREE.Group();
  group.add(jewelGroup);
  caseDefs.forEach((def, i) => {
    const [x, z] = spots[i];
    const cw = 1.1, ch = 1;
    box(cw, ch, cw, lacquerMat, x, ch / 2, z);
    box(cw + 0.04, 0.04, cw + 0.04, trimMat, x, ch + 0.02, z);
    box(cw - 0.12, 0.05, cw - 0.12, velvetMat, x, ch + 0.065, z);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.04, 0.62, cw - 0.04), glassMat);
    glass.position.set(x, ch + 0.35, z);
    group.add(glass);
    const led = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2b0").multiplyScalar(0.8), toneMapped: false });
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.1, 0.025, 0.04), led);
    ledBar.position.set(x, ch + 0.64, z - cw / 2 + 0.06);
    group.add(ledBar);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, H - 0.8 - ch, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: "#ffe9c4", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
    );
    cone.position.set(x, ch + (H - 0.8 - ch) / 2, z);
    group.add(cone);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 20), mats.pedestal);
    pedestal.position.set(x, ch + 0.13, z);
    group.add(pedestal);
    const item = builders[i]();
    item.position.set(x, ch + 0.17, z);
    jewelGroup.add(item);
    solid(x - cw / 2 - 0.05, x + cw / 2 + 0.05, z - cw / 2 - 0.05, z + cw / 2 + 0.05);
    items.push({ ...def, x, z, item, led, spin: 0.5 + i * 0.07 });
  });
  const entrance = { x: minX - 3.2, z: c.z, yaw: Math.PI / 2 };
  let t = 0;
  let near = null;
  return {
    group,
    center: c,
    entrance,
    bounds: { minX, maxX, minZ, maxZ },
    items,
    isInside(x, z, margin = 0) {
      return x > minX + margin && x < maxX - margin && z > minZ + margin && z < maxZ - margin;
    },
    update(dt, px, pz, camPos) {
      t += dt;
      const camD = Math.hypot(camPos.x - c.x, camPos.z - c.z);
      jewelGroup.visible = camD < 45;
      near = null;
      let best = 2.6;
      const inside = Math.hypot(px - c.x, pz - c.z) < 14;
      for (const it of items) {
        const d = Math.hypot(px - it.x, pz - it.z);
        if (inside && d < best) {
          best = d;
          near = it;
        }
      }
      for (const it of items) {
        const hot = it === near;
        it.item.rotation.y += dt * it.spin * (hot ? 2.6 : 1);
        const s = THREE.MathUtils.lerp(it.item.scale.x, hot ? 1.25 : 1, 1 - Math.exp(-6 * dt));
        it.item.scale.setScalar(s);
        it.item.position.y = 1.17 + (hot ? 0.04 + Math.sin(t * 2.2) * 0.015 : 0);
        it.led.color.set(hot ? "#fff1d6" : "#ffe2b0").multiplyScalar(hot ? 1.6 : 0.8);
      }
      return near;
    }
  };
}
function itemLabel(it) {
  return LANG === "zh" ? { name: it.zh, mat: it.matZh, price: it.price } : { name: it.en, mat: it.matEn, price: it.price };
}
function jewelMaterials(env) {
  const metal = (color, rough = 0.16) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, envMap: env, envMapIntensity: 1.7, clearcoat: 0.4, clearcoatRoughness: 0.1 });
  const gem = (color, ior, disp, attColor) => new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 0.06,
    ior,
    dispersion: disp,
    attenuationColor: new THREE.Color(attColor),
    attenuationDistance: 0.12,
    envMap: env,
    envMapIntensity: 2.6,
    specularIntensity: 1,
    flatShading: true
  });
  return {
    gold: metal("#f2c063"),
    rose: metal("#e8a990"),
    white: metal("#e4e6ea", 0.12),
    platinum: metal("#d5d9de", 0.1),
    diamond: gem("#ffffff", 2.42, 4, "#ffffff"),
    sapphire: gem("#3b62ff", 1.77, 1, "#1636c8"),
    ruby: gem("#ff3b5c", 1.77, 1, "#c8102e"),
    pedestal: new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.3 })
  };
}
function brilliantGeometry(r) {
  const pts = [
    new THREE.Vector2(0, -0.86 * r),
    // culet
    new THREE.Vector2(r, -0.06 * r),
    // girdle bottom
    new THREE.Vector2(r, 0.02 * r),
    // girdle top
    new THREE.Vector2(0.78 * r, 0.22 * r),
    // crown break
    new THREE.Vector2(0.56 * r, 0.34 * r),
    // table edge
    new THREE.Vector2(0, 0.34 * r)
    // table centre
  ];
  const g = new THREE.LatheGeometry(pts, 16).toNonIndexed();
  g.computeVertexNormals();
  return g;
}
function pearGeometry(r) {
  const g = brilliantGeometry(r);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const k = z < 0 ? 1 + -z / r * 0.7 : 1;
    pos.setZ(i, z * k);
    pos.setX(i, x * (1 - Math.max(0, -z / r) * 0.25));
  }
  g.computeVertexNormals();
  return g;
}
function makeRing(metal, gemMat, R, halo, oval = false) {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.11, 16, 64), metal);
  band.position.y = R * 1.12;
  g.add(band);
  const topY = band.position.y + R * 1.08;
  const gemR = R * (halo ? 0.4 : 0.5);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(gemR * 0.75, gemR * 0.35, gemR * 0.7, 16, 1, true), metal);
  basket.position.y = topY - gemR * 0.15;
  g.add(basket);
  for (let k = 0; k < 4; k++) {
    const a = k / 4 * Math.PI * 2 + Math.PI / 4;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.022, R * 0.03, gemR * 1.25, 6), metal);
    prong.position.set(Math.cos(a) * gemR * 0.92, topY + gemR * 0.15, Math.sin(a) * gemR * 0.92);
    prong.rotation.z = Math.cos(a) * 0.25;
    prong.rotation.x = -Math.sin(a) * 0.25;
    g.add(prong);
  }
  const gem = new THREE.Mesh(brilliantGeometry(gemR), gemMat);
  gem.position.y = topY + gemR * 0.55;
  if (oval) gem.scale.set(1.25, 1, 0.9);
  g.add(gem);
  if (halo) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(gemR * 1.25, R * 0.04, 8, 32), metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = topY + gemR * 0.35;
    g.add(ring);
    const small = brilliantGeometry(gemR * 0.22);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      const s = new THREE.Mesh(small, gemMat);
      s.position.set(Math.cos(a) * gemR * 1.25, topY + gemR * 0.45, Math.sin(a) * gemR * 1.25);
      g.add(s);
    }
  }
  return g;
}
function makeNecklace(metal, gemMat, velvet) {
  const g = new THREE.Group();
  const bustPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.12, 0.03),
    new THREE.Vector2(0.05, 0.06),
    new THREE.Vector2(0.05, 0.12),
    new THREE.Vector2(0.17, 0.2),
    new THREE.Vector2(0.2, 0.3),
    new THREE.Vector2(0.16, 0.4),
    new THREE.Vector2(0.06, 0.44),
    new THREE.Vector2(0.045, 0.52),
    new THREE.Vector2(0, 0.53)
  ];
  const bust = new THREE.Mesh(new THREE.LatheGeometry(bustPts, 24), velvet);
  bust.scale.set(1, 1, 0.55);
  g.add(bust);
  const pts = [];
  for (let i = 0; i <= 48; i++) {
    const a = i / 48 * Math.PI * 2;
    const front = Math.max(0, Math.sin(a));
    pts.push(new THREE.Vector3(Math.cos(a) * 0.105, 0.43 - front * front * 0.13, Math.sin(a) * 0.075 + front * 0.03));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 35e-4, 6, true), metal));
  const bail = new THREE.Mesh(new THREE.TorusGeometry(8e-3, 25e-4, 6, 16), metal);
  bail.position.set(0, 0.297, 0.109);
  g.add(bail);
  const pendant = new THREE.Mesh(pearGeometry(0.026), gemMat);
  pendant.rotation.x = Math.PI / 2;
  pendant.position.set(0, 0.265, 0.112);
  g.add(pendant);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.03, 2e-3, 6, 32), metal);
  halo.position.copy(pendant.position);
  halo.position.z -= 4e-3;
  halo.scale.set(1, 1.35, 1);
  halo.position.y -= 8e-3;
  g.add(halo);
  g.scale.setScalar(1.2);
  return g;
}
function makeEarrings(metal, gemMat) {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(6e-3, 6e-3, 0.28, 8), metal);
  stand.position.y = 0.14;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(5e-3, 5e-3, 0.22, 8), metal);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 0.28;
  g.add(stand, bar);
  for (const s of [-1, 1]) {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.012, 22e-4, 6, 20, Math.PI * 1.4), metal);
    hook.position.set(s * 0.08, 0.27, 0);
    g.add(hook);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(2e-3, 2e-3, 0.04, 6), metal);
    link.position.set(s * 0.08, 0.24, 0);
    g.add(link);
    const top = new THREE.Mesh(brilliantGeometry(0.011), gemMat);
    top.position.set(s * 0.08, 0.215, 0);
    top.rotation.x = Math.PI / 2;
    const drop = new THREE.Mesh(pearGeometry(0.02), gemMat);
    drop.rotation.x = Math.PI / 2;
    drop.position.set(s * 0.08, 0.175, 0);
    g.add(top, drop);
  }
  g.scale.setScalar(1.4);
  return g;
}
function makeJewelEnv(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color("#2a2622");
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: "#3b342c", side: THREE.BackSide }));
  s.add(room);
  const panel = (w, h, color, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    s.add(m);
  };
  panel(6, 1.2, "#ffffff", 0, 2.9, 0, 0, Math.PI / 2);
  panel(2.5, 4, "#fff1dc", -4.9, 0.5, 0, Math.PI / 2);
  panel(2.5, 4, "#e9f2ff", 4.9, 0.5, 1, -Math.PI / 2);
  panel(3, 1, "#ffffff", 0, 1.5, -4.9);
  panel(1.2, 3, "#ffd9a0", 2, 0.5, 4.9);
  panel(10, 2, "#9a8a76", 0, -2.9, 0, 0, -Math.PI / 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(s, 0.02);
  pmrem.dispose();
  return rt.texture;
}
function marbleTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const g = cv.getContext("2d");
  g.fillStyle = "#efe9e0";
  g.fillRect(0, 0, 512, 512);
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(${150 + rnd() * 40},${140 + rnd() * 30},${130 + rnd() * 30},${0.12 + rnd() * 0.18})`;
    g.lineWidth = 0.6 + rnd() * 2.2;
    g.beginPath();
    let x = rnd() * 512, y = rnd() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 14; k++) {
      x += (rnd() - 0.3) * 60;
      y += (rnd() - 0.5) * 60;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.strokeStyle = "rgba(120,110,95,0.35)";
  g.lineWidth = 2;
  for (let k = 0; k <= 4; k++) {
    g.beginPath();
    g.moveTo(k * 128, 0);
    g.lineTo(k * 128, 512);
    g.stroke();
    g.beginPath();
    g.moveTo(0, k * 128);
    g.lineTo(512, k * 128);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(STORE.depth / 4.8, STORE.width / 4.8);
  tex.anisotropy = 4;
  return tex;
}
function diamondIcon(g, cx, cy, s, color) {
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, s * 0.07);
  g.beginPath();
  g.moveTo(cx - s * 0.5, cy - s * 0.15);
  g.lineTo(cx - s * 0.25, cy - s * 0.45);
  g.lineTo(cx + s * 0.25, cy - s * 0.45);
  g.lineTo(cx + s * 0.5, cy - s * 0.15);
  g.lineTo(cx, cy + s * 0.5);
  g.closePath();
  g.moveTo(cx - s * 0.5, cy - s * 0.15);
  g.lineTo(cx + s * 0.5, cy - s * 0.15);
  g.moveTo(cx - s * 0.12, cy - s * 0.45);
  g.lineTo(cx - s * 0.2, cy - s * 0.15);
  g.lineTo(cx, cy + s * 0.5);
  g.moveTo(cx + s * 0.12, cy - s * 0.45);
  g.lineTo(cx + s * 0.2, cy - s * 0.15);
  g.lineTo(cx, cy + s * 0.5);
  g.stroke();
}
const FONT = '"Noto Serif CJK SC","Songti SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",serif';
function signTexture() {
  const cv = document.createElement("canvas");
  cv.width = 2048;
  cv.height = 256;
  const g = cv.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#15181c");
  grad.addColorStop(1, "#0b0d10");
  g.fillStyle = grad;
  g.fillRect(0, 0, 2048, 256);
  g.strokeStyle = "#c9a14a";
  g.lineWidth = 6;
  g.strokeRect(10, 10, 2028, 236);
  const gold = g.createLinearGradient(0, 40, 0, 220);
  gold.addColorStop(0, "#fff0c2");
  gold.addColorStop(0.5, "#f0c46a");
  gold.addColorStop(1, "#c8963c");
  diamondIcon(g, 170, 128, 150, "#f6d58c");
  g.fillStyle = gold;
  g.textBaseline = "middle";
  g.font = `600 112px ${FONT}`;
  g.textAlign = "left";
  g.fillText("JEWELRY STUDIO", 290, 134);
  g.font = `600 116px ${FONT}`;
  g.textAlign = "right";
  g.fillText("\u73E0\u5B9D\u5DE5\u4F5C\u5BA4", 1990, 132);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function bladeTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const g = cv.getContext("2d");
  g.fillStyle = "#101317";
  g.beginPath();
  g.arc(128, 128, 124, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#c9a14a";
  g.lineWidth = 6;
  g.stroke();
  diamondIcon(g, 128, 98, 96, "#f6d58c");
  g.fillStyle = "#f0c46a";
  g.font = `600 40px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("\u73E0\u5B9D\u5DE5\u4F5C\u5BA4", 128, 182);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
export {
  STORE,
  brilliantGeometry,
  buildJewelryStore,
  itemLabel
};
