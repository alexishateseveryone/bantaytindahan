// Flood Control raid visuals (view side). Put this next to view.js.
//  - VOXEL WATER: the simulated height of every cell is snapped to whole pixel layers and drawn as a block column (a flat top + the side faces that
//    stick out above a lower neighbour), textured with a tiny animated PIXEL water texture (nearest filtering, world-space so it never seams).
//  - WATER: a real heightfield wave simulation (2D wave equation, reflecting walls, damping). The flash flood is a surge front that
//    rolls in from the street, squeezes through the door gaps and fans out across the shop. Walls with door gaps are solid in the sim,
//    so waves bounce off them and pour through the doorways.
//  - SPLASHES: pixel droplets with gravity + drag. When a droplet lands it pushes the water surface (ripple) and big ones break into
//    smaller droplets. Every footstep of a boosted robber, the surge front and the door jets all use this.
//  - CURRENT: white pixel streaks drifting along the flow direction so you can see the water pushing everyone towards the till.
import * as THREE from 'three';
import { COLS, ROWS, floodDepth, FLOOD_LAG, FLOOD_LEVEL } from './game.js';

const RES = 3;                 // simulation cells per tile
const STEP = 1 / 60;           // fixed simulation step
const K = 0.03;                // wave speed^2 (c = sqrt(K) * dx / STEP  ~ 3 tiles/s)
const DAMP = 0.992;            // energy loss per step
const HMAX = 0.16;             // clamp for wave height
const SIDE = 3.0;              // how much sidewalk the water covers outside the door wall
const MAXD = 900;              // droplet pool
const GRAV = 13, NFOAM = 160;
const FLOW = 2.7;              // speed of the drifting current streaks (tiles/s)
const PIX = 0.05;              // one water pixel = one voxel layer = this many tiles (the same grid the tornado / pixel effects snap to)
const TEXN = 32, TEXF = 4;     // water texture: 32x32 pixels, 4 animation frames
const TW = TEXN * PIX;         // world size of one texture tile
const VPC = 20, IPC = 30;      // vertices / indices per water column: 1 top + 4 side faces
const snap = v => Math.round(v / PIX) * PIX;

// a tiny tileable pixel-art water texture (greys: it is tinted by the vertex colours). Wavy bands in 4 shades + a few bright sparkle pixels, every frame shifted a little
function makeWaterTextures() {
  const out = [];
  for (let f = 0; f < TEXF; f++) {
    const cv = document.createElement('canvas'); cv.width = cv.height = TEXN;
    const cx = cv.getContext('2d'), im = cx.createImageData(TEXN, TEXN), ph = f / TEXF * 6.2832, LV = [0.70, 0.82, 0.92, 1.0];
    for (let y = 0; y < TEXN; y++) for (let x = 0; x < TEXN; x++) {
      const t = x * 6.2832 / TEXN, s = y * 6.2832 / TEXN;
      let v = Math.sin(2 * t + s + ph) * 0.5 + Math.sin(t - 3 * s - ph) * 0.35 + Math.sin(3 * t + 2 * s + 2 * ph) * 0.25;
      v = (v + 1.1) / 2.2;
      let b = LV[v < 0.3 ? 0 : v < 0.62 ? 1 : v < 0.86 ? 2 : 3];
      const hsh = Math.sin((x * 12.9898 + y * 78.233 + f * 37.719) * 1.7) * 43758.5453, r = hsh - Math.floor(hsh);
      if (r < 0.018) b = 1.0;
      const o = (y * TEXN + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.round(b * 255); im.data[o + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
    out.push(tex);
  }
  return out;
}

const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const DROP_COL = [0xffffff, 0xffffff, 0xdff4ff, 0xa9defa, 0x7cc8f2];

export class FloodFx {
  constructor(view) { this.v = view; this.ready = false; this.last = new Map(); this.frame = 0; }

  dispose() {
    if (!this.ready) return;
    for (const o of [this.mesh, this.drops, this.foam]) { this.v.scene.remove(o); o.geometry.dispose(); o.material.dispose(); if (o.dispose) o.dispose(); }
    if (this.tex) for (const t of this.tex) t.dispose();
    this.tex = null;
    this.ready = false; this.last.clear();
  }

  // (re)build everything for a new game / new room size. ox, oz = the view's tile -> world offsets
  reset(game, ox, oz) {
    this.dispose();
    const scene = this.v.scene, ds = game.doorSide, s0 = game.spawns[0];
    this.game = game; this.ox = ox; this.oz = oz; this.s0 = s0;
    this.horiz = s0.side === 'bottom';
    this.a = { x: -s0.ox, y: -s0.oy };                        // flow direction (tile axes = world axes)
    this.len = this.horiz ? ROWS : COLS;                      // tiles along the flow
    this.u0 = -0.5; this.u1 = (this.horiz ? COLS : ROWS) - 0.5;   // width across the flow
    this.du0 = this.horiz ? s0.x : s0.y;

    const tx0 = -0.5 - (ds === 'left' ? SIDE : 0), tx1 = COLS - 0.5 + (ds === 'right' ? SIDE : 0);
    const ty0 = -0.5, ty1 = ROWS - 0.5 + (ds === 'bottom' ? SIDE : 0);
    const nx = Math.round((tx1 - tx0) * RES), nz = Math.round((ty1 - ty0) * RES), W = nx + 1, nv = W * (nz + 1);
    this.nx = nx; this.nz = nz; this.W = W; this.dx = (tx1 - tx0) / nx;
    this.X0 = tx0 - ox; this.Z0 = ty0 - oz; this.X1 = tx1 - ox; this.Z1 = ty1 - oz;

    this.h = new Float32Array(nv); this.vel = new Float32Array(nv); this.Y = new Float32Array(nv).fill(-0.1);
    this.S = new Float32Array(nv); this.solid = new Uint8Array(nv);
    this.Hq = new Float32Array(nv); this.wet = new Uint8Array(nv); this.cc = new Float32Array(nv * 3); this.CX = new Float32Array(nv); this.CZ = new Float32Array(nv);
    const gaps = game.spawns.map(s => this.horiz ? s.x : s.y);
    for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) {
      const i = iz * W + ix, tx = tx0 + ix * this.dx, ty = ty0 + iz * this.dx;
      this.CX[i] = tx - ox; this.CZ[i] = ty - oz;
      this.S[i] = floodDepth(game, tx, ty);
      const pd = (tx - s0.x) * this.a.x + (ty - s0.y) * this.a.y, u = this.horiz ? tx : ty;
      if (pd < -0.5 && pd > -1.0 && !gaps.some(g => Math.abs(u - g) < 0.68)) this.solid[i] = 1;   // the shop's front wall (doors are the only gaps)
    }
    // the block column of every node: it spans one cell (clamped to the water area)
    const hd = this.dx / 2;
    this.XL = new Float32Array(W); this.XH = new Float32Array(W); this.ZL = new Float32Array(nz + 1); this.ZH = new Float32Array(nz + 1);
    for (let ix = 0; ix <= nx; ix++) { const c = this.X0 + ix * this.dx; this.XL[ix] = Math.max(this.X0, c - hd); this.XH[ix] = Math.min(this.X1, c + hd); }
    for (let iz = 0; iz <= nz; iz++) { const c = this.Z0 + iz * this.dx; this.ZL[iz] = Math.max(this.Z0, c - hd); this.ZH[iz] = Math.min(this.Z1, c + hd); }
    // fixed layout: column i owns vertices i*20 .. i*20+19 (4 top, then 4 sides x 4). Hidden faces are collapsed to a point, so the index buffer never changes.
    const NVT = nv * VPC, idx = new Uint32Array(nv * IPC);
    for (let i = 0, k = 0; i < nv; i++) {
      const v0 = i * VPC;
      idx[k++] = v0; idx[k++] = v0 + 3; idx[k++] = v0 + 2; idx[k++] = v0; idx[k++] = v0 + 2; idx[k++] = v0 + 1;
      for (let sd = 0; sd < 4; sd++) { const v = v0 + 4 + sd * 4; idx[k++] = v; idx[k++] = v + 1; idx[k++] = v + 2; idx[k++] = v; idx[k++] = v + 2; idx[k++] = v + 3; }
    }
    const geo = new THREE.BufferGeometry();
    this.gp = new Float32Array(NVT * 3); this.gu = new Float32Array(NVT * 2); this.gc = new Float32Array(NVT * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.gp, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(this.gu, 2).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.gc, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    this.tex = makeWaterTextures();
    const mat = new THREE.MeshBasicMaterial({ map: this.tex[0], vertexColors: true, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false;
    scene.add(this.mesh);

    // droplet pool: pixel cubes
    this.drops = new THREE.InstancedMesh(this.v.box, new THREE.MeshBasicMaterial({ color: 0xffffff }), MAXD);
    this.drops.frustumCulled = false; this.drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.drops.castShadow = false;
    this.dm = new THREE.Object3D(); this.dm.scale.setScalar(0); this.dm.updateMatrix();
    const c0 = new THREE.Color(0xffffff);
    for (let i = 0; i < MAXD; i++) { this.drops.setMatrixAt(i, this.dm.matrix); this.drops.setColorAt(i, c0); }
    scene.add(this.drops);
    this.P = new Float32Array(MAXD * 3); this.V = new Float32Array(MAXD * 3); this.L = new Float32Array(MAXD); this.Z = new Float32Array(MAXD); this.alive = new Uint8Array(MAXD);
    this.next = 0; this.nAlive = 0; this.tmpC = new THREE.Color();

    // drifting current streaks
    this.foam = new THREE.InstancedMesh(this.v.box, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), NFOAM);
    this.foam.frustumCulled = false; this.foam.renderOrder = 4; this.foam.visible = false; this.foam.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.fs = [];
    for (let i = 0; i < NFOAM; i++) this.fs.push({ d: -3 + Math.random() * (this.len + 2.4), u: this.u0 + Math.random() * (this.u1 - this.u0), k: 0.75 + Math.random() * 0.6, w: 0.05 + Math.random() * 0.05 });
    scene.add(this.foam);

    this.crest = 0; this.surged = false; this.acc = 0; this.ready = true;
  }

  // ---------- helpers (tile <-> world, door geometry) ----------
  dmin(u) { let m = 1e9; for (const s of this.game.spawns) m = Math.min(m, Math.abs(u - (this.horiz ? s.x : s.y))); return m; }
  // world position from (planar depth along the flow, across-flow coordinate)
  toWorld(pd, u) {
    const s0 = this.s0, up = u - this.du0, px = this.horiz ? up : 0, py = this.horiz ? 0 : up;
    return [s0.x + this.a.x * pd + px - this.ox, s0.y + this.a.y * pd + py - this.oz];
  }
  // a random point on the surge front (null where the front would be inside the wall)
  frontPoint(F, back) {
    const u = this.u0 + Math.random() * (this.u1 - this.u0), se = F.front - back;
    let pd = se; if (se > -0.5) pd = se - FLOOD_LAG * this.dmin(u);
    if (pd < -3.0 || (se > -0.5 && pd < -0.5) || pd > this.len - 0.6) return null;
    return this.toWorld(pd, u);
  }
  idxAt(X, Z) {
    const ix = Math.round((X - this.X0) / this.dx), iz = Math.round((Z - this.Z0) / this.dx);
    return ix < 0 || iz < 0 || ix > this.nx || iz > this.nz ? -1 : iz * this.W + ix;
  }
  surf(X, Z) { const i = this.idxAt(X, Z); return i < 0 ? -1 : this.Y[i]; }

  // push the water surface down around a point; it rebounds into expanding rings
  disturb(X, Z, push, rad) {
    const gx = (X - this.X0) / this.dx, gz = (Z - this.Z0) / this.dx, r = rad / this.dx, W = this.W;
    const x0 = Math.max(1, Math.floor(gx - r)), x1 = Math.min(this.nx - 1, Math.ceil(gx + r)), z0 = Math.max(1, Math.floor(gz - r)), z1 = Math.min(this.nz - 1, Math.ceil(gz + r));
    for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) {
      const d2 = ((ix - gx) * (ix - gx) + (iz - gz) * (iz - gz)) / (r * r); if (d2 >= 1) continue;
      const i = iz * W + ix; if (this.solid[i]) continue;
      const v = this.h[i] - push * (1 - d2); this.h[i] = v > HMAX ? HMAX : v < -HMAX ? -HMAX : v;
    }
  }

  // ---------- droplets ----------
  drop(x, y, z, vx, vy, vz, size, life = 1.6) {
    const i = this.next; this.next = (this.next + 1) % MAXD;
    if (!this.alive[i]) this.nAlive++;
    this.alive[i] = 1; this.L[i] = life; this.Z[i] = size;
    this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.V[i * 3] = vx; this.V[i * 3 + 1] = vy; this.V[i * 3 + 2] = vz;
    this.drops.setColorAt(i, this.tmpC.setHex(DROP_COL[Math.floor(Math.random() * DROP_COL.length)])); this.colDirty = true;
  }
  // a splash crown: ring of droplets thrown up and outwards, kicked back against the direction of travel
  crown(X, Z, n, power, dx = 0, dz = 0) {
    const y = Math.max(0.05, this.surf(X, Z)) + 0.02;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = power * (0.5 + Math.random() * 0.9);
      this.drop(X + Math.cos(a) * 0.08, y, Z + Math.sin(a) * 0.08,
        Math.cos(a) * sp * 0.8 - dx * power * 0.9, power * (1.5 + Math.random() * 2.0), Math.sin(a) * sp * 0.8 - dz * power * 0.9,
        (0.045 + Math.random() * 0.06) * Math.sqrt(power) * 1.15, 1.0 + Math.random() * 0.8);
    }
    this.disturb(X, Z, 0.05 * power, 0.42);
  }
  landDrop(i, x, z, dry) {
    const sz = this.Z[i], vy = -this.V[i * 3 + 1];
    if (dry) return;
    this.disturb(x, z, 0.012 + sz * 0.16, 0.26);
    if (vy > 2.1 && sz > 0.05 && Math.random() < 0.55) {   // splash-of-a-splash: the big droplet breaks into two small ones
      for (let k = 0; k < 2; k++) {
        const a = Math.random() * 6.283;
        this.drop(x, Math.max(0.05, this.surf(x, z)) + 0.02, z, Math.cos(a) * 0.9, vy * 0.3 + Math.random() * 0.5, Math.sin(a) * 0.9, sz * 0.6, 0.7);
      }
    }
  }

  // ---------- per frame ----------
  update(g, dt, time, ox, oz) {
    if (!this.ready) return;
    this.frame++; this.ox = ox; this.oz = oz;
    const F = g.flood || null, lvl = F ? Math.max(0, F.level) : 0;
    if (!F && this.nAlive === 0) { this.mesh.visible = false; this.foam.visible = false; this.surged = false; this.last.size && this.last.clear(); return; }
    dt = Math.min(dt, 0.05);
    this.mesh.visible = !!F; this.foam.visible = !!F;
    if (F) this.simulate(g, F, dt, time, lvl);
    else this.surged = false;
    this.moveDrops(dt);
  }

  simulate(g, F, dt, time, lvl) {
    this.crest += ((F.moving ? 1 : 0) - this.crest) * Math.min(1, dt * 2.5);
    const rnd = Math.random, FR = F.front;

    // --- the flash flood hits the doors ---
    if (F.entered && !this.surged) {
      this.surged = true;
      for (const s of g.spawns) { const [X, Z] = this.toWorld(-0.5, this.horiz ? s.x : s.y); this.crown(X, Z, 34, 1.9, this.a.x, this.a.y); this.disturb(X, Z, 0.14, 0.9); }
      this.v.shake = Math.max(this.v.shake, 0.4);
    }
    if (F.moving) {
      // continuous spray + ripples along the rolling front
      let n = dt * 46; while (n > 0 && (n >= 1 || rnd() < n)) { n--; const p = this.frontPoint(F, rnd() * 0.35); if (!p) continue;
        this.drop(p[0], 0.2, p[1], this.a.x * (1.2 + rnd() * 1.8) + (rnd() - 0.5) * 0.8, 1.6 + rnd() * 2.4, this.a.y * (1.2 + rnd() * 1.8) + (rnd() - 0.5) * 0.8, 0.05 + rnd() * 0.06, 0.9 + rnd() * 0.5); }
      for (let k = 0; k < 4; k++) { const p = this.frontPoint(F, 0.4); if (p) this.disturb(p[0], p[1], (rnd() - 0.4) * 0.05, 0.5); }
      // water jetting through the doorways while the front crosses the wall
      if (FR > -1.2 && FR < 1.4) for (const s of g.spawns) {
        let m = dt * 70; while (m > 0 && (m >= 1 || rnd() < m)) { m--;
          const [X, Z] = this.toWorld(-0.4 + rnd() * 0.5, (this.horiz ? s.x : s.y) + (rnd() - 0.5) * 1.0), sp = 3.2 + rnd() * 2.6, lat = (rnd() - 0.5) * 2.2;
          this.drop(X, 0.2, Z, this.a.x * sp + (this.horiz ? lat : 0), 1.4 + rnd() * 2.6, this.a.y * sp + (this.horiz ? 0 : lat), 0.05 + rnd() * 0.07, 1.0); }
        const [X, Z] = this.toWorld(-0.6, this.horiz ? s.x : s.y); this.disturb(X, Z, 0.03, 0.55);
      }
    }
    // a little restless shimmer everywhere
    for (let k = 0; k < 3; k++) this.disturb(this.X0 + rnd() * (this.X1 - this.X0), this.Z0 + rnd() * (this.Z1 - this.Z0), 0.004 + rnd() * 0.004, 0.3);

    // --- every boosted robber wading through: wake + footstep splashes ---
    for (const e of g.enemies) {
      if (e.dead || !e.flooded) continue;
      const X = e.x - this.ox, Z = e.y - this.oz;
      let r = this.last.get(e.id);
      if (!r) { r = { x: X, z: Z, acc: 0, wet: false, f: 0 }; this.last.set(e.id, r); }
      r.f = this.frame;
      const mx = X - r.x, mz = Z - r.z, d = Math.hypot(mx, mz); r.x = X; r.z = Z;
      if (!r.wet) { r.wet = true; this.crown(X, Z, 14, 1.0, this.a.x, this.a.y); }   // wades in
      const sp = d / Math.max(dt, 1e-4), dx = d > 1e-4 ? mx / d : this.a.x, dz = d > 1e-4 ? mz / d : this.a.y;
      if (d > 5e-4) {
        this.disturb(X - dx * 0.12, Z - dz * 0.12, 0.016 + 0.03 * Math.min(1, sp / 3), 0.3);   // the wake that spreads into a V
        r.acc += d;
        while (r.acc > 0.4) { r.acc -= 0.4; this.crown(X, Z, 3 + (sp > 2.2 ? 3 : 0), 0.5 + Math.min(0.55, sp * 0.15), dx, dz); }
        if (sp > 1.8 && rnd() < dt * 28) this.drop(X - dx * 0.15, Math.max(0.05, this.surf(X, Z)) + 0.04, Z - dz * 0.15, -dx * sp * 0.45 + (rnd() - 0.5) * 0.8, 1.2 + rnd() * 1.6, -dz * sp * 0.45 + (rnd() - 0.5) * 0.8, 0.05 + rnd() * 0.05, 0.8);
      }
    }
    if ((this.frame & 63) === 0) for (const [id, r] of this.last) if (r.f < this.frame - 40) this.last.delete(id);

    // --- the wave equation ---
    this.acc += dt; let steps = 0;
    while (this.acc >= STEP && steps < 3) { this.acc -= STEP; steps++; this.step(); }
    if (this.acc > STEP) this.acc = 0;

    // --- voxel water: base level + surge crest + simulated waves, snapped to whole pixel layers; colour carries the foam ---
    const h = this.h, Y = this.Y, S = this.S, Hq = this.Hq, cc = this.cc, n = Y.length, cs = this.crest, CX = this.CX, CZ = this.CZ;
    for (let i = 0; i < n; i++) {
      const s = S[i], w = smooth((FR - s) / 0.9);
      if (w < 0.03) { Y[i] = -0.1; Hq[i] = 0; continue; }
      const hh = h[i], q = (s - (FR - 0.45)) / 0.5, cr = cs * 0.17 * Math.exp(-q * q);
      const amb = 0.011 * Math.sin(CX[i] * 5 + time * 2.1) * Math.sin(CZ[i] * 4.2 + time * 1.7);
      const y = (FLOOD_LEVEL * w + cr + (hh + amb) * w) * lvl, L = Math.round(y / PIX);
      if (L < 1) { Y[i] = -0.1; Hq[i] = 0; continue; }   // too shallow for even one layer: dry
      Y[i] = Hq[i] = L * PIX;
      let f = cr / 0.17 * 0.9 + Math.abs(hh) * 10 + (1 - w) * 0.7; f = f > 1 ? 1 : f;
      const t = Math.min(1, Y[i] / 0.3), o = i * 3, G = 1.12;   // G: a little over 1 so the darkest texture pixels still read as water
      cc[o] = ((0.34 - 0.14 * t) * (1 - f) + 0.97 * f) * G; cc[o + 1] = ((0.72 - 0.17 * t) * (1 - f) + 0.99 * f) * G; cc[o + 2] = ((0.95 - 0.1 * t) * (1 - f) + f) * G;
    }
    this.buildVoxels();
    // the pixel texture: 4 frames (swapped at 5 fps) that also slide along the flow in whole-pixel steps
    const tf = this.tex[Math.floor(time * 5) % TEXF], mp = this.mesh.material;
    if (mp.map !== tf) mp.map = tf;
    const sl = Math.floor(time * 0.55 / PIX) / TEXN;
    tf.offset.set(-this.a.x * sl, -this.a.y * sl);
    mp.opacity = 0.8 * (0.35 + 0.65 * lvl);

    // --- the current: pixel streaks drifting along the flow, hidden where the water is not (yet) or behind the wall ---
    const dm = this.dm, ax = this.a.x !== 0, L = 0.34, sdt = FLOW * dt;
    for (let j = 0; j < NFOAM; j++) {
      const f = this.fs[j]; f.d += sdt * f.k;
      if (f.d > this.len - 0.6) { f.d = -3.0; f.u = this.u0 + Math.random() * (this.u1 - this.u0); }
      const [X, Z] = this.toWorld(f.d, f.u), i = this.idxAt(X, Z);
      const se = f.d > -0.5 ? f.d + FLOOD_LAG * this.dmin(f.u) : f.d;
      const vis = i >= 0 && !this.solid[i] && se <= FR - 0.25 && lvl > 0.25 && Y[i] > 0.02;
      if (vis) { dm.position.set(snap(X), Y[i] + 0.012, snap(Z)); dm.scale.set(ax ? L : f.w, 0.03, ax ? f.w : L); } else dm.scale.setScalar(0);
      dm.updateMatrix(); this.foam.setMatrixAt(j, dm.matrix);
    }
    dm.scale.setScalar(0); dm.rotation.set(0, 0, 0);
    this.foam.instanceMatrix.needsUpdate = true;
  }

  // write the block geometry: for every wet column a flat top and the side faces that rise above a lower neighbour (down to that neighbour, or to the floor)
  buildVoxels() {
    const P = this.gp, UV = this.gu, C = this.gc, Hq = this.Hq, cc = this.cc, wet = this.wet, W = this.W, nx = this.nx, nz = this.nz, XL = this.XL, XH = this.XH, ZL = this.ZL, ZH = this.ZH, K = 1 / TW;
    for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) {
      const i = iz * W + ix, H = Hq[i], v0 = i * VPC;
      if (H === 0) { if (wet[i]) { P.fill(0, v0 * 3, (v0 + VPC) * 3); wet[i] = 0; } continue; }
      wet[i] = 1;
      const x0 = XL[ix], x1 = XH[ix], z0 = ZL[iz], z1 = ZH[iz], r = cc[i * 3], g = cc[i * 3 + 1], b = cc[i * 3 + 2];
      // top
      let p = v0 * 3, u = v0 * 2;
      P[p] = x0; P[p + 1] = H; P[p + 2] = z0; P[p + 3] = x1; P[p + 4] = H; P[p + 5] = z0; P[p + 6] = x1; P[p + 7] = H; P[p + 8] = z1; P[p + 9] = x0; P[p + 10] = H; P[p + 11] = z1;
      UV[u] = x0 * K; UV[u + 1] = z0 * K; UV[u + 2] = x1 * K; UV[u + 3] = z0 * K; UV[u + 4] = x1 * K; UV[u + 5] = z1 * K; UV[u + 6] = x0 * K; UV[u + 7] = z1 * K;
      for (let k = 0, c = v0 * 3; k < 4; k++, c += 3) { C[c] = r; C[c + 1] = g; C[c + 2] = b; }
      // sides: -x, +x (shade 0.82), -z, +z (shade 0.68)
      const hb0 = ix > 0 ? Hq[i - 1] : 0, hb1 = ix < nx ? Hq[i + 1] : 0, hb2 = iz > 0 ? Hq[i - W] : 0, hb3 = iz < nz ? Hq[i + W] : 0;
      this.side(v0 + 4, true, x0, z0, z1, H, hb0, 0.82, r, g, b, K);
      this.side(v0 + 8, true, x1, z0, z1, H, hb1, 0.82, r, g, b, K);
      this.side(v0 + 12, false, z0, x0, x1, H, hb2, 0.68, r, g, b, K);
      this.side(v0 + 16, false, z1, x0, x1, H, hb3, 0.68, r, g, b, K);
    }
    const g = this.mesh.geometry.attributes;
    g.position.needsUpdate = true; g.uv.needsUpdate = true; g.color.needsUpdate = true;
  }
  // one side face: xface = it sits at x = c and runs along z (a0..a1); otherwise it sits at z = c and runs along x. Goes from the top H down to the neighbour's height hb
  side(v, xface, c, a0, a1, H, hb, shade, r, g, b, K) {
    const P = this.gp, UV = this.gu, C = this.gc, p = v * 3, u = v * 2;
    if (hb >= H - 0.001) {   // hidden: collapse the four vertices into one point
      for (let k = 0; k < 4; k++) { if (xface) { P[p + k * 3] = c; P[p + k * 3 + 2] = a0; } else { P[p + k * 3] = a0; P[p + k * 3 + 2] = c; } P[p + k * 3 + 1] = H; }
      return;
    }
    const ys = [H, H, hb, hb], as = [a0, a1, a1, a0];
    for (let k = 0; k < 4; k++) {
      if (xface) { P[p + k * 3] = c; P[p + k * 3 + 2] = as[k]; } else { P[p + k * 3] = as[k]; P[p + k * 3 + 2] = c; }
      P[p + k * 3 + 1] = ys[k]; UV[u + k * 2] = as[k] * K; UV[u + k * 2 + 1] = ys[k] * K;
      C[p + k * 3] = r * shade; C[p + k * 3 + 1] = g * shade; C[p + k * 3 + 2] = b * shade;
    }
  }

  // one step of the 2D wave equation (solid wall cells reflect, domain edges reflect)
  step() {
    const h = this.h, v = this.vel, W = this.W, nx = this.nx, nz = this.nz, solid = this.solid;
    for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) {
      const i = iz * W + ix; if (solid[i]) { v[i] = 0; continue; }
      const c = h[i];
      let l = ix > 0 ? h[i - 1] : c, r = ix < nx ? h[i + 1] : c, u = iz > 0 ? h[i - W] : c, d = iz < nz ? h[i + W] : c;
      if (ix > 0 && solid[i - 1]) l = c; if (ix < nx && solid[i + 1]) r = c; if (iz > 0 && solid[i - W]) u = c; if (iz < nz && solid[i + W]) d = c;
      v[i] = (v[i] + K * (l + r + u + d - 4 * c)) * DAMP;
    }
    for (let i = 0; i < h.length; i++) { if (solid[i]) { h[i] = 0; continue; } const x = h[i] + v[i]; h[i] = x > HMAX ? HMAX : x < -HMAX ? -HMAX : x; }
  }

  moveDrops(dt) {
    if (this.nAlive === 0) return;
    const P = this.P, V = this.V, dm = this.dm, drag = Math.exp(-0.6 * dt);
    for (let i = 0; i < MAXD; i++) {
      if (!this.alive[i]) continue;
      const o = i * 3;
      this.L[i] -= dt; V[o + 1] -= GRAV * dt; V[o] *= drag; V[o + 2] *= drag;
      P[o] += V[o] * dt; P[o + 1] += V[o + 1] * dt; P[o + 2] += V[o + 2] * dt;
      const ys = this.surf(P[o], P[o + 2]), dry = ys < 0.015;
      let dead = this.L[i] <= 0;
      if (!dead && V[o + 1] < 0 && P[o + 1] <= (dry ? 0.03 : ys + 0.01)) { this.landDrop(i, P[o], P[o + 2], dry); dead = true; }
      if (dead) { this.alive[i] = 0; this.nAlive--; dm.scale.setScalar(0); dm.updateMatrix(); this.drops.setMatrixAt(i, dm.matrix); continue; }
      dm.position.set(snap(P[o]), snap(P[o + 1]), snap(P[o + 2])); dm.scale.setScalar(this.Z[i] * Math.min(1, this.L[i] / 0.15));   // chunky: droplets move on the pixel grid dm.updateMatrix(); this.drops.setMatrixAt(i, dm.matrix);
    }
    this.drops.instanceMatrix.needsUpdate = true;
    if (this.colDirty && this.drops.instanceColor) { this.drops.instanceColor.needsUpdate = true; this.colDirty = false; }
  }
}
