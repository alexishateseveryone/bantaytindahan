// 1. Bomb Expert (was the "Mastermind"): wide manic eyes, messy black hair, grey prison stripes under an olive
// tactical vest, cables wound round his arms and a blinking bomb held to his chest. Lobs bombs and charges in.
import { buildHumanoid, stripes, geos } from './humanoid.js';
export function makeBombExpert(v, e) {
  const G = geos();
  return buildHumanoid(v, e, {
    shirt: 0x34343b, pants: 0x4a4a52, shoe: 0x17171c, skin: 0xe0a97c,
    big: 1.7, hair: { style: 0, color: 0x15151a }, hatGear: false, eyes: 'wide',                        // wide manic eyes, painted
    legs: legs => {
      for (const pv of legs) {
        const k = pv.userData.knee;
        v.part(pv, G.rbox, 0xc4c4c8, 0.108, 0.018, 0.113, 0, -0.025, 0, false);                           // prison-stripe trousers
        v.part(pv, G.rbox, 0xc4c4c8, 0.108, 0.018, 0.113, 0, -0.06, 0, false);
        v.part(k, G.rbox, 0xc4c4c8, 0.095, 0.018, 0.1, 0, -0.03, 0, false);
        v.part(k, G.rbox, 0x17171c, 0.108, 0.05, 0.11, 0, -0.035, 0.005, false);                          // boot shaft
      }
    },
    torso: b => {
      stripes(v, b, 0xc4c4c8, [0.21, 0.28, 0.35]);                                                        // prison stripes
      // olive vest with pouches
      v.part(b, G.rbox, 0x5a6140, 0.09, 0.24, 0.235, -0.105, 0.29, 0, false);
      v.part(b, G.rbox, 0x5a6140, 0.09, 0.24, 0.235, 0.105, 0.29, 0, false);
      v.part(b, G.rbox, 0x474c33, 0.07, 0.06, 0.04, -0.105, 0.22, 0.125, false);
      v.part(b, G.rbox, 0x474c33, 0.07, 0.06, 0.04, 0.105, 0.22, 0.125, false);
      v.part(b, G.rbox, 0x474c33, 0.06, 0.05, 0.04, -0.105, 0.32, 0.125, false);
      v.part(b, G.rbox, 0xd9b44a, 0.04, 0.04, 0.02, 0.2, 0.38, 0.0, false);                               // shoulder patch
      // the bomb: dark casing, red lights, dial, antenna
      v.part(b, G.rbox, 0x2b2b33, 0.2, 0.13, 0.08, 0, 0.3, 0.2, false);
      v.part(b, G.rbox, 0x44444e, 0.17, 0.1, 0.02, 0, 0.3, 0.245, false);
      for (let i = 0; i < 3; i++) v.part(b, v.sph, 0xff2b2b, 0.025, 0.025, 0.025, -0.06 + i * 0.03, 0.34, 0.26, false);
      v.part(b, v.sph, 0xe8e8ee, 0.05, 0.05, 0.03, 0.05, 0.28, 0.26, false);                              // dial
      v.part(b, G.rbox, 0x2b2b33, 0.015, 0.1, 0.015, -0.08, 0.4, 0.2, false);                             // antenna
      // cables looping round the torso
      v.part(b, G.rbox, 0x17171c, 0.33, 0.018, 0.24, 0, 0.26, 0, false);
      v.part(b, G.rbox, 0x17171c, 0.33, 0.018, 0.24, 0, 0.36, 0, false);
      v.part(b, G.rbox, 0xb52b2b, 0.012, 0.012, 0.2, -0.1, 0.3, 0.2, false).rotation.z = 0.6;             // red wire to the bomb
    },
  });
}
export const makeBoss = makeBombExpert;   // old name, kept so nothing else breaks