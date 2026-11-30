// 3. Riding in Tandem: the regular motorbike model, 1.4x bigger, with a second robber on the back seat and a loot bag.
// Behaviour (drive in through the door, park, roam in any direction, spin) lives in game.js.
import * as THREE from 'three';
import { makeMoto } from './moto.js';
import { geos } from './humanoid.js';
export function makeMotoDuo(v, e) {
  const g = makeMoto(v, e), u = g.userData, b = u.body, G = geos();
  b.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(b), top = bb.max.y, back = bb.min.z;
  const pz = back + (bb.max.z - bb.min.z) * 0.2;                       // behind the driver (bike faces +z)
  v.part(b, G.torso, 0xd62828, 0.28, 0.24, 0.2, 0, top - 0.45, pz);     // body
  v.part(b, G.head, 0xf1c9a0, 0.34, 0.3, 0.3, 0, top - 0.2, pz);        // head
  v.part(b, G.head, 0x111118, 0.37, 0.24, 0.33, 0, top - 0.1, pz - 0.01); // helmet
  v.part(b, G.box, 0xffcf4a, 0.32, 0.12, 0.18, 0, top - 0.65, pz - 0.18, false);   // loot bag
  v.part(b, G.box, 0xd62828, 0.05, 0.05, 0.9, 0, 0.34, 0, false);       // racing stripe
  b.scale.multiplyScalar(1.4);
  u.big = Math.max(u.big || 1, 1.4);
  if (u.bar && u.bar.position.y < 1.5) u.bar.position.y = 1.5;
  return g;
}
