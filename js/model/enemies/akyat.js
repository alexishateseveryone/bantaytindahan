// Akyat Bahay: a house-climbing burglar. He rappels into the store down a real rope (verlet chain) and wears a flapping cloth cape (verlet cloth).
// Dark clothes, balaclava, headlamp, a harness with a carabiner and a loot sack. Put this file in js/model/enemies/.
// userData hooks used by view.js:  tick(e, m, time, dt) = physics step (called at the pose rate, 12 fps),
//                                  reproject() = re-anchors the rope / cloth meshes to the model (called every frame),
//                                  rappel(e, time, sw) = hanging-on-the-rope pose.
import * as THREE from 'three';
import { buildHumanoid, geos } from './humanoid.js';

const N = 16;                 // rope points
const TOP = 12;               // world height of the rope's anchor (off the top of the screen)
const CW = 4, CH = 5;         // cloth grid: columns x rows
const GRAV = -11;

export function makeAkyat(v, e) {
  const g = buildHumanoid(v, e, {
    shirt: 0x22222d, sleeve: 0x22222d, pants: 0x16161d, shoe: 0x0d0d11, head: 0x14141a, angry: true,
    torso: b => {
      const rb = geos().rbox;
      v.part(b, rb, 0xe07a1f, 0.31, 0.04, 0.23, 0, 0.19, 0, false);                 // harness belt
      v.part(b, v.box, 0xcfd3da, 0.04, 0.06, 0.03, 0, 0.26, -0.125, false);         // carabiner on the back
      v.part(b, v.sph, 0x6b5a3a, 0.15, 0.17, 0.12, 0.0, 0.3, -0.2, true);           // loot sack (the cape hangs over it)
    },
    headgear: b => {
      v.part(b, v.box, 0x2a2a33, 0.2, 0.035, 0.03, 0, 0.66, 0.2, false);            // headlamp strap
      v.part(b, v.box, 0xffe9a0, 0.06, 0.05, 0.04, 0, 0.66, 0.22, false);           // lamp
    },
  });
  const u = g.userData, body = u.body;
  // The rope and the cape are added on the first physics step (setup), AFTER model/index.js has put the blue outline on the body, so they never get an outline.
  const segs = [], cpos = new Float32Array(CW * CH * 3), cgeo = new THREE.BufferGeometry();

  const sim = { init: false, attached: true, age: 0, off: false, anchor: new THREE.Vector3(), rl: 0.5, pts: [], prev: [], cp: [], cprev: [], inv: new THREE.Matrix4() };
  const T = new THREE.Vector3(), T2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), D = new THREE.Vector3();
  const hipPin = out => body.localToWorld(out.set(0, 0.24, -0.135));
  const capePin = (c, out) => body.localToWorld(out.set(-0.15 + c * (0.3 / (CW - 1)), 0.4, -0.12));

  function setup(e) {
    const ropeMats = [v.toon(0xcdaa6a), v.toon(0x8f6d3b)];
    for (let i = 0; i < N - 1; i++) { const m = new THREE.Mesh(v.box, ropeMats[i % 2]); m.frustumCulled = false; m.castShadow = false; g.add(m); segs.push(m); }
    const capeMat = v.toon(0xb3342e).clone(); capeMat.side = THREE.DoubleSide; const cidx = [];
    for (let r = 0; r < CH - 1; r++) for (let c = 0; c < CW - 1; c++) { const a = r * CW + c; cidx.push(a, a + CW, a + 1, a + 1, a + CW, a + CW + 1); }
    cgeo.setAttribute('position', new THREE.BufferAttribute(cpos, 3)); cgeo.setIndex(cidx);
    const cape = new THREE.Mesh(cgeo, capeMat); cape.frustumCulled = false; cape.castShadow = false; g.add(cape);
    g.updateWorldMatrix(true, true);
    g.getWorldPosition(T); sim.anchor.set(T.x, TOP, T.z);
    sim.attached = !!(e.ak && e.ak.st === 'rope');
    const hip = hipPin(new THREE.Vector3());
    for (let i = 0; i < N; i++) { const p = sim.anchor.clone().lerp(hip, i / (N - 1)); sim.pts.push(p); sim.prev.push(p.clone()); }
    sim.rl = sim.anchor.distanceTo(hip) * 1.04 / (N - 1);
    if (!sim.attached) { sim.off = true; for (const s of segs) s.visible = false; }
    for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++) { const p = capePin(c, new THREE.Vector3()); p.y -= r * 0.07; p.z -= r * 0.03; sim.cp.push(p); sim.cprev.push(p.clone()); }
    sim.init = true;
  }

  u.tick = (e, m, time, dt) => {
    dt = Math.min(dt, 0.1); if (!(dt > 0)) return;
    if (!sim.init) setup(e);
    g.updateWorldMatrix(true, true);
    const sub = Math.max(1, Math.ceil(dt / 0.02)), h = dt / sub, hip = hipPin(new THREE.Vector3());
    const roped = !!(e.ak && e.ak.st === 'rope');
    if (sim.attached && !roped) { sim.attached = false; sim.age = 0; }   // landed: the rope lets go and just dangles from the ceiling
    if (!sim.attached) sim.age += dt;
    // ----- rope -----
    if (!sim.off) {
      if (sim.attached) sim.rl = sim.anchor.distanceTo(hip) * 1.04 / (N - 1);           // pays out as he descends, a little slack so it sways
      else if (sim.age > 2.4) { sim.anchor.y += 15 * dt; if (sim.anchor.y > TOP + 16) { sim.off = true; for (const s of segs) s.visible = false; } }   // pulled back up
      for (let s = 0; s < sub; s++) {
        for (let i = 1; i < N; i++) {
          const p = sim.pts[i], q = sim.prev[i], vx = (p.x - q.x) * 0.985, vy = (p.y - q.y) * 0.985, vz = (p.z - q.z) * 0.985;
          q.copy(p);
          const w = (0.25 + i / N) * h * h;
          p.x += vx + Math.sin(time * 1.3 + i * 0.5) * 1.1 * w; p.y += vy + GRAV * h * h; p.z += vz + Math.cos(time * 1.1 + i * 0.4) * 0.8 * w;
          if (p.y < 0.04) { p.y = 0.04; q.x = p.x; q.z = p.z; }
        }
        for (let it = 0; it < 10; it++) {
          for (let i = 0; i < N - 1; i++) {
            const a = sim.pts[i], b = sim.pts[i + 1]; D.subVectors(b, a); const d = D.length() || 1e-4, k = (d - sim.rl) / d * 0.5;
            a.addScaledVector(D, k); b.addScaledVector(D, -k);
          }
          sim.pts[0].copy(sim.anchor); if (sim.attached) sim.pts[N - 1].copy(hip);
        }
      }
    }
    // ----- cape: pinned along the shoulders, falls and flutters behind him -----
    for (let s = 0; s < sub; s++) {
      for (let i = CW; i < CW * CH; i++) {
        const p = sim.cp[i], q = sim.cprev[i], vx = (p.x - q.x) * 0.965, vy = (p.y - q.y) * 0.965, vz = (p.z - q.z) * 0.965;
        q.copy(p);
        const fl = Math.sin(time * 5 + i) * 0.5 * h * h;
        p.x += vx + fl; p.y += vy - 9 * h * h; p.z += vz + fl * 0.6;
      }
      for (let it = 0; it < 5; it++) {
        for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++) {
          const i = r * CW + c;
          if (c < CW - 1) pairFix(sim.cp[i], sim.cp[i + 1], r === 0 ? 0.3 / (CW - 1) * 1.15 : 0.3 / (CW - 1) * 1.15, r === 0);
          if (r < CH - 1) pairFix(sim.cp[i], sim.cp[i + CW], 0.07 * 1.15, r === 0);
        }
        for (let c = 0; c < CW; c++) sim.cp[c].copy(capePin(c, T));
        for (let i = CW; i < CW * CH; i++) {   // keep the cloth behind his back, never through the body
          T.copy(sim.cp[i]); body.worldToLocal(T);
          if (T.z > -0.13 && Math.abs(T.x) < 0.24 && T.y > 0.05 && T.y < 0.45) { T.z = -0.13; body.localToWorld(T); sim.cp[i].copy(T); }
          if (sim.cp[i].y < 0.03) sim.cp[i].y = 0.03;
        }
      }
    }
    u.reproject();
  };
  function pairFix(a, b, rest, aFixed) {
    D.subVectors(b, a); const d = D.length() || 1e-4, k = (d - rest) / d * (aFixed ? 0.6 : 0.5);
    if (!aFixed) a.addScaledVector(D, k); b.addScaledVector(D, -k * (aFixed ? 1 : 1));
  }

  // meshes live in the model's local space: re-project the world-space simulation every frame so the rope stays nailed to the ceiling while he walks
  u.reproject = () => {
    if (!sim.init) return;
    g.updateWorldMatrix(true, false); sim.inv.copy(g.matrixWorld).invert();
    if (!sim.off) for (let i = 0; i < N - 1; i++) {
      T.copy(sim.pts[i]).applyMatrix4(sim.inv); T2.copy(sim.pts[i + 1]).applyMatrix4(sim.inv);
      D.subVectors(T2, T); const len = D.length(); if (len < 1e-5) continue;
      const s = segs[i]; s.position.copy(T).addScaledVector(D, 0.5); s.quaternion.copy(Q.setFromUnitVectors(Z, D.multiplyScalar(1 / len))); s.scale.set(0.055, 0.055, len + 0.012);
    }
    for (let i = 0; i < CW * CH; i++) { T.copy(sim.cp[i]).applyMatrix4(sim.inv); cpos[i * 3] = T.x; cpos[i * 3 + 1] = T.y; cpos[i * 3 + 2] = T.z; }
    cgeo.attributes.position.needsUpdate = true; cgeo.computeVertexNormals();
  };

  // hanging on the rope: braced legs forward, both hands up on the line
  u.rappel = (e, time, sw) => {
    const on = e.fall > 0;
    if (on) { u.legs[0].rotation.x = u.legs[1].rotation.x = -0.55; u.body.position.y = 0; }
    for (const a of u.arms) a.rotation.x = on ? -2.7 : 0;
  };
  return g;
}