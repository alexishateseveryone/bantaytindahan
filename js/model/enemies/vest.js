// Vest: hi-vis vest, armored.
import { buildHumanoid, lootBag } from './humanoid.js';
export function makeVest(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0x2b2b3a, hair: { style: 2, color: 0x3a2a1a },
    torso: b => { v.part(b, v.box, 0xffa62b, 0.31, 0.24, 0.232, 0, 0.29, 0); v.part(b, v.box, 0xdcdcdc, 0.315, 0.04, 0.236, 0, 0.33, 0, false); lootBag(v, b); },
  });
}
