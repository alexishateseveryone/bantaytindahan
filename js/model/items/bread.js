// Bread Station: a wooden bakery counter with a glass-fronted loaf case. When a burglar gets close, 5 giant loaves
// rise out of it and orbit the machine (the game drives the orbit; animBread just places the loaves).
import * as THREE from 'three';

export function makeLoaf(v, big = 1) {
  const g = new THREE.Group(), s = big;
  v.part(g, v.sph, 0xc9822e, 0.34 * s, 0.17 * s, 0.19 * s, 0, 0, 0);                 // body
  v.part(g, v.sph, 0xe6a64c, 0.30 * s, 0.11 * s, 0.16 * s, 0, 0.07 * s, 0, false);   // lighter crust on top
  for (const x of [-0.12, 0, 0.12]) { const c = v.part(g, v.box, 0xf7dca0, 0.035 * s, 0.025 * s, 0.17 * s, x * s, 0.14 * s, 0, false); c.rotation.y = 0.5; }   // score marks
  return g;
}

export function makeBread(v, t) {
  const g = new THREE.Group(); g.position.set(0, 0, 0);
  const wood = 0xa0703f, dark = 0x6b4526;
  v.part(g, v.box, dark, 0.86, 0.1, 0.86, 0, 0.05, 0);                       // plinth
  v.part(g, v.box, wood, 0.8, 0.5, 0.8, 0, 0.35, 0);                         // counter body
  v.part(g, v.box, 0xc08a50, 0.84, 0.05, 0.84, 0, 0.62, 0);                  // counter top
  for (const x of [-0.34, 0.34]) for (const z of [-0.34, 0.34]) v.part(g, v.box, dark, 0.06, 0.62, 0.06, x, 0.93, z);   // glass case posts
  v.part(g, v.box, 0xcfeaf2, 0.7, 0.55, 0.7, 0, 0.93, 0, false).material = new THREE.MeshBasicMaterial({ color: 0xcfeaf2, transparent: true, opacity: 0.28, depthWrite: false });
  v.part(g, v.box, dark, 0.8, 0.06, 0.8, 0, 1.24, 0);                        // case roof
  const aw = v.part(g, v.box, 0xd9473f, 0.86, 0.08, 0.3, 0, 1.17, 0.5); aw.rotation.x = 0.4;   // striped awning
  const aw2 = v.part(g, v.box, 0xffffff, 0.2, 0.082, 0.3, -0.18, 1.17, 0.5); aw2.rotation.x = 0.4;
  const aw3 = v.part(g, v.box, 0xffffff, 0.2, 0.082, 0.3, 0.18, 1.17, 0.5); aw3.rotation.x = 0.4;
  for (const [x, z, r] of [[-0.17, -0.1, 0.2], [0.17, 0.05, -0.3], [0, 0.22, 0.1]]) { const l = makeLoaf(v, 0.8); l.position.set(x, 0.74, z); l.rotation.y = r; g.add(l); }   // loaves resting inside the case
  g.userData.top = 1.4; g.userData.pipY = 0.3; g.userData.pipZ = 0.43;
  // the 5 orbiting loaves (hidden until a burglar comes near)
  const orbit = new THREE.Group(); g.add(orbit); g.userData.orbit = orbit;
  g.userData.loaves = [];
  for (let i = 0; i < 5; i++) { const l = makeLoaf(v, 1.25); l.visible = false; orbit.add(l); g.userData.loaves.push(l); }
  return g;
}

// t = the tower state from game.js (bK summon 0..1, bA orbit angle, bR orbit radius). Positions are in WORLD axes, so
// they are rotated back into the (possibly turned) machine's local space.
export function animBread(v, grp, t, m, time, dt) {
  const u = grp.userData, k = t.bK || 0, th = grp.rotation.y, c = Math.cos(th), s = Math.sin(th), n = u.loaves.length;
  const ease = k * k * (3 - 2 * k);
  for (let i = 0; i < n; i++) {
    const L = u.loaves[i];
    if (k <= 0.001) { L.visible = false; continue; }
    L.visible = true;
    const a = (t.bA || 0) + i * Math.PI * 2 / n, wxo = Math.cos(a) * (t.bR || 0), wzo = Math.sin(a) * (t.bR || 0);
    L.position.set(wxo * c - wzo * s, 0.35 + ease * 0.4 + Math.sin(time * 5 + i * 1.7) * 0.05, wxo * s + wzo * c);
    L.rotation.y = -(a + Math.PI / 2) - th + time * 3;   // tumbling as it flies
    L.rotation.z = Math.sin(time * 6 + i) * 0.35;
    L.scale.setScalar(0.25 + 0.75 * ease);
    if (k > 0.6 && Math.random() < dt * 5) v.burst(t.x + Math.cos(a) * t.bR, t.y + Math.sin(a) * t.bR, 0.75, Math.random() < 0.5 ? 0xe6a64c : 0xf7dca0, 1, 0.8, 0.5);   // crumbs
  }
}