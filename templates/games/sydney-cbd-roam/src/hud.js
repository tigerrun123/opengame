// Generated from src/hud.ts (sydney-cbd-roam). Edit freely.
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { nearestStreet } from "./world.js";
import { t } from "./i18n.js";
class Hud {
  constructor(world) {
    __publicField(this, "speedEl", document.getElementById("speed"));
    __publicField(this, "modeEl", document.getElementById("mode-label"));
    __publicField(this, "streetEl", document.getElementById("street-name"));
    __publicField(this, "hintsEl", document.getElementById("hints"));
    __publicField(this, "minimap", document.getElementById("minimap"));
    __publicField(this, "ctx", this.minimap.getContext("2d"));
    __publicField(this, "world");
    __publicField(this, "target", null);
    __publicField(this, "store", null);
    this.world = world;
  }
  setTarget(p) {
    this.target = p;
  }
  /** Jewellery store marker: a pink diamond, always shown (pinned to the rim when off-map). */
  setStore(p) {
    this.store = p;
  }
  setMode(driving) {
    this.modeEl.textContent = driving ? t("driving") : t("onFoot");
    this.hintsEl.textContent = driving ? t("hintDrive") : t("hintWalk");
  }
  update(x, z, speedMs, heading, driving) {
    const kmh = Math.max(0, Math.round(Math.abs(speedMs) * 3.6));
    this.speedEl.textContent = String(kmh);
    const name = nearestStreet(this.world.roads, x, z);
    this.streetEl.textContent = name;
    this.drawMinimap(x, z, heading, driving);
  }
  drawMinimap(x, z, heading, driving) {
    const ctx = this.ctx;
    const w = this.minimap.width;
    const h = this.minimap.height;
    const radius = w / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(radius, radius, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#1a2a22";
    ctx.fillRect(0, 0, w, h);
    const scale = 1.15;
    ctx.translate(radius, radius);
    ctx.rotate(-heading);
    ctx.translate(-x * scale, -z * scale);
    const range = radius / scale + 24;
    const buildings = this.world.collision.nearby(x, z, range);
    ctx.fillStyle = "#8b7d68";
    for (const b of buildings) {
      ctx.beginPath();
      const v = b.verts;
      if (v.length < 3) continue;
      ctx.moveTo(v[0].x * scale, v[0].z * scale);
      for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x * scale, v[i].z * scale);
      ctx.closePath();
      ctx.fill();
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#d7c7a4";
    ctx.lineWidth = 2.4;
    const lim = range + 30;
    for (const road of this.world.roads) {
      if (!road.length) continue;
      ctx.beginPath();
      let started = false;
      for (const p of road) {
        if (Math.abs(p.x - x) > lim || Math.abs(p.z - z) > lim) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x * scale, p.z * scale);
          started = true;
        } else {
          ctx.lineTo(p.x * scale, p.z * scale);
        }
      }
      ctx.stroke();
    }
    if (this.target) {
      let dx = this.target.x - x, dz = this.target.z - z;
      const maxD = (radius - 12) / scale, d = Math.hypot(dx, dz);
      if (d > maxD) {
        dx *= maxD / d;
        dz *= maxD / d;
      }
      ctx.fillStyle = "#ffc04a";
      ctx.strokeStyle = "#2a1d05";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc((x + dx) * scale, (z + dz) * scale, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (this.store) {
      let dx = this.store.x - x, dz = this.store.z - z;
      const maxD = (radius - 12) / scale, d = Math.hypot(dx, dz);
      if (d > maxD) {
        dx *= maxD / d;
        dz *= maxD / d;
      }
      const sx = (x + dx) * scale, sz = (z + dz) * scale;
      ctx.save();
      ctx.translate(sx, sz);
      ctx.rotate(heading);
      ctx.fillStyle = "#ff6fb1";
      ctx.strokeStyle = "#3a0b22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(7, -2);
      ctx.lineTo(0, 9);
      ctx.lineTo(-7, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(radius, radius, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(radius, radius);
    ctx.fillStyle = driving ? "#e25a2a" : "#f0d28a";
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(7, 9);
    ctx.lineTo(0, 5);
    ctx.lineTo(-7, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(243,239,230,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(radius, radius, radius - 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}
export {
  Hud
};
