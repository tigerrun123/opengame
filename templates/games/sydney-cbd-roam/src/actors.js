// Generated from src/actors.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import * as THREE from "../vendor/three.module.min.js";
import { stepCar, stepWalker } from "./sim/physics.js";
function createCar() {
  const g = new THREE.Group();
  g.name = "car";
  const bodyMat = new THREE.MeshLambertMaterial({ color: "#c4552a" });
  const dark = new THREE.MeshLambertMaterial({ color: "#1c1c1e" });
  const cabin = new THREE.MeshLambertMaterial({ color: "#7f9aa8" });
  const trim = new THREE.MeshLambertMaterial({ color: "#d7c9b0" });
  const lightF = new THREE.MeshLambertMaterial({ color: "#f3e6c0", emissive: "#f3e6c0", emissiveIntensity: 0.6 });
  const lightR = new THREE.MeshLambertMaterial({ color: "#c03030", emissive: "#c03030", emissiveIntensity: 0.45 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.48, 4.35), bodyMat);
  chassis.position.y = 0.42;
  g.add(chassis);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.15), bodyMat);
  hood.position.set(0, 0.68, -1.35);
  g.add(hood);
  const cabinMesh = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 1.85), cabin);
  cabinMesh.position.set(0, 0.92, 0.15);
  g.add(cabinMesh);
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 0.22), dark);
  bumperF.position.set(0, 0.32, -2.2);
  g.add(bumperF);
  const bumperR = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 0.22), dark);
  bumperR.position.set(0, 0.32, 2.2);
  g.add(bumperR);
  const lf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.18), lightF);
  lf.position.set(-0.62, 0.42, -2.22);
  const rf = lf.clone();
  rf.position.x = 0.62;
  g.add(lf, rf);
  const lr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), lightR);
  lr.position.set(-0.62, 0.42, 2.22);
  const rr = lr.clone();
  rr.position.x = 0.62;
  g.add(lr, rr);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.28), trim);
  spoiler.position.set(0, 0.78, 2.05);
  g.add(spoiler);
  const wheelGeom = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 12);
  wheelGeom.rotateZ(Math.PI / 2);
  const positions = [
    [-0.95, 0.34, -1.35],
    [0.95, 0.34, -1.35],
    [-0.95, 0.34, 1.45],
    [0.95, 0.34, 1.45]
  ];
  const wheels = [];
  for (const [x, y, z] of positions) {
    const w = new THREE.Mesh(wheelGeom, dark);
    w.position.set(x, y, z);
    g.add(w);
    wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}
function createPedestrian() {
  const g = new THREE.Group();
  g.name = "walker";
  const skin = new THREE.MeshLambertMaterial({ color: "#e0c2a0" });
  const shirt = new THREE.MeshLambertMaterial({ color: "#2c4a5e" });
  const pants = new THREE.MeshLambertMaterial({ color: "#2a2c32" });
  const shoes = new THREE.MeshLambertMaterial({ color: "#1a1a1a" });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.7, 4, 8), shirt);
  body.position.y = 1.05;
  g.add(body);
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 4, 8), pants);
  legs.position.y = 0.5;
  g.add(legs);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin);
  head.position.y = 1.62;
  g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), shoes);
  hair.position.y = 1.68;
  g.add(hair);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.32), shoes);
  shoeL.position.set(-0.12, 0.06, 0.04);
  const shoeR = shoeL.clone();
  shoeR.position.x = 0.12;
  g.add(shoeL, shoeR);
  return g;
}
class CarController {
  constructor(mesh, x, z, heading) {
    __publicField(this, "speed", 0);
    __publicField(this, "heading");
    __publicField(this, "x");
    __publicField(this, "z");
    __publicField(this, "mesh");
    __publicField(this, "maxSpeed", 33);
    // ~119 km/h
    __publicField(this, "maxReverse", 9);
    __publicField(this, "accel", 17);
    __publicField(this, "brake", 26);
    __publicField(this, "friction", 5.5);
    __publicField(this, "radius", 1.35);
    this.mesh = mesh;
    this.x = x;
    this.z = z;
    this.heading = heading;
    this.sync();
  }
  update(dt, input, collision, bounds) {
    const dtClamped = Math.min(0.05, dt);
    const ext = bounds ?? { minX: -1e6, maxX: 1e6, minZ: -1e6, maxZ: 1e6 };
    const throttle = input.accel > 0 ? input.accel : 0;
    const brake = input.accel < 0 ? -input.accel : 0;
    stepCar(
      this,
      dtClamped,
      { throttle, brake, steer: input.steer, handbrake: Boolean(input.handbrake) },
      collision,
      ext
    );
    const wheels = this.mesh.userData.wheels;
    if (wheels) {
      const spin = this.speed * dtClamped / 0.34;
      for (const w of wheels) w.rotation.x += spin;
    }
    this.sync();
  }
  sync() {
    this.mesh.position.set(this.x, 0, this.z);
    this.mesh.rotation.y = this.heading;
  }
}
class WalkerController {
  constructor(mesh, x, z, yaw) {
    __publicField(this, "x");
    __publicField(this, "z");
    __publicField(this, "yaw");
    __publicField(this, "pitch", 0.18);
    __publicField(this, "mesh");
    __publicField(this, "walkSpeed", 4.6);
    __publicField(this, "runSpeed", 7.2);
    __publicField(this, "radius", 0.38);
    __publicField(this, "speed", 0);
    this.mesh = mesh;
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.sync();
  }
  update(dt, input, collision, bounds) {
    const dtClamped = Math.min(0.05, dt);
    const ext = bounds ?? { minX: -1e6, maxX: 1e6, minZ: -1e6, maxZ: 1e6 };
    stepWalker(
      this,
      dtClamped,
      { forward: input.accel, strafe: input.steer, turn: 0, run: input.sprint },
      collision,
      ext
    );
    this.sync();
  }
  sync() {
    this.mesh.position.set(this.x, 0, this.z);
    this.mesh.rotation.y = this.yaw;
  }
}
function clampPitch(p) {
  return Math.max(-1.15, Math.min(0.85, p));
}
export {
  CarController,
  WalkerController,
  clampPitch,
  createCar,
  createPedestrian
};
