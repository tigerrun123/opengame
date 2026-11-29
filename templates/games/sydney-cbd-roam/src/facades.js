// Generated from src/facades.ts (sydney-cbd-roam). Edit freely.
import * as THREE from "../vendor/three.module.min.js";
import { hashHue } from "./geo.js";
const FLOOR_H = 3.2;
const SHOP_H = 4.2;
const WALL_TILE_M = {
  // Facade002: 16 panes × 10 floors
  glass: { u: 16 * 1.8, v: 10 * FLOOR_H },
  // Facade018A: ~6 window bays × 6 floors
  office: { u: 6 * 4.8, v: 6 * FLOOR_H },
  // Facade006: 14 panes × 8 floors
  modern: { u: 14 * 1.8, v: 8 * FLOOR_H },
  // Generated 3 bays × 2 floors
  sandstone: { u: 3 * 4.2, v: 2 * FLOOR_H },
  brick: { u: 3 * 3.8, v: 2 * FLOOR_H },
  concrete: { u: 8, v: 8 }
};
const SHOP_TILE_M = { u: 8, v: SHOP_H };
const ROOF_TILE_M = { tiles: 8, concrete: 10 };
const TEX_FILES = {
  glass: { color: "facade-glass.webp", emissive: "facade-glass-emissive.webp" },
  office: { color: "facade-office.webp", emissive: "facade-office-emissive.webp" },
  modern: { color: "facade-modern.webp", emissive: "facade-modern-emissive.webp" },
  sandstone: { color: "facade-sandstone.webp", emissive: "facade-sandstone-emissive.webp" },
  brick: { color: "facade-brick.webp", emissive: "facade-brick-emissive.webp" },
  concrete: { color: "facade-concrete.webp" },
  shop: { color: "facade-shop.webp" },
  "roof-tiles": { color: "roof-tiles.webp" },
  "roof-concrete": { color: "roof-concrete.webp" }
};
const FALLBACK_COLOR = {
  glass: "#4e6876",
  office: "#8a7b6c",
  modern: "#8aa0a6",
  sandstone: "#c9b392",
  brick: "#8a5340",
  concrete: "#9aa09a",
  shop: "#2a3238",
  "roof-tiles": "#7a4a32",
  "roof-concrete": "#3a3c40"
};
const HERITAGE_NAME = /town hall|queen victoria|qvb|cathedral|st\.?\s*(mary|andrew|james|philip|benedict)|church|chapel|synagogue|mosque|parliament|customs house|general post|\bgpo\b|department of lands|lands building|museum|library|conservatorium|government house|hyde park barracks|cadman|observatory|court house|courthouse|registry|hospital|marble bar|suez canal|hero of waterloo|fortune of war|cumberland|rock(?:s)? police|garrison/i;
const SANDSTONE_TYPES = new Set([
  "church",
  "chapel",
  "cathedral",
  "civic",
  "public",
  "temple",
  "mosque",
  "synagogue",
  "cathedral"
]);
const BRICK_TYPES = new Set([
  "terrace",
  "house",
  "residential",
  "semidetached",
  "detached",
  "bungalow",
  "cabin",
  "dormitory"
]);
const TOWER_TYPES = new Set(["office", "commercial", "hotel", "skyscraper"]);
const PLAIN_TYPES = new Set([
  "garage",
  "garages",
  "shed",
  "industrial",
  "warehouse",
  "service",
  "construction",
  "roof",
  "greenhouse",
  "parking",
  "carport",
  "container",
  "hangar",
  "ruins"
]);
const MODERN_TYPES = new Set([
  "apartments",
  "university",
  "college",
  "hospital",
  "school",
  "retail",
  "train_station",
  "transportation",
  "stadium"
]);
const SHOP_TYPES = new Set(["retail", "commercial", "office", "hotel", "supermarket", "shop", "yes"]);
const SHOP_AMENITY = /^(shop|restaurant|cafe|bar|pub|bank|pharmacy|fast_food|marketplace|fuel|theatre|cinema|post_office)$/;
function heightOf(feature) {
  const p = feature.properties;
  if (p.height && p.height > 0) return p.height;
  if (p.levels && p.levels > 0) return p.levels * FLOOR_H;
  return 12;
}
function materialHint(raw) {
  const m = (raw ?? "").toLowerCase();
  if (!m) return null;
  if (/glass|mirror/.test(m)) return "glass";
  if (/sandstone|sand/.test(m)) return "sandstone";
  if (/stone|limestone|masonry|block/.test(m)) return "sandstone";
  if (/brick/.test(m)) return "brick";
  if (/concrete|cement|plaster/.test(m)) return "modern";
  if (/metal/.test(m)) return "glass";
  return null;
}
function classifyFacade(feature) {
  const p = feature.properties;
  const typ = (p.building ?? "yes").toLowerCase();
  const name = p.name ?? "";
  const amenity = (p.amenity ?? "").toLowerCase();
  const h = heightOf(feature);
  const levels = p.levels ?? h / FLOOR_H;
  const u = hashHue(p.osm ?? name ?? "x");
  const isOpera = p.osm === "relation/9596872";
  let wall = isOpera ? "sandstone" : materialHint(p.material);
  const heritage = Boolean(p.heritage) || HERITAGE_NAME.test(name) || SANDSTONE_TYPES.has(typ) || /place_of_worship|townhall|courthouse|library|theatre|community_centre/.test(amenity) || p.architecture && /victorian|federation|gothic|heritage|art_deco/.test(p.architecture);
  if (!wall) {
    if (isOpera || heritage) wall = "sandstone";
    else if (PLAIN_TYPES.has(typ) || typ === "roof") wall = "concrete";
    else if (h >= 80 || levels >= 22) wall = u < 0.5 ? "glass" : u < 0.82 ? "modern" : "office";
    else if (TOWER_TYPES.has(typ) && h >= 48) wall = u < 0.4 ? "glass" : u < 0.75 ? "modern" : "office";
    else if (h >= 28 || levels >= 9 || TOWER_TYPES.has(typ) && h >= 20)
      wall = u < 0.28 ? "glass" : u < 0.62 ? "modern" : "office";
    else if (BRICK_TYPES.has(typ)) wall = "brick";
    else if (typ === "apartments" && h >= 16) wall = u < 0.5 ? "office" : "modern";
    else if (MODERN_TYPES.has(typ)) wall = typ === "retail" ? h >= 16 ? "modern" : "brick" : "modern";
    else if (h >= 16) wall = u < 0.35 ? "office" : u < 0.7 ? "modern" : "sandstone";
    else wall = u < 0.42 ? "brick" : u < 0.78 ? "sandstone" : "modern";
  }
  if ((h >= 80 || levels >= 22) && wall === "brick") wall = u < 0.5 ? "glass" : "modern";
  const tileRoof = wall === "sandstone" || wall === "brick" || typ === "church" || typ === "terrace" || typ === "house" || p.roofMaterial && /tile|tiles|roof_tiles|slate/.test(p.roofMaterial);
  const roof = tileRoof && h < 40 ? "tiles" : "concrete";
  const shop = !isOpera && wall !== "sandstone" && wall !== "concrete" && h >= SHOP_H + 3 && (SHOP_TYPES.has(typ) || SHOP_AMENITY.test(amenity) || typ === "apartments");
  const tint = new THREE.Color();
  if (wall === "glass") {
    if (u < 0.5) tint.setRGB(0.94, 1.05, 1.14);
    else tint.setRGB(1.1, 1.12, 1.16);
  } else if (wall === "modern") tint.setRGB(1.08, 1.1, 1.1);
  else if (wall === "office") tint.setRGB(1.1, 1.08, 1.04);
  else if (wall === "sandstone") tint.setRGB(1.14, 1.04, 0.88);
  else if (wall === "brick") tint.setRGB(1.08, 0.98, 0.94);
  else tint.setRGB(1.04, 1.04, 1.02);
  return { wall, roof, shop, tint };
}
function texUrl(file) {
  return new URL(`./textures/${file}`, document.baseURI).href;
}
async function loadTex(file, srgb, anisotropy) {
  const loader = new THREE.TextureLoader();
  try {
    const tex = await loader.loadAsync(texUrl(file));
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  } catch (err) {
    console.warn("facade texture missing:", file, err);
    return null;
  }
}
const EMISSIVE_DAY = 0;
const EMISSIVE_NIGHT = 1.05;
async function loadFacadeMaterials(anisotropy = 8) {
  const make = async (key, opts) => {
    const files = TEX_FILES[key];
    const map = await loadTex(files.color, true, anisotropy);
    const emissiveMap = opts.emissive && files.emissive ? await loadTex(files.emissive, true, anisotropy) : null;
    return new THREE.MeshStandardMaterial({
      color: map ? 16777215 : FALLBACK_COLOR[key],
      map: map ?? void 0,
      roughness: opts.roughness,
      metalness: opts.metalness,
      vertexColors: true,
      emissive: emissiveMap ? new THREE.Color(16773576) : 0,
      emissiveMap: emissiveMap ?? void 0,
      // Daytime default is unlit glass; ?night=1 turns lamps on via setFacadeNight.
      emissiveIntensity: 0,
      envMapIntensity: opts.env ?? 0.4
    });
  };
  const walls = {
    glass: await make("glass", { metalness: 0.58, roughness: 0.12, emissive: true, env: 1.45 }),
    office: await make("office", { metalness: 0.06, roughness: 0.48, emissive: true, env: 0.5 }),
    modern: await make("modern", { metalness: 0.22, roughness: 0.2, emissive: true, env: 1.05 }),
    sandstone: await make("sandstone", { metalness: 0, roughness: 0.7, emissive: true, env: 0.28 }),
    brick: await make("brick", { metalness: 0, roughness: 0.8, emissive: true, env: 0.22 }),
    concrete: await make("concrete", { metalness: 0, roughness: 0.72, env: 0.3 })
  };
  const roofs = {
    tiles: await make("roof-tiles", { metalness: 0, roughness: 0.84, env: 0.2 }),
    concrete: await make("roof-concrete", { metalness: 0.02, roughness: 0.78, env: 0.25 })
  };
  const shop = await make("shop", { metalness: 0.25, roughness: 0.28, env: 0.7 });
  const all = [...Object.values(walls), ...Object.values(roofs), shop];
  return { walls, roofs, shop, all };
}
function setFacadeNight(mats, night) {
  const e = night ? EMISSIVE_NIGHT : EMISSIVE_DAY;
  for (const m of mats.all) {
    if (m.emissiveMap) m.emissiveIntensity = e;
  }
}
function applyAnisotropy(mats, anisotropy) {
  for (const m of mats.all) {
    for (const tex of [m.map, m.emissiveMap]) {
      if (tex && tex.anisotropy !== anisotropy) {
        tex.anisotropy = anisotropy;
        tex.needsUpdate = true;
      }
    }
  }
}
function newAccum() {
  return { pos: [], nrm: [], uv: [], col: [], idx: [] };
}
function finishAccum(acc) {
  if (acc.idx.length === 0) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(acc.pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(acc.nrm, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(acc.uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(acc.col, 3));
  g.setIndex(acc.idx);
  return g;
}
function addWallQuad(acc, x1, z1, x2, z2, y0, y1, scaleU, scaleV, tint, vMode = "world") {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.12 || y1 - y0 < 0.05) return;
  const nx = -dz / len;
  const nz = dx / len;
  const u0 = 0;
  const u1 = len / scaleU;
  const v0 = vMode === "band" ? 0 : y0 / scaleV;
  const v1 = vMode === "band" ? 1 : y1 / scaleV;
  const tr = tint.r, tg = tint.g, tb = tint.b;
  const base = acc.pos.length / 3;
  acc.pos.push(x1, y0, z1, x2, y0, z2, x2, y1, z2, x1, y1, z1);
  acc.nrm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz);
  acc.uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
  acc.col.push(tr, tg, tb, tr, tg, tb, tr, tg, tb, tr, tg, tb);
  acc.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function setRoofUv(geom, scale, tint) {
  const pos = geom.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / scale;
    uv[i * 2 + 1] = pos.getZ(i) / scale;
    col[i * 3] = tint.r;
    col[i * 3 + 1] = tint.g;
    col[i * 3 + 2] = tint.b;
  }
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geom.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
}
export {
  FLOOR_H,
  ROOF_TILE_M,
  SHOP_H,
  SHOP_TILE_M,
  WALL_TILE_M,
  addWallQuad,
  applyAnisotropy,
  classifyFacade,
  finishAccum,
  loadFacadeMaterials,
  newAccum,
  setFacadeNight,
  setRoofUv
};
