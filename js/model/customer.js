// Daytime shoppers: low-poly chibi boys. All geometry is shared (chibi.js); only colours and a few styles change.
import * as THREE from 'three';
import { S, geos, addLegs, addTorso, addArms, addHead, addHair, addHat } from './chibi.js';

const TOP = [0x4caf6a, 0xe86a6a, 0x4cc9f0, 0xffd166, 0xb388eb, 0xf4845f, 0x7a8fa6];
const SKIN = [0xf1c9a0, 0xd9a577, 0x8d5a3a, 0xffdcbc];
const HAIR = [0x6b4a2a, 0x2a1d12, 0x1a1a1a, 0xc98a3a, 0xe8d9a0, 0x8a3a2a];
const PANTS = [0x35507a, 0x4a4a58, 0x7a5a3a, 0x3a3a3a];
const HAT = [0x9a9aa6, 0xe86a6a, 0x4cc9f0, 0xffd166, 0x3a4a8a, 0xffffff];
const SHOE = [0xf2f2f2, 0x3a2a1a, 0xd94a4a];

export function makeCustomer(v, c) {
  const k = c.look, g = new THREE.Group(), body = new THREE.Group();
  g.add(body); g.userData.body = body;
  const top = TOP[k % 7], skin = SKIN[(k >> 3) % 4], hair = HAIR[(k >> 5) % 6], pants = PANTS[(k >> 8) % 4];
  const hatCol = HAT[(k >> 10) % 6], shoe = SHOE[(k >> 13) % 3];
  const style = (k >> 15) % 4, outfit = (k >> 17) % 3, hatType = [0, 0, 1, 2, 2][(k >> 19) % 5];

  g.userData.legs = addLegs(v, body, pants, shoe);
  addTorso(v, body, { top, outfit, bib: pants });
  g.userData.arms = addArms(v, body, top, skin, outfit === 1);
  addHead(v, body, { skin });
  addHair(v, body, { style, color: hair, hat: hatType > 0 });
  if (hatType) addHat(v, body, { type: hatType, color: hatCol, rim: hatType === 2 ? top : undefined });

  const bag = v.part(body, geos().box, 0xffffff, 0.12, 0.17, 0.1, 0.26, 0.2, 0.04, true); bag.visible = false;
  g.userData.bag = bag;
  body.scale.setScalar(S);
  return g;
}
