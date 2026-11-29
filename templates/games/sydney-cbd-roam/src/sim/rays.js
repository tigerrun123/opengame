// Generated from src/sim/rays.ts (sydney-cbd-roam). Edit freely.
const RAY_ANGLES = [-75, -45, -20, 0, 20, 45, 75];
const RAY_MAX = 40;
function castRays(collision, x, z, heading, maxDist = RAY_MAX) {
  return RAY_ANGLES.map((angleDeg) => {
    const ang = heading + angleDeg * Math.PI / 180;
    const dx = Math.sin(ang);
    const dz = -Math.cos(ang);
    const dist = rayDistance(collision, x, z, dx, dz, maxDist);
    return { angleDeg, distance: dist };
  });
}
function rayDistance(collision, x, z, dx, dz, maxDist) {
  const buildings = collision.nearby(x, z, maxDist);
  let best = maxDist;
  for (const b of buildings) {
    const hit = rayAabbFirst(x, z, dx, dz, maxDist, b);
    if (hit < best) best = hit;
  }
  return best;
}
function rayAabbFirst(x, z, dx, dz, maxDist, b) {
  if (x + maxDist < b.minX || x - maxDist > b.maxX || z + maxDist < b.minZ || z - maxDist > b.maxZ) {
    return maxDist;
  }
  let best = maxDist;
  const v = b.verts;
  const n = v.length;
  for (let i = 0; i < n; i++) {
    const a = v[i];
    const c = v[(i + 1) % n];
    const t = raySeg(x, z, dx, dz, a.x, a.z, c.x, c.z);
    if (t !== null && t >= 0 && t < best) best = t;
  }
  return best;
}
function raySeg(ox, oz, dx, dz, ax, az, bx, bz) {
  const ex = bx - ax;
  const ez = bz - az;
  const denom = dx * ez - dz * ex;
  if (Math.abs(denom) < 1e-9) return null;
  const tx = ax - ox;
  const tz = az - oz;
  const t = (tx * ez - tz * ex) / denom;
  const u = (tx * dz - tz * dx) / denom;
  if (t >= 0 && u >= 0 && u <= 1) return t;
  return null;
}
function nearbyBuildings(collision, x, z, radius = 40, limit = 8) {
  const list = collision.nearby(x, z, radius);
  const out = [];
  for (const b of list) {
    const cx = (b.minX + b.maxX) * 0.5;
    const cz = (b.minZ + b.maxZ) * 0.5;
    const px = Math.max(b.minX, Math.min(x, b.maxX));
    const pz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const distance = Math.hypot(px - x, pz - z);
    if (distance > radius) continue;
    out.push({
      name: b.name ?? null,
      height: b.height ?? null,
      distance,
      dx: cx - x,
      dz: cz - z
    });
  }
  out.sort((a, b) => a.distance - b.distance);
  return out.slice(0, limit);
}
function lineOfSight(collision, ax, az, bx, bz, clearance = 1.2) {
  const dist = Math.hypot(bx - ax, bz - az);
  if (dist < 0.4) return true;
  const dx = (bx - ax) / dist;
  const dz = (bz - az) / dist;
  const start = 0.4;
  const hit = rayDistance(collision, ax + dx * start, az + dz * start, dx, dz, dist);
  return hit >= dist - start - clearance;
}
export {
  castRays,
  lineOfSight,
  nearbyBuildings,
  rayDistance
};
