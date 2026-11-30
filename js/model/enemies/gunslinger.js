// 2. Gunslinger (the hold-up guy): spiky black hair, goatee, torn sleeveless shirt under a black tactical vest,
// bare arms, shorts, grey sneakers, an olive satchel on a strap and a pump shotgun. Shoots whatever blocks his way.
import { buildHumanoid, geos } from './humanoid.js';
export function makeGunslinger(v, e) {
  const G = geos(), SKIN = 0xc58b62;
  return buildHumanoid(v, e, {
    shirt: 0x55524f, pants: 0x1e1f24, shoe: 0x9a9688, skin: SKIN, bare: true,
    big: 1.6, hair: { style: 0, color: 0x15151a }, hatGear: false,
    faceKey: 'goatee',                                                                                    // goatee and jaw stubble are painted on the face texture
    facePaint: (x, at) => {
      const [jx, jy] = at(0, 0.35); x.fillStyle = 'rgba(21,21,26,0.2)';
      x.beginPath(); x.ellipse(jx, jy, 70, 26, 0, 0, Math.PI * 2); x.fill();
      const [gx, gy] = at(0, 0.335); x.fillStyle = '#15151a';
      x.beginPath(); x.ellipse(gx, gy, 13, 17, 0, 0, Math.PI * 2); x.fill();
    },
    legs: legs => {
      for (const pv of legs) {
        const k = pv.userData.knee;
        v.part(pv, G.rbox, 0x1e1f24, 0.112, 0.045, 0.115, 0, -0.035, 0, false);                           // shorts hem
        v.part(k, G.limb, SKIN, 0.092, 0.11, 0.097, 0, -0.012, 0, false);                                 // bare knee and shin
        v.part(k, G.rbox, 0xe8e4d8, 0.108, 0.018, 0.155, 0, -0.08, 0.028, false);                         // sneaker sole
      }
    },
    torso: b => {
      // tactical vest: two panels, collar, pockets
      v.part(b, G.rbox, 0x23282a, 0.095, 0.24, 0.235, -0.1, 0.29, 0, false);
      v.part(b, G.rbox, 0x23282a, 0.095, 0.24, 0.235, 0.1, 0.29, 0, false);
      v.part(b, G.rbox, 0x1a1e20, 0.06, 0.05, 0.1, -0.1, 0.42, -0.04, false);
      v.part(b, G.rbox, 0x1a1e20, 0.06, 0.05, 0.1, 0.1, 0.42, -0.04, false);
      v.part(b, G.rbox, 0x2f3638, 0.07, 0.06, 0.03, -0.1, 0.22, 0.12, false);                             // pockets
      v.part(b, G.rbox, 0x2f3638, 0.07, 0.06, 0.03, 0.1, 0.22, 0.12, false);
      v.part(b, G.rbox, 0x706c63, 0.14, 0.05, 0.225, 0, 0.16, 0, false);                                  // ragged shirt hem
      // satchel strap + olive pouch
      v.part(b, G.rbox, 0x3a2c1e, 0.035, 0.4, 0.235, -0.02, 0.29, 0, false).rotation.z = -0.55;
      v.part(b, G.rbox, 0x5b6048, 0.1, 0.1, 0.06, -0.22, 0.14, -0.04, false);
      v.part(b, G.rbox, 0x4a4f3a, 0.1, 0.03, 0.065, -0.22, 0.185, -0.04, false);                          // flap
      // pump shotgun
      v.part(b, v.box, 0x6a6e75, 0.05, 0.05, 0.6, 0.2, 0.3, 0.34, false);                                 // barrel
      v.part(b, v.box, 0x4b4f56, 0.035, 0.035, 0.5, 0.2, 0.255, 0.34, false);                             // magazine tube
      v.part(b, G.rbox, 0x7a4b2b, 0.07, 0.09, 0.2, 0.2, 0.28, 0.0, false);                                // stock
      v.part(b, G.rbox, 0x7a4b2b, 0.08, 0.06, 0.16, 0.2, 0.24, 0.3, false);                               // pump grip
      v.part(b, v.box, 0xd9d9de, 0.025, 0.025, 0.025, 0.2, 0.33, 0.64, false);                            // bead
    },
  });
}