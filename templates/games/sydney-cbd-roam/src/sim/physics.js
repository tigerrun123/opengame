// Generated from src/sim/physics.ts (sydney-cbd-roam). Edit freely.
const CAR_SPEC = {
  maxSpeed: 33,
  maxReverse: 9,
  accel: 17,
  brake: 26,
  friction: 5.5,
  radius: 1.35
};
const WALKER_SPEC = {
  walkSpeed: 4.6,
  runSpeed: 7.2,
  radius: 0.38
};
const PAD = 80;
function clampToBounds(x, z, b) {
  return {
    x: Math.min(b.maxX + PAD, Math.max(b.minX - PAD, x)),
    z: Math.min(b.maxZ + PAD, Math.max(b.minZ - PAD, z))
  };
}
function stepCar(state, dt, input, collision, bounds) {
  const dtClamped = Math.min(0.05, Math.max(0, dt));
  const throttle = clamp01(input.throttle);
  const brake = clamp01(input.brake);
  const steer = clamp(input.steer, -1, 1);
  if (input.handbrake) {
    state.speed *= Math.max(0, 1 - 3 * dtClamped);
  } else if (throttle > 0 && brake <= 0) {
    state.speed += CAR_SPEC.accel * throttle * dtClamped;
  } else if (brake > 0) {
    if (state.speed > 0.4) state.speed -= CAR_SPEC.brake * brake * dtClamped;
    else state.speed += CAR_SPEC.accel * 0.55 * -brake * dtClamped;
  } else {
    const drag = CAR_SPEC.friction + Math.abs(state.speed) * 0.12;
    if (state.speed > 0) state.speed = Math.max(0, state.speed - drag * dtClamped);
    else state.speed = Math.min(0, state.speed + drag * dtClamped);
  }
  state.speed = Math.max(-CAR_SPEC.maxReverse, Math.min(CAR_SPEC.maxSpeed, state.speed));
  const steerScale = 1 / (1 + Math.abs(state.speed) * 0.1);
  const turn = steer * 2.15 * steerScale;
  if (Math.abs(state.speed) > 0.25) {
    state.heading += turn * Math.sign(state.speed) * dtClamped;
  } else if (Math.abs(steer) > 0.2 && (throttle > 0 || brake > 0)) {
    const sign = Math.sign(state.speed || (throttle > 0 ? 1 : -1));
    state.heading += turn * sign * dtClamped * 0.6;
  }
  const dx = Math.sin(state.heading) * state.speed * dtClamped;
  const dz = -Math.cos(state.heading) * state.speed * dtClamped;
  const offsets = [0, 1.5, -1.5];
  let nx = state.x + dx;
  let nz = state.z + dz;
  let hit = false;
  let hnx = 0, hnz = 0;
  for (const off of offsets) {
    const sx = nx + Math.sin(state.heading) * off;
    const sz = nz - Math.cos(state.heading) * off;
    const r = collision.resolve(sx, sz, CAR_SPEC.radius * 0.72);
    if (r.hit) {
      hit = true;
      hnx += r.nx;
      hnz += r.nz;
      nx += r.x - sx;
      nz += r.z - sz;
    }
  }
  const clamped = clampToBounds(nx, nz, bounds);
  state.x = clamped.x;
  state.z = clamped.z;
  if (hit) {
    const nlen = Math.hypot(hnx, hnz) || 1;
    const nxn = hnx / nlen;
    const nzn = hnz / nlen;
    const dirX = Math.sin(state.heading);
    const dirZ = -Math.cos(state.heading);
    const vn = (dirX * nxn + dirZ * nzn) * state.speed;
    if (vn > 0) state.speed -= vn * 1.15;
    state.speed *= 0.72;
    if (Math.abs(state.speed) < 0.4) state.speed = 0;
  }
  return { hit };
}
function stepWalker(state, dt, input, collision, bounds) {
  const dtClamped = Math.min(0.05, Math.max(0, dt));
  state.yaw += clamp(input.turn, -1, 1) * 2.4 * dtClamped;
  const fwd = clamp(input.forward, -1, 1);
  const strafe = clamp(input.strafe, -1, 1);
  const mag = Math.hypot(fwd, strafe);
  let vx = 0, vz = 0;
  if (mag > 0.01) {
    const inv = 1 / mag;
    vx = Math.sin(state.yaw) * fwd * inv + Math.cos(state.yaw) * strafe * inv;
    vz = -Math.cos(state.yaw) * fwd * inv + Math.sin(state.yaw) * strafe * inv;
  }
  const max = input.run ? WALKER_SPEC.runSpeed : WALKER_SPEC.walkSpeed;
  state.speed = mag > 0.01 ? max * Math.min(1, mag) : 0;
  const nx = state.x + vx * state.speed * dtClamped;
  const nz = state.z + vz * state.speed * dtClamped;
  const r = collision.resolve(nx, nz, WALKER_SPEC.radius);
  const clamped = clampToBounds(r.x, r.z, bounds);
  state.x = clamped.x;
  state.z = clamped.z;
  return { hit: r.hit };
}
function exitCarPosition(car) {
  return {
    x: car.x + Math.cos(car.heading) * 2.2,
    z: car.z + Math.sin(car.heading) * 2.2
  };
}
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
function clamp01(v) {
  if (!Number.isFinite(v)) return 0;
  return clamp(v, 0, 1);
}
export {
  CAR_SPEC,
  WALKER_SPEC,
  clampToBounds,
  exitCarPosition,
  stepCar,
  stepWalker
};
