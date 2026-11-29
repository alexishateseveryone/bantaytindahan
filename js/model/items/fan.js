// Electric Fan Bundle: a sale pallet with one big stand fan and two little table fans. Support item: it blows on the machines next to it.
import * as THREE from 'three';

function mkFan(v, parent, o) {
  const u = new THREE.Group(); u.position.set(o.x, 0.1, o.z); parent.add(u);
  const torus = (v.torus ||= new THREE.TorusGeometry(1, 0.07, 6, 18)), s = o.s;
  v.part(u, v.cyl, 0x2a2d3a, 0.17 * s, 0.04, 0.17 * s, 0, 0.02, 0);                         // round foot
  v.part(u, v.cyl, 0xcfd3dc, 0.028 * s, o.h, 0.028 * s, 0, 0.04 + o.h / 2, 0);              // pole
  const head = new THREE.Group(); head.position.set(0, 0.04 + o.h + 0.1 * s, 0); u.add(head);
  const R = 0.24 * s;
  v.part(head, torus, 0xdfe4ee, R, R, R, 0, 0, 0.03, false);                                // guard ring
  v.part(head, torus, 0xdfe4ee, R * 0.5, R * 0.5, R * 0.5, 0, 0, 0.03, false);
  v.part(head, v.cyl, 0x3a3f4f, 0.07 * s, 0.1 * s, 0.07 * s, 0, 0, -0.06 * s).rotation.x = Math.PI / 2;   // motor
  const blades = new THREE.Group(); blades.position.z = 0.01; head.add(blades);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group(); arm.rotation.z = i * Math.PI * 2 / 3; blades.add(arm);
    v.part(arm, v.box, o.color, 0.09 * s, 0.17 * s, 0.012, 0, 0.1 * s, 0, false);
  }
  v.part(blades, v.sph, 0xffffff, 0.035 * s, 0.035 * s, 0.035 * s, 0, 0, 0.01, false);       // hub
  return { head, blades, ph: o.ph };
}

export function makeFan(v, t) {
  const g = new THREE.Group();
  v.part(g, v.box, 0xb98b57, 0.92, 0.1, 0.92, 0, 0.05, 0);                                   // pallet
  v.part(g, v.box, 0xd6262b, 0.92, 0.09, 0.03, 0, 0.055, 0.46);                              // SALE strip
  for (let i = 0; i < 4; i++) v.part(g, v.box, 0xffffff, 0.1, 0.045, 0.035, -0.3 + i * 0.2, 0.055, 0.47, false);
  g.userData.fans = [
    mkFan(v, g, { x: 0, z: -0.15, s: 1, h: 0.6, color: 0x3a86ff, ph: 0 }),                   // the big stand fan
    mkFan(v, g, { x: -0.27, z: 0.22, s: 0.7, h: 0.1, color: 0xe0463e, ph: 2.1 }),            // two table fans
    mkFan(v, g, { x: 0.27, z: 0.22, s: 0.7, h: 0.1, color: 0xff9ec0, ph: 4.2 }),
  ];
  g.userData.top = 1.15; g.userData.pipY = 0.2; g.userData.pipZ = 0.5;
  return g;
}

// blades spin up and the heads turn to face whichever machine they just blew on (t.blowT / t.blowAng come from Game.fanBlow)
export function animFan(v, grp, t, m, time, dt) {
  const on = (t.blowT || 0) > 0 && !t.broken, fans = grp.userData.fans;
  m.fK = Math.max(0, Math.min(1, (m.fK || 0) + dt * (on ? 5 : -1.4)));
  const spin = t.broken ? 0 : 2 + 28 * m.fK;
  fans.forEach((f, i) => {
    f.blades.rotation.z -= dt * spin * (1 + i * 0.12);
    let target = Math.sin(time * 0.9 + f.ph) * 0.55;                                         // idle: slow oscillation
    if (on && t.blowAng !== undefined) target = t.blowAng - grp.rotation.y;
    const d = Math.atan2(Math.sin(target - f.head.rotation.y), Math.cos(target - f.head.rotation.y));
    f.head.rotation.y += d * Math.min(1, dt * 8);
  });
  if (on && Math.random() < dt * 16) v.burst(t.x + Math.sin(t.blowAng) * 0.5, t.y + Math.cos(t.blowAng) * 0.5, 0.85, 0xdff6ff, 1, 0.6, 0.6);   // wind streaks
}