// Generated from src/sim/tasks.ts (sydney-cbd-roam). Edit freely.
const TASKS = [
  {
    id: "drive_quay",
    title: "Drive Martin Place \u2192 Circular Quay",
    description: "Drive from George Street at Martin Place north to Circular Quay within the time limit.",
    mode: "drive",
    start: { lat: -33.86755, lon: 151.20715, headingDeg: 8, preferNames: ["George Street"] },
    goal: { lat: -33.86135, lon: 151.21085, name: "Circular Quay" },
    successRadius: 28,
    timeout: 150,
    failOnCollision: false
  },
  {
    id: "walk_fountain",
    title: "Walk to Archibald Fountain",
    description: "Leave the car and walk from Martin Place south to the Archibald Fountain in Hyde Park.",
    mode: "walk",
    start: { lat: -33.86755, lon: 151.20715, headingDeg: 120, preferNames: ["Martin Place", "George Street"] },
    goal: { lat: -33.87095, lon: 151.2118, name: "Archibald Fountain, Hyde Park" },
    successRadius: 20,
    timeout: 150,
    failOnCollision: false
  },
  {
    id: "drive_clean",
    title: "Drive Macquarie Street without collisions",
    description: "Drive north along Macquarie Street from Hyde Park toward Bridge Street without hitting a building.",
    mode: "drive",
    start: { lat: -33.8694, lon: 151.21205, headingDeg: 7, preferNames: ["Macquarie Street"] },
    goal: { lat: -33.8645, lon: 151.2127, name: "Macquarie Street near Bridge Street" },
    successRadius: 22,
    timeout: 90,
    failOnCollision: true
  }
];
function getTask(id) {
  const t = TASKS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown task '${id}'. Known: ${TASKS.map((x) => x.id).join(", ")}`);
  return t;
}
export {
  TASKS,
  getTask
};
