// Runner: purple hoodie and mask, fast and fragile. Loves to dash.
import { buildHumanoid } from './humanoid.js';
export function makeRunner(v, e) {
  return buildHumanoid(v, e, { shirt: 0x6a4cff, hood: 0x6a4cff, head: 0x4331b8 });
}
