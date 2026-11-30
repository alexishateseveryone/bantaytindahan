// Molotov: orange hood, bottle in the hand and a rag poking out of it. Throws fire bombs, bursts into flames when it dies.
import * as THREE from 'three';
import { buildHumanoid, stripes } from './humanoid.js';
export function makeMolotov(v, e) {
  const g = buildHumanoid(v, e, {
    shirt: 0x5a2a1a, hood: 0xff7a1a, head: 0x7a2e12,
    torso: b => stripes(v, b, 0xffa62b, [0.2, 0.34]),                                                     // scorched hem
  });
  const b = g.userData.body;
  const bottle = new THREE.Group(); bottle.position.set(0.22, 0.2, 0.06); b.add(bottle);
  v.part(bottle, v.box, 0x3fae5b, 0.09, 0.16, 0.09, 0, 0, 0, false);
  v.part(bottle, v.box, 0x3fae5b, 0.04, 0.07, 0.04, 0, 0.11, 0, false);
  v.part(bottle, v.box, 0xffd23f, 0.03, 0.05, 0.03, 0, 0.17, 0, false);
  g.userData.bottle = bottle;
  return g;
}
