// Generated from src/sim/graph.ts (sydney-cbd-roam). Edit freely.
import { project } from "../geo.js";
import { lineOfSight } from "./rays.js";
const SAMPLE = 10;
const MERGE = 6;
const FOOT = new Set(["footway", "path", "steps", "cycleway", "pedestrian", "track"]);
const SKIP = new Set(["corridor", "elevator", "proposed", "construction", "abandoned"]);
function buildRoadGraph(city, mode) {
  const raw = [];
  for (const road of city.roads) {
    const hw = road[0]?.highway ?? "unclassified";
    if (SKIP.has(hw)) continue;
    if (mode === "drive" && hw === "steps") continue;
    const sampled = sampleRoad(road, SAMPLE);
    if (sampled.length < 2) continue;
    raw.push(
      sampled.map((p) => ({
        x: p.x,
        z: p.z,
        hw,
        oneway: p.oneway
      }))
    );
  }
  const nodes = [];
  const cell = new Map();
  const cellSize = MERGE;
  function findOrAdd(x, z) {
    const cx = Math.floor(x / cellSize);
    const cz = Math.floor(z / cellSize);
    for (let iz = cz - 1; iz <= cz + 1; iz++) {
      for (let ix = cx - 1; ix <= cx + 1; ix++) {
        const list2 = cell.get(`${ix}:${iz}`);
        if (!list2) continue;
        for (const id2 of list2) {
          const n = nodes[id2];
          if (Math.hypot(n.x - x, n.z - z) <= MERGE) return id2;
        }
      }
    }
    const id = nodes.length;
    nodes.push({ id, x, z });
    const k = `${cx}:${cz}`;
    const list = cell.get(k);
    if (list) list.push(id);
    else cell.set(k, [id]);
    return id;
  }
  const adj = [];
  const ensure = (id) => {
    while (adj.length <= id) adj.push([]);
  };
  const link = (a, b, cost, twoWay) => {
    if (a === b) return;
    ensure(a);
    ensure(b);
    adj[a].push({ to: b, cost });
    if (twoWay) adj[b].push({ to: a, cost });
  };
  for (const chain of raw) {
    const ids = chain.map((p) => findOrAdd(p.x, p.z));
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i];
      const b = chain[i + 1];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      if (dist < 0.2) continue;
      const mult = edgeWeight(a.hw, mode);
      const cost = dist * mult;
      const oneway = a.oneway === "yes" || a.oneway === "true" || a.oneway === "1";
      const twoWay = mode === "walk" || !oneway;
      link(ids[i], ids[i + 1], cost, twoWay);
    }
  }
  while (adj.length < nodes.length) adj.push([]);
  for (let i = 0; i < adj.length; i++) {
    const a = nodes[i];
    adj[i] = adj[i].filter((e) => {
      const b = nodes[e.to];
      return lineOfSight(city.collision, a.x, a.z, b.x, b.z);
    });
  }
  return { nodes, adj };
}
function edgeWeight(hw, mode) {
  if (mode === "walk") {
    if (hw === "steps") return 1.15;
    if (hw === "motorway" || hw === "motorway_link") return 1.4;
    return 1;
  }
  if (FOOT.has(hw)) return 1.35;
  if (hw === "service") return 1.1;
  return 1;
}
function sampleRoad(road, spacing) {
  const out = [road[0]];
  let acc = 0;
  for (let i = 1; i < road.length; i++) {
    const a = road[i - 1];
    const b = road[i];
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    let len = Math.hypot(dx, dz);
    if (len < 1e-6) continue;
    const ux = dx / len;
    const uz = dz / len;
    let remain = len;
    while (acc + remain >= spacing) {
      const step = spacing - acc;
      const x = a.x + ux * (len - remain + step);
      const z = a.z + uz * (len - remain + step);
      out.push({ x, z, name: b.name, highway: b.highway, oneway: b.oneway });
      remain -= step;
      acc = 0;
    }
    acc += remain;
  }
  const last = road[road.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last.x - tail.x, last.z - tail.z) > 1) out.push(last);
  return out;
}
function nearestNode(graph, x, z) {
  let best = 0;
  let d = Infinity;
  for (const n of graph.nodes) {
    const dd = Math.hypot(n.x - x, n.z - z);
    if (dd < d) {
      d = dd;
      best = n.id;
    }
  }
  return best;
}
function shortestPath(graph, sx, sz, gx, gz) {
  if (!graph.nodes.length) return [{ x: gx, z: gz }];
  const start = nearestNode(graph, sx, sz);
  const goal = nearestNode(graph, gx, gz);
  if (start === goal) return [{ x: gx, z: gz }];
  const N = graph.nodes.length;
  const dist = new Float64Array(N).fill(Infinity);
  const prev = new Int32Array(N).fill(-1);
  dist[start] = 0;
  const heap = [{ id: start, d: 0 }];
  const visited = new Uint8Array(N);
  while (heap.length) {
    let mi = 0;
    for (let i = 1; i < heap.length; i++) if (heap[i].d < heap[mi].d) mi = i;
    const cur = heap[mi];
    const last = heap.pop();
    if (mi < heap.length) heap[mi] = last;
    if (visited[cur.id]) continue;
    visited[cur.id] = 1;
    if (cur.id === goal) break;
    const edges = graph.adj[cur.id] ?? [];
    for (const e of edges) {
      const nd = cur.d + e.cost;
      if (nd < dist[e.to]) {
        dist[e.to] = nd;
        prev[e.to] = cur.id;
        heap.push({ id: e.to, d: nd });
      }
    }
  }
  if (!Number.isFinite(dist[goal])) {
    return [{ x: gx, z: gz }];
  }
  const ids = [];
  for (let v = goal; v !== -1; v = prev[v]) ids.push(v);
  ids.reverse();
  const pts = ids.map((id) => ({ x: graph.nodes[id].x, z: graph.nodes[id].z }));
  pts.push({ x: gx, z: gz });
  return simplify(pts, 6);
}
function simplify(pts, minStep) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = out[out.length - 1];
    if (Math.hypot(pts[i].x - prev.x, pts[i].z - prev.z) >= minStep) out.push(pts[i]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function planToLatLon(city, graph, sx, sz, lat, lon) {
  const g = project(lon, lat);
  return shortestPath(graph, sx, sz, g.x, g.z);
}
export {
  buildRoadGraph,
  nearestNode,
  planToLatLon,
  shortestPath
};
