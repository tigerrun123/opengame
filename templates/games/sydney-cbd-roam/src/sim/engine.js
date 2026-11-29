// Generated from src/sim/engine.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { project, unproject } from "../geo.js";
import { snapToRoad } from "./city.js";
import { buildRoadGraph, planToLatLon } from "./graph.js";
import {
  CAR_SPEC,
  exitCarPosition,
  stepCar,
  stepWalker,
  WALKER_SPEC
} from "./physics.js";
import { nearbyBuildings, castRays } from "./rays.js";
import { getTask, TASKS } from "./tasks.js";
import {
  SIM_DT
} from "./types.js";
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}
function parseMove(action) {
  const m = action.move;
  if (m == null) return { forward: 0, strafe: 0 };
  if (typeof m === "number") return { forward: m, strafe: 0 };
  return { forward: m.forward ?? 0, strafe: m.strafe ?? 0 };
}
class Simulator {
  constructor(city) {
    __publicField(this, "city");
    __publicField(this, "driveGraph");
    __publicField(this, "walkGraph");
    __publicField(this, "task");
    __publicField(this, "seed", 0);
    __publicField(this, "mode", "drive");
    __publicField(this, "car", { x: 0, z: 0, heading: 0, speed: 0 });
    __publicField(this, "walker", { x: 0, z: 0, yaw: 0, pitch: 0.12, speed: 0 });
    __publicField(this, "goal", { x: 0, z: 0, lat: 0, lon: 0, name: "" });
    __publicField(this, "stepCount", 0);
    __publicField(this, "time", 0);
    __publicField(this, "collisionCount", 0);
    __publicField(this, "lastHit", false);
    __publicField(this, "prevDistance", 0);
    __publicField(this, "done", false);
    __publicField(this, "info", {
      success: false,
      reason: "running",
      time: 0,
      steps: 0,
      collisions: 0,
      goalDistance: 0,
      taskId: "",
      seed: 0
    });
    this.city = city;
    this.driveGraph = buildRoadGraph(city, "drive");
    this.walkGraph = buildRoadGraph(city, "walk");
  }
  reset(taskId, seed = 0) {
    const task = getTask(taskId);
    this.task = task;
    this.seed = seed >>> 0;
    const rng = mulberry32(this.seed || 1);
    const snapped = snapToRoad(this.city.roads, task.start.lon, task.start.lat, {
      preferNames: task.start.preferNames
    });
    const jitterAlong = (rng() - 0.5) * 6;
    const jitterSide = (rng() - 0.5) * 1.6;
    const headingJitter = (rng() - 0.5) * (12 * Math.PI) / 180;
    const heading = (task.start.headingDeg != null ? task.start.headingDeg * Math.PI / 180 : snapped.heading) + headingJitter;
    const x = snapped.x + Math.sin(heading) * jitterAlong + Math.cos(heading) * jitterSide;
    const z = snapped.z - Math.cos(heading) * jitterAlong + Math.sin(heading) * jitterSide;
    const cleared = this.city.collision.resolve(
      x,
      z,
      task.mode === "drive" ? CAR_SPEC.radius : WALKER_SPEC.radius
    );
    this.mode = task.mode;
    this.car = { x: cleared.x, z: cleared.z, heading, speed: 0 };
    const side = exitCarPosition(this.car);
    const wpos = this.city.collision.resolve(side.x, side.z, WALKER_SPEC.radius);
    this.walker = { x: wpos.x, z: wpos.z, yaw: heading, pitch: 0.12, speed: 0 };
    if (task.mode === "walk") {
      this.walker.x = cleared.x;
      this.walker.z = cleared.z;
      this.walker.yaw = heading;
    }
    const g = project(task.goal.lon, task.goal.lat);
    this.goal = { x: g.x, z: g.z, lat: task.goal.lat, lon: task.goal.lon, name: task.goal.name };
    this.stepCount = 0;
    this.time = 0;
    this.collisionCount = 0;
    this.lastHit = false;
    this.done = false;
    this.prevDistance = this.distanceToGoal();
    this.info = {
      success: false,
      reason: "running",
      time: 0,
      steps: 0,
      collisions: 0,
      goalDistance: this.prevDistance,
      taskId: task.id,
      seed: this.seed
    };
    return this.observe();
  }
  pose() {
    if (this.mode === "drive") {
      return { x: this.car.x, z: this.car.z, heading: this.car.heading, speed: this.car.speed };
    }
    return { x: this.walker.x, z: this.walker.z, heading: this.walker.yaw, speed: this.walker.speed };
  }
  distanceToGoal() {
    const p = this.pose();
    return Math.hypot(p.x - this.goal.x, p.z - this.goal.z);
  }
  plan() {
    const p = this.pose();
    const graph = this.mode === "drive" ? this.driveGraph : this.walkGraph;
    return planToLatLon(this.city, graph, p.x, p.z, this.goal.lat, this.goal.lon);
  }
  step(action = {}) {
    if (this.done) {
      return { observation: this.observe(), reward: 0, done: true, info: this.info };
    }
    if (action.toggleVehicle) {
      this.toggleVehicle();
    }
    let hit = false;
    if (this.mode === "drive") {
      const cmd = {
        throttle: action.throttle ?? 0,
        brake: action.brake ?? 0,
        steer: action.steer ?? 0,
        handbrake: Boolean(action.handbrake)
      };
      hit = stepCar(this.car, SIM_DT, cmd, this.city.collision, this.city.extent).hit;
    } else {
      const mv = parseMove(action);
      hit = stepWalker(
        this.walker,
        SIM_DT,
        {
          forward: mv.forward,
          strafe: mv.strafe,
          turn: action.turn ?? 0,
          run: Boolean(action.run)
        },
        this.city.collision,
        this.city.extent
      ).hit;
    }
    if (hit && !this.lastHit) this.collisionCount += 1;
    this.lastHit = hit;
    this.stepCount += 1;
    this.time = this.stepCount * SIM_DT;
    const dist = this.distanceToGoal();
    const progress = this.prevDistance - dist;
    this.prevDistance = dist;
    let reward = progress * 0.25 - 0.02;
    if (hit) reward -= this.task.failOnCollision ? 8 : 2.5;
    let reason = "running";
    let done = false;
    let success = false;
    if (dist <= this.task.successRadius) {
      if (this.task.failOnCollision && this.collisionCount > 0) {
        reason = "success";
        success = false;
        done = true;
        reward -= 10;
      } else {
        success = true;
        reason = "success";
        done = true;
        reward += 100;
      }
    } else if (this.task.failOnCollision && hit) {
      done = true;
      success = false;
      reason = "collision";
      reward -= 25;
    } else if (this.time >= this.task.timeout) {
      done = true;
      success = false;
      reason = "timeout";
      reward -= 8;
    }
    this.done = done;
    this.info = {
      success,
      reason,
      time: this.time,
      steps: this.stepCount,
      collisions: this.collisionCount,
      goalDistance: dist,
      taskId: this.task.id,
      seed: this.seed
    };
    return { observation: this.observe(), reward, done, info: this.info };
  }
  toggleVehicle() {
    if (this.mode === "drive") {
      const side = exitCarPosition(this.car);
      const cleared = this.city.collision.resolve(side.x, side.z, WALKER_SPEC.radius);
      this.walker.x = cleared.x;
      this.walker.z = cleared.z;
      this.walker.yaw = this.car.heading;
      this.walker.speed = 0;
      this.car.speed = 0;
      this.mode = "walk";
    } else {
      const d = Math.hypot(this.walker.x - this.car.x, this.walker.z - this.car.z);
      if (d < 5.5) {
        this.mode = "drive";
        this.walker.speed = 0;
      }
    }
  }
  observe() {
    const p = this.pose();
    const ll = unproject(p.x, p.z);
    const dx = this.goal.x - p.x;
    const dz = this.goal.z - p.z;
    const absBearing = Math.atan2(dx, -dz);
    const goalBearing = wrapAngle(absBearing - p.heading);
    return {
      mode: this.mode,
      x: p.x,
      z: p.z,
      lat: ll.lat,
      lon: ll.lon,
      heading: p.heading,
      headingDeg: p.heading * 180 / Math.PI,
      speed: p.speed,
      speedKmh: Math.abs(p.speed) * 3.6,
      street: this.city.streets.nearest(p.x, p.z),
      goal: { ...this.goal },
      goalDistance: Math.hypot(dx, dz),
      goalBearing,
      goalBearingDeg: goalBearing * 180 / Math.PI,
      collision: this.lastHit,
      collisionCount: this.collisionCount,
      time: this.time,
      step: this.stepCount,
      timeout: this.task.timeout,
      rays: castRays(this.city.collision, p.x, p.z, p.heading),
      nearbyBuildings: nearbyBuildings(this.city.collision, p.x, p.z),
      inVehicle: this.mode === "drive",
      taskId: this.task.id
    };
  }
}
export {
  SIM_DT,
  Simulator,
  TASKS,
  getTask
};
