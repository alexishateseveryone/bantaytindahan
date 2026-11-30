// Jacket: thick padded puffer jacket. Immune to slow and freeze.
import { buildHumanoid, lootBag, geos } from './humanoid.js';
export function makeJacket(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0x3d6b4f, big: 1.1, hair: { style: 0, color: 0x6b4a2a }, hat: { type: 1, color: 0x2c5039, rim: 0x3d6b4f },
    torso: b => {
      v.part(b, v.box, 0x3d6b4f, 0.36, 0.27, 0.28, 0, 0.3, 0);
      for (let i = 0; i < 3; i++) v.part(b, v.box, 0x2c5039, 0.365, 0.03, 0.285, 0, 0.22 + i * 0.08, 0, false);
      v.part(b, geos().head, 0x2c5039, 0.32, 0.1, 0.28, 0, 0.42, 0, false);                               // fat collar
      v.part(b, v.box, 0x9fe3ff, 0.05, 0.05, 0.02, 0, 0.36, 0.145, false);                                // frosty zip pull
      lootBag(v, b);
    },
  });
}
