// Tambay: the neighbourhood loiterer. Big and slow, sando + blue pants, backwards green cap, a towel over the shoulder, a chill face.
import { buildHumanoid, geos } from './humanoid.js';
export function makeTambay(v, e) {
  return buildHumanoid(v, e, {
    shirt: 0xe9e4d6, bare: true, big: 1.18, pants: 0x2f5d8c, shoe: 0xd8d3c4, angry: false,
    hair: { style: 2, color: 0x241a12 }, hat: { type: 2, color: 0x2e7d32 },
    torso: b => {
      v.part(b, geos().rbox, 0xf2f2f2, 0.12, 0.05, 0.25, -0.14, 0.4, 0, false);    // towel over the shoulder
      v.part(b, geos().rbox, 0xd9534f, 0.12, 0.012, 0.253, -0.14, 0.4, 0, false);   // towel stripe
    },
  });
}