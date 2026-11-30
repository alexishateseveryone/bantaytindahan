// Bruiser: big, tanky, red cap. Dashes hit extra hard.
import { buildHumanoid } from './humanoid.js';
export function makeBruiser(v, e) {
  return buildHumanoid(v, e, { shirt: 0x4a3a2e, big: 1.3, hair: { style: 0, color: 0x2a1d12 }, hat: { type: 2, color: 0x7a1f1f } });
}
