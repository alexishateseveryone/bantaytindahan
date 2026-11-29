// Eyeglasses Stand: a white spinning display column covered in frames, with a big pair of glasses on top that turns
// to the target. The lenses glow while it charges and a laser leaves them (the beam itself is drawn by view.js).
import * as THREE from 'three';

function frame(v, parent, x, y, z, ry, s = 1) {   // one small pair of glasses hanging on the column, facing +z of its own space
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  for (const sx of [-1, 1]) {
    v.part(g, v.cyl, 0x14141a, 0.085 * s, 0.014, 0.085 * s, sx * 0.1 * s, 0, 0.0, false).rotation.x = Math.PI / 2;     // rim
    v.part(g, v.cyl, 0x9fd3e6, 0.065 * s, 0.018, 0.065 * s, sx * 0.1 * s, 0, 0.003, false).rotation.x = Math.PI / 2;    // lens
    v.part(g, v.box, 0x14141a, 0.02, 0.02, 0.17 * s, sx * 0.19 * s, 0, -0.085 * s, false);                               // temple arm
  }
  v.part(g, v.box, 0x14141a, 0.06 * s, 0.015, 0.015, 0, 0.01, 0, false);                                                 // bridge
  return g;
}

export function makeGlasses(v, t) {
  const g = new THREE.Group(); g.position.set(0, 0, 0);
  v.part(g, v.cyl, 0x1b1b22, 0.42, 0.1, 0.42, 0, 0.05, 0);                  // black turntable base
  v.part(g, v.box, 0xf2f2f6, 0.56, 0.95, 0.56, 0, 0.58, 0);                 // white column
  v.part(g, v.box, 0xd94040, 0.58, 0.04, 0.58, 0, 0.3, 0, false);           // red stripes
  v.part(g, v.box, 0xd94040, 0.58, 0.04, 0.58, 0, 0.9, 0, false);
  v.part(g, v.box, 0xe4e6ee, 0.64, 0.1, 0.64, 0, 1.1, 0);                   // cap
  for (const [ry, x, z] of [[0, 0, 0.29], [Math.PI, 0, -0.29], [Math.PI / 2, 0.29, 0], [-Math.PI / 2, -0.29, 0]])
    for (const y of [0.45, 0.62, 0.79]) frame(v, g, x, y, z, ry, 0.95);
  // the emitter: a big pair of glasses on a pivot (prop) that turns towards the target; +z is its front
  const prop = new THREE.Group(); prop.position.set(0, 1.4, 0); g.add(prop); g.userData.prop = prop;
  v.part(prop, v.box, 0x2a2d3a, 0.16, 0.16, 0.16, 0, -0.14, 0);              // swivel
  const lens = [];
  for (const sx of [-1, 1]) {
    v.part(prop, v.cyl, 0x14141a, 0.2, 0.05, 0.2, sx * 0.23, 0, 0.02).rotation.x = Math.PI / 2;            // thick rims
    const mat = new THREE.MeshBasicMaterial({ color: 0x39465c });
    const L = new THREE.Mesh(v.cyl, mat); L.scale.set(0.16, 0.06, 0.16); L.position.set(sx * 0.23, 0, 0.05); L.rotation.x = Math.PI / 2; prop.add(L); lens.push(L);
    v.part(prop, v.box, 0x14141a, 0.05, 0.05, 0.42, sx * 0.44, 0, -0.2, false);                              // temples
  }
  v.part(prop, v.box, 0x14141a, 0.12, 0.05, 0.05, 0, 0.04, 0.02, false);                                     // bridge
  // glow orbs in front of the lenses (additive, grow while charging)
  const orbs = [];
  for (const sx of [-1, 1]) {
    const o = new THREE.Mesh(v.sph, new THREE.MeshBasicMaterial({ color: 0x7dfcff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    o.position.set(sx * 0.23, 0, 0.16); o.scale.setScalar(0.001); prop.add(o); orbs.push(o);
  }
  g.userData.lens = lens; g.userData.orbs = orbs; g.userData.top = 1.6; g.userData.pipY = 0.3; g.userData.pipZ = 0.34;
  return g;
}

const COOL = new THREE.Color(0x39465c), HOT = new THREE.Color(0x7dfcff), WHITE = new THREE.Color(0xffffff), REST = new THREE.Color(0x6a2a34), tmp = new THREE.Color();

// t.gS: ready | charge | hold | rest, t.gK: charge 0..1 (game.js)
export function animGlasses(v, grp, t, m, time, dt) {
  const u = grp.userData, k = t.gK || 0, S = t.gS || 'ready';
  m.fl = Math.max(0, (m.fl || 0) - dt);
  for (let i = 0; i < 2; i++) {
    const L = u.lens[i], o = u.orbs[i];
    if (m.fl > 0) tmp.copy(WHITE);
    else if (S === 'charge' || S === 'hold') { tmp.copy(COOL).lerp(HOT, k); if (S === 'hold') tmp.lerp(WHITE, 0.5 + 0.5 * Math.sin(time * 30)); else tmp.lerp(WHITE, 0.25 * Math.sin(time * 40 * k) * k + 0.1); }
    else if (S === 'rest') tmp.copy(REST).lerp(COOL, Math.min(1, (t.gT || 0) / 4));
    else tmp.copy(COOL);
    L.material.color.copy(tmp);
    const sz = m.fl > 0 ? 0.42 : (S === 'charge' || S === 'hold') ? 0.05 + 0.3 * k + (S === 'hold' ? 0.04 * Math.sin(time * 36) : 0) : 0.001;
    o.scale.setScalar(Math.max(0.001, sz)); o.material.opacity = 0.55 + 0.4 * k;
  }
  // charging: sparks get sucked into the lenses; resting: it vents a little steam
  if ((S === 'charge' || S === 'hold') && Math.random() < dt * (14 + 40 * k)) {
    const a = grp.userData.prop.rotation.y, fx = Math.sin(a), fz = Math.cos(a), px = -fz, pz = fx, side = Math.random() < 0.5 ? -1 : 1;
    const ox = t.x + fx * 0.2 + px * 0.23 * side, oy = t.y + fz * 0.2 + pz * 0.23 * side;   // orb position in game coords
    v.glowBit(ox + (Math.random() - 0.5) * 1.2, 1.4 + (Math.random() - 0.5) * 1.2, oy + (Math.random() - 0.5) * 1.2, ox, 1.4, oy, 0.3 + Math.random() * 0.15, 0.06 + Math.random() * 0.04, Math.random() < 0.5 ? 0x7dfcff : 0xff7ae6);
  }
  if (S === 'rest' && Math.random() < dt * 4) v.puff(t.x, t.y, 1.4, 0xb8c0cc, 0.8, 0.6, 0.6);
}