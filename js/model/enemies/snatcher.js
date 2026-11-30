// Snatcher: fast hit-and-run thief in a maroon hoodie and balaclava, carrying a stolen handbag.
import { buildHumanoid, geos, lootBag } from './humanoid.js';
export function makeSnatcher(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0x7a1f3d, hood: 0x7a1f3d, head: 0x15151c, angry: true, pants: 0x20202a, shoe: 0xf2f2f2,
    torso: b => {
      v.part(b, geos().rbox, 0xe86aa0, 0.11, 0.085, 0.045, 0.23, 0.2, 0.05, false);   // handbag
      v.part(b, geos().rbox, 0xb8487c, 0.07, 0.012, 0.05, 0.23, 0.245, 0.05, false);  // its flap
      lootBag(v, b);
    },
  });
}