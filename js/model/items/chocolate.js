// Chocolate Shelf: an ordinary open-front shelf (like the store shelf) with chocolate bars stacked on every board.
// It only fires along its own row / column (see Game.chocoFire): a spike of chocolate pops out of every tile on the lane.
import * as THREE from 'three';

export function makeChoco(v, t) {
  const g = new THREE.Group();
  const frame = 0x6b3a22, back = 0x4a2816, board = 0xc08a50, gold = 0xe0b050;
  const wrap = [0xd6262b, 0x3a86ff, 0xe0b050, 0x7b3fa0, 0x2fb67a, 0x8a5230];      // bar wrappers
  v.part(g, v.box, 0x2a160b, 0.88, 0.1, 0.84, 0, 0.05, 0);                          // plinth
  v.part(g, v.box, back, 0.8, 1.1, 0.08, 0, 0.65, -0.36);                           // back panel
  v.part(g, v.box, frame, 0.09, 1.1, 0.8, -0.4, 0.65, 0);                           // sides
  v.part(g, v.box, frame, 0.09, 1.1, 0.8, 0.4, 0.65, 0);
  const tiers = [0.3, 0.62, 0.94];
  tiers.forEach((y, r) => {
    v.part(g, v.box, board, 0.72, 0.045, 0.76, 0, y, 0);                            // board
    const top = y + 0.0225;
    // two rows of flat stacks (front + middle) and a back row of bars standing up
    [[0.2, 3], [-0.02, 2]].forEach(([z, n], row) => {
      for (let i = 0; i < n; i++) {
        const x = n === 3 ? -0.22 + i * 0.22 : -0.11 + i * 0.22, h = 2 + ((i + r + row) % 2);
        for (let k = 0; k < h; k++) {
          const c = wrap[(i * 2 + r + row * 3 + k) % 6];
          const b = v.part(g, v.box, c, 0.2, 0.04, 0.12, x, top + 0.02 + k * 0.042, z);
          b.rotation.y = ((i + k + row) % 3 - 1) * 0.09;                            // a little untidy, like a real stack
          v.part(g, v.box, gold, 0.2, 0.045, 0.025, x, top + 0.02 + k * 0.042, z, false).rotation.y = b.rotation.y;   // foil band
        }
      }
    });
    for (let i = 0; i < 5; i++) {                                                   // bars standing along the back panel
      const b = v.part(g, v.box, wrap[(i + r * 2) % 6], 0.1, 0.19, 0.035, -0.28 + i * 0.14, top + 0.1, -0.28);
      b.rotation.x = -0.12;
      v.part(g, v.box, gold, 0.1, 0.03, 0.04, -0.28 + i * 0.14, top + 0.12, -0.275, false).rotation.x = -0.12;
    }
  });
  v.part(g, v.box, board, 0.8, 0.05, 0.84, 0, 1.2, 0);                              // top cap
  v.part(g, v.box, 0xd9a441, 0.62, 0.16, 0.05, 0, 1.31, -0.3);                      // small header sign
  v.glow(g, 0xfff0b0, 0.46, 0.04, 0.02, 0, 1.31, -0.27);
  g.userData.top = 1.4; g.userData.pipY = 0.2; g.userData.pipZ = 0.46;
  return g;
}