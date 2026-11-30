// Sneak: striped shirt, black beanie + loot bag. The basic burglar.
import { buildHumanoid, lootBag, stripes } from './humanoid.js';
export function makeSneak(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0x2b2b3a,
    hair: { style: 1, color: 0x2a1d12 }, hat: { type: 1, color: 0x15151c },
    torso: b => { stripes(v, b, 0xffffff, [0.22, 0.29, 0.36]); lootBag(v, b); },
  });
}
