// Generated from src/geo.ts (sydney-cbd-roam). Edit freely.
const BBOX = {
  south: -33.885,
  west: 151.198,
  north: -33.8535,
  // extended north/east to Bennelong Point (Sydney Opera House)
  east: 151.2195
};
const ORIGIN = { lat: -33.86755, lon: 151.20715 };
const M_PER_DEG_LAT = 110574;
function metersPerDegLon(lat) {
  return 111320 * Math.cos(lat * Math.PI / 180);
}
function project(lon, lat) {
  const x = (lon - ORIGIN.lon) * metersPerDegLon(ORIGIN.lat);
  const z = (ORIGIN.lat - lat) * M_PER_DEG_LAT;
  return { x, z };
}
function unproject(x, z) {
  const lon = x / metersPerDegLon(ORIGIN.lat) + ORIGIN.lon;
  const lat = ORIGIN.lat - z / M_PER_DEG_LAT;
  return { lon, lat };
}
async function loadCity(onProgress) {
  const base = new URL("./data/", document.baseURI);
  const res = await fetch(new URL("city.json", base));
  if (!res.ok) throw new Error(`Failed to load city manifest: ${res.status}`);
  const manifest = await res.json();
  let done = 0;
  const parts = await Promise.all(
    manifest.chunks.map(async (name) => {
      const r = await fetch(new URL(name, base));
      if (!r.ok) throw new Error(`Failed to load ${name}: ${r.status}`);
      const part = await r.json();
      onProgress?.(++done, manifest.chunks.length);
      return part.features;
    })
  );
  return { ...manifest, type: "FeatureCollection", features: parts.flat() };
}
function asPolygons(feature) {
  const g = feature.geometry;
  if (g.type === "Polygon") return [g.coordinates];
  if (g.type === "MultiPolygon") return g.coordinates;
  return [];
}
function asLine(feature) {
  if (feature.geometry.type === "LineString") {
    return feature.geometry.coordinates;
  }
  return null;
}
function signedArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j].x * ring[i].z - ring[i].x * ring[j].z;
  }
  return a / 2;
}
function hashHue(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}
export {
  BBOX,
  ORIGIN,
  asLine,
  asPolygons,
  hashHue,
  loadCity,
  metersPerDegLon,
  project,
  signedArea,
  unproject
};
