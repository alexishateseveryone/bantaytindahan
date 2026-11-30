// Gunner: small, fast, black beanie and red mask, a pistol in his hand. Summoned by the Gunslinger.
import { buildHumanoid, geos } from './humanoid.js';
export function makeGunner(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0x222831, big: 1, hair: { style: 0, color: 0x1a1a1a }, hat: { type: 1, color: 0x111118 },
    torso: b => {
      v.part(b, v.box, 0xd62828, 0.305, 0.04, 0.225, 0, 0.2, 0, false);                                   // ammo belt
      v.part(b, v.box, 0x2b2b33, 0.05, 0.07, 0.2, 0.2, 0.25, 0.12, false);                                // pistol
      v.part(b, v.box, 0x2b2b33, 0.05, 0.14, 0.05, 0.2, 0.2, 0.05, false);
      v.part(b, geos().head, 0xd62828, 0.36, 0.16, 0.3, 0, 0.5, 0.06, false);                             // red mask
    },
  });
}
