// 4. Door Robber: black hard hat, dark work jacket with orange reflective bands, knee pads, boots,
// a hooked green-tipped crowbar and a riveted steel vault-door shield with a winged keyhole lock.
// userData.door is the shield; the view hides it when it breaks and lifts it for the floor slam.
import { buildHumanoid, geos } from './humanoid.js';
import * as THREE from 'three';
export function makeDoorRobber(v, e) {
  let door = null;
  const G = geos();
  const g = buildHumanoid(v, e, {
    shirt: 0x2b2d33, pants: 0x4a4636, shoe: 0x5a4330, skin: 0xe2ae86,
    big: 1.6, hair: { style: 0, color: 0x1c1410 }, hatGear: true,
    legs: legs => {
      for (const pv of legs) {
        const k = pv.userData.knee;                                                                       // bends with the leg
        v.part(k, G.rbox, 0x1d1e23, 0.105, 0.065, 0.115, 0, 0, 0.012, false);                             // knee pad
        v.part(k, G.rbox, 0x4a3a2a, 0.108, 0.05, 0.11, 0, -0.035, 0.005, false);                          // boot shaft
      }
    },
    torso: b => {
      // open black jacket over a charcoal shirt, orange/cream reflective bands on the sleeves
      v.part(b, G.rbox, 0x1b1c21, 0.06, 0.25, 0.235, -0.12, 0.29, 0, false);                              // jacket front, left
      v.part(b, G.rbox, 0x1b1c21, 0.06, 0.25, 0.235, 0.12, 0.29, 0, false);                               // jacket front, right
      v.part(b, G.rbox, 0x1b1c21, 0.31, 0.04, 0.24, 0, 0.405, -0.005, false);                             // collar
      v.part(b, G.rbox, 0x15151a, 0.32, 0.03, 0.235, 0, 0.18, 0, false);                                  // belt
      v.part(b, v.box, 0xb9b4a3, 0.04, 0.025, 0.02, 0, 0.18, 0.12, false);                                // buckle
      v.part(b, G.rbox, 0xd9b44a, 0.05, 0.04, 0.02, 0.1, 0.36, 0.125, false);                             // little badge
      // hooked crowbar slung diagonally across his back, hook up by the left shoulder, glowing green tip
      const bar = new THREE.Group(); bar.position.set(0.06, 0.14, -0.15); bar.rotation.z = 0.5;
      v.part(bar, G.rbox, 0x6f757c, 0.03, 0.5, 0.03, 0, 0.25, 0, false);                                  // shaft
      v.part(bar, G.rbox, 0x6f757c, 0.12, 0.03, 0.03, -0.045, 0.5, 0, false);                             // hook neck, turned outward
      v.part(bar, G.rbox, 0x6f757c, 0.03, 0.09, 0.03, -0.09, 0.455, 0, false);
      v.part(bar, v.sph, 0x6dff7a, 0.05, 0.05, 0.05, -0.09, 0.4, 0, false);                               // glowing tip
      v.part(bar, G.rbox, 0x2b2d33, 0.05, 0.035, 0.05, 0, 0.12, 0, false);                                // straps holding it on
      v.part(bar, G.rbox, 0x2b2d33, 0.05, 0.035, 0.05, 0, 0.32, 0, false);
      b.add(bar);
      // shield: riveted steel door
      door = new THREE.Group(); door.position.set(0, 0.02, 0.3);
      v.part(door, v.box, 0x5d626a, 0.64, 1.0, 0.08, 0, 0.5, 0);                                          // outer plate / frame
      v.part(door, v.box, 0x848a93, 0.54, 0.9, 0.1, 0, 0.5, 0.01, false);                                 // face
      for (const x of [-0.25, 0.25]) for (const y of [0.1, 0.3, 0.5, 0.7, 0.9]) v.part(door, v.sph, 0xb7bcc4, 0.035, 0.035, 0.035, x, y, 0.065, false); // rivets
      v.part(door, v.box, 0x4b4f56, 0.5, 0.045, 0.11, 0, 0.5, 0.02, false);                               // seam
      v.part(door, v.box, 0x4b4f56, 0.18, 0.12, 0.12, -0.2, 0.3, 0.03, false);                            // latch block
      v.part(door, v.box, 0x3a3d43, 0.08, 0.05, 0.13, -0.2, 0.3, 0.04, false);
      v.part(door, v.box, 0x3a3d43, 0.18, 0.1, 0.12, 0.18, 0.28, 0.03, false);                            // lock casing
      v.part(door, v.box, 0xd9a441, 0.2, 0.05, 0.12, -0.12, 0.76, 0.04, false).rotation.z = 0.35;         // wings
      v.part(door, v.box, 0xd9a441, 0.2, 0.05, 0.12, 0.12, 0.76, 0.04, false).rotation.z = -0.35;
      v.part(door, v.sph, 0xe8b955, 0.15, 0.15, 0.06, 0, 0.74, 0.06, false);                              // medallion
      v.part(door, v.sph, 0x2b2b33, 0.05, 0.05, 0.05, 0, 0.76, 0.095, false);                             // keyhole
      v.part(door, v.box, 0x2b2b33, 0.03, 0.07, 0.05, 0, 0.71, 0.095, false);
      v.part(door, v.box, 0x2b2b33, 0.04, 0.14, 0.03, -0.3, 0.8, 0.0, false);                             // hinges
      v.part(door, v.box, 0x2b2b33, 0.04, 0.14, 0.03, -0.3, 0.2, 0.0, false);
      b.add(door);
    },
    headgear: b => {
      v.part(b, G.head, 0x2d2f35, 0.47, 0.34, 0.46, 0, 0.685, -0.03);                                     // black hard hat dome
      v.part(b, G.rbox, 0x2d2f35, 0.32, 0.025, 0.16, 0, 0.7, 0.25, false);                                // peak
      v.part(b, G.rbox, 0x1b1c21, 0.06, 0.04, 0.34, 0, 0.865, -0.03, false);                              // ridge
    },
    faceKey: 'freckles',                                                                                  // freckles are painted on the face texture
    facePaint: (x, at) => {
      x.fillStyle = 'rgba(160,90,55,0.8)';
      for (const s of [-1, 1]) for (const [du, vv] of [[0.095, 0.43], [0.125, 0.45], [0.07, 0.445], [0.11, 0.41], [0.14, 0.425]]) {
        const [px, py] = at(s * du, vv); x.beginPath(); x.arc(px, py, 3, 0, Math.PI * 2); x.fill();
      }
    },
  });
  g.userData.door = door;
  return g;
}