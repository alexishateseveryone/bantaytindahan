// Water Bottles skill model: a shrink-wrapped pack of bottles falls from the ceiling, bursts open on the floor and scatters 3D bottles
// over the 5x5 grid. They shake for a moment and then all burst in one splash (the splash itself is drawn by view.js: waterBurstFx).
import * as THREE from 'three';

const BODY = 0x8fd8ff, CAP = 0x2a7de1, LABEL = 0xffffff, LABEL2 = 0x2a7de1;

function mats(v) {
  if (!v._wbBody) {
    v._wbBody = new THREE.MeshToonMaterial({ color: BODY, transparent: true, opacity: 0.8, gradientMap: v.gradient });
    v._wbWater = new THREE.MeshToonMaterial({ color: 0x4fb4ff, transparent: true, opacity: 0.9, gradientMap: v.gradient });
    v._wbWrap = new THREE.MeshToonMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.28, gradientMap: v.gradient, depthWrite: false });
  }
  return [v._wbBody, v._wbWater, v._wbWrap];
}

// one bottle, centred on its own middle (it spans about y -0.2 .. +0.26), standing up. Lay it down by rotating z by PI/2.
export function makeBottle(v) {
  const g = new THREE.Group(), [body, water] = mats(v);
  const add = (geo, mat, sx, sy, sz, y, shadow = false) => { const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.y = y; m.castShadow = shadow; g.add(m); return m; };
  add(v.cyl, body, 0.1, 0.3, 0.1, -0.05, true);                 // clear plastic body
  add(v.cyl, water, 0.082, 0.22, 0.082, -0.09);                 // the water inside
  add(v.cyl, v.toon(LABEL), 0.103, 0.1, 0.103, -0.04);          // paper label
  add(v.cyl, v.toon(LABEL2), 0.104, 0.03, 0.104, -0.04);        // blue stripe on the label
  add(v.cyl, body, 0.058, 0.1, 0.058, 0.15);                    // neck
  add(v.cyl, v.toon(CAP), 0.066, 0.06, 0.066, 0.23);           // cap
  return g;
}

// a 6-pack: 3x2 bottles standing in a tray, wrapped in clear plastic. opts.icon: static pile for the build-menu icon.
export function makeWaterBottles(v, opts = {}) {
  const g = new THREE.Group(), pack = new THREE.Group(); g.add(pack);
  const body = new THREE.Group(); pack.add(body);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const b = makeBottle(v); b.position.set((i - 1) * 0.24, 0.22, (j - 0.5) * 0.24); body.add(b); }
  const tray = new THREE.Mesh(v.box, v.toon(0x3f8ee0)); tray.scale.set(0.76, 0.05, 0.54); tray.position.y = 0.02; tray.castShadow = false; body.add(tray);
  const wrap = new THREE.Mesh(v.box, mats(v)[2]); wrap.scale.set(0.78, 0.5, 0.56); wrap.position.y = 0.27; wrap.castShadow = false; body.add(wrap);
  const handle = new THREE.Mesh(v.box, v.toon(0xffffff)); handle.scale.set(0.3, 0.05, 0.1); handle.position.y = 0.53; handle.castShadow = false; body.add(handle);
  // the loose bottles, one per spot of the scatter. They wait inside the pack, invisible, until it bursts open.
  const loose = [];
  if (!opts.icon && opts.bottles) {
    for (const b of opts.bottles) { const bg = new THREE.Group(), spin = makeBottle(v); bg.add(spin); bg.visible = false; g.add(bg); loose.push({ g: bg, spin, b }); }
  }
  // the 5x5 landing zone on the floor, only while it is still on its way / waiting to burst
  const markMat = new THREE.MeshBasicMaterial({ color: 0x6fc8ff, transparent: true, opacity: 0.8 });
  const marker = new THREE.Group();
  if (!opts.icon) {
    for (const [sx, sz, x, z] of [[5, 0.07, 0, -2.5], [5, 0.07, 0, 2.5], [0.07, 5, -2.5, 0], [0.07, 5, 2.5, 0]]) {
      const m = new THREE.Mesh(v.box, markMat); m.scale.set(sx, 0.02, sz); m.position.set(x, 0.07, z); m.castShadow = false; marker.add(m);
    }
    g.add(marker);
  }
  g.userData = { pack, body, loose, marker, markMat };
  return g;
}

// s.t counts down from def.fuse while it falls; after it lands s.s counts down from def.scatter (bottles fly out, lie there, shake, burst)
export function animWaterBottles(g, s, time, v, def) {
  const u = g.userData;
  u.markMat.opacity = 0.4 + 0.4 * Math.sin(time * 14);
  if (!s.landed) {
    const k = Math.max(0, Math.min(1, (def.fuse - s.t) / def.fuse));   // 0 = just dropped, 1 = hits the floor
    u.pack.visible = true; u.pack.position.y = (1 - k * k) * 6.5;
    u.pack.rotation.set(Math.sin(time * 6) * 0.25 * (1 - k), time * 5 * (1 - k), Math.cos(time * 4) * 0.25 * (1 - k));
    u.pack.scale.set(1, 1, 1);
    return;
  }
  const t = Math.max(0, (s.sMax || def.scatter) - s.s), T = s.sMax || def.scatter;
  // the pack: a quick squash, then it pops open and vanishes (the bottles take over)
  if (t < 0.12) {
    const q = t / 0.12; u.pack.visible = true; u.pack.position.y = 0; u.pack.rotation.set(0, 0, 0);
    u.pack.scale.set(1 + 0.3 * q, 1 - 0.35 * q, 1 + 0.3 * q);
  } else u.pack.visible = false;
  const shake = Math.max(0, (t - (T - 0.4)) / 0.4);   // the last 0.4 s: every bottle trembles and swells before the burst
  u.loose.forEach((o, i) => {
    const { b } = o, t0 = 0.05 + i * 0.018, FLY = 0.38, p = Math.max(0, Math.min(1, (t - t0) / FLY));
    o.g.visible = t >= t0;
    const dx = b.x - s.x, dz = b.y - s.y;
    o.g.position.x = dx * p; o.g.position.z = dz * p;
    let y = 0.1 + Math.sin(p * Math.PI) * (0.9 + (i % 3) * 0.15);
    if (p >= 1) {   // landed: one small bounce, then it lies there and rolls a little
      const a = t - t0 - FLY;
      y = 0.1 + Math.max(0, Math.sin(a * 16)) * 0.14 * Math.exp(-a * 7);
      const roll = Math.max(0, 1 - a * 3) * 0.25;
      o.g.position.x += Math.cos(b.rot) * roll * Math.sign(b.roll); o.g.position.z += Math.sin(b.rot) * roll * Math.sign(b.roll);
    }
    o.g.position.y = y;
    o.g.rotation.y = b.rot;
    o.spin.rotation.z = Math.PI / 2 * Math.min(1, p * 1.6) + b.roll * 3 * (1 - p);   // spins in the air, ends up lying down
    if (shake > 0) { o.g.position.x += (Math.random() - 0.5) * 0.05 * shake; o.g.position.z += (Math.random() - 0.5) * 0.05 * shake; }
    o.g.scale.setScalar(1 + 0.25 * shake);
  });
}