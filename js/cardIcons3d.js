// 3D model icons for the tarot / permanent cards (three.js). Put this file next to tarot3d.js (js/cardIcons3d.js).
// Every card icon is a small low-poly model (boxes, cylinders, spheres, extruded shapes) lit with flat shading and drawn into a tiny
// 32x32 render target with NO antialiasing and NO outline, then shown on the card with nearest-neighbour filtering, so it is chunky pixel art.
// The emoji in game.js (card.icon) picks the model. Unknown emoji get a spinning gem, so a new card never shows an empty frame.
import * as THREE from 'three';

export const ICON_PX = 32;                                   // pixels of the icon render target
const RC = { common: '#b9b3a8', uncommon: '#3fcf8a', rare: '#4f8dff', epic: '#b45cff', legendary: '#ffa21f', perma: '#ff7ad9' };

// ---------- palette ----------
const K = {
  W: '#f6f1e4', G1: '#c9cfd8', G2: '#8c96aa', G3: '#555e72', RED: '#e24a3b', RED2: '#b32b2f', ORG: '#ff9b3d', YEL: '#ffd23f', GLD: '#e8b020', GLD2: '#b98310',
  GRN: '#45bd5f', GRN2: '#2a8c47', BLU: '#4a8fe6', BLU2: '#2d5fb8', SKY: '#9fe0f5', ICE: '#bfeaf7', PNK: '#ff7aa2', PUR: '#9b6bd6', BRN: '#a9763f', BRN2: '#6b4526',
  TAN: '#e6c58b', CRM: '#fff1d0', INK: '#2c2736', SKIN: '#f1c79f', STONE: '#9aa3b2', STONE2: '#6f7889',
};

// ---------- shared (never disposed) geometries, all with flat faces ----------
const GEO = new Map();
const flat = g => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
function geo(kind, a, b, c, d) {
  const key = kind + '|' + [a, b, c, d].map(v => (Array.isArray(v) ? v.join(',') : v)).join('|');
  let g = GEO.get(key); if (g) return g;
  if (kind === 'box') g = new THREE.BoxGeometry(1, 1, 1);
  else if (kind === 'cyl') g = flat(new THREE.CylinderGeometry(b, 1, 1, a, 1));          // a = sides, b = top radius (bottom radius is 1)
  else if (kind === 'sph') g = flat(new THREE.SphereGeometry(1, 8, 6));
  else if (kind === 'tor') g = flat(new THREE.TorusGeometry(a, b, c, d));                 // R, tube, radial segs, tubular segs
  else if (kind === 'poly') {                                                              // a = flat [x,y,x,y...], b = depth
    const s = new THREE.Shape(); s.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) s.lineTo(a[i], a[i + 1]); s.closePath();
    g = new THREE.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }); g.translate(0, 0, -b / 2);
  }
  GEO.set(key, g); return g;
}

// a tiny model kit: every part is a mesh with a flat-lit colour, positions are the part centres, sizes are full sizes
function kit() {
  const root = new THREE.Group(), mats = new Map();
  const mat = c => { let m = mats.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c }); mats.set(c, m); } return m; };
  const add = (g, c, x, y, z, sx, sy, sz, o) => {
    const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    if (o) m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
    ((o && o.p) || root).add(m); return m;
  };
  return {
    root, mats,
    grp: (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); (p || root).add(g); return g; },
    box: (c, x, y, z, w, h, d, o) => add(geo('box'), c, x, y, z, w, h, d, o),
    cyl: (c, x, y, z, r, h, o) => add(geo('cyl', (o && o.s) || 8, o && o.k !== undefined ? o.k : 1), c, x, y, z, r, h, r, o),   // o.k = top radius / bottom radius
    cone: (c, x, y, z, r, h, o) => add(geo('cyl', (o && o.s) || 8, 0), c, x, y, z, r, h, r, o),
    sph: (c, x, y, z, rx, ry, rz, o) => add(geo('sph'), c, x, y, z, rx, ry === undefined ? rx : ry, rz === undefined ? rx : rz, o),
    tor: (c, x, y, z, R, t, o) => add(geo('tor', R, t, (o && o.rs) || 5, (o && o.ts) || 10), c, x, y, z, 1, 1, 1, o),
    poly: (c, pts, d, x, y, z, o) => add(geo('poly', pts, d), c, x || 0, y || 0, z || 0, 1, 1, 1, o),
  };
}

const PI = Math.PI;
const r3 = v => Math.round(v * 1000) / 1000;
const STAR = (n, ro, ri, rot = PI / 2) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, r = i % 2 ? ri : ro; p.push(r3(Math.cos(a) * r), r3(Math.sin(a) * r)); } return p; };
const ARC = (cx, cy, r, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(r3(cx + Math.cos(a) * r), r3(cy + Math.sin(a) * r)); } return p; };
const SC = (pts, s, dx = 0, dy = 0) => pts.map((v, i) => r3(v * s + (i % 2 ? dy : dx)));

// ---------- the models (y up, front faces +z, everything fits roughly x:-0.85..0.85, y:-0.78..0.9) ----------
const M = {
  '🥫': b => {                                                                   // can
    b.cyl(K.RED, 0, 0, 0, .42, 1.3); b.cyl(K.W, 0, 0, 0, .45, .46); b.box(K.RED2, 0, 0, .46, .36, .1, .02);
    b.cyl(K.G1, 0, .66, 0, .44, .1); b.cyl(K.G1, 0, -.66, 0, .44, .1); b.cyl(K.G2, 0, .715, 0, .33, .03); b.box(K.G3, .1, .74, 0, .22, .04, .12);
  },
  '⚡': b => {                                                                    // lightning bolt
    b.poly(K.YEL, [.2, .88, -.42, .05, -.08, .05, -.26, -.8, .44, .17, .1, .17, .44, .88], .3);
    b.box(K.ORG, -.62, .62, 0, .12, .12, .12); b.box(K.ORG, .64, -.45, 0, .12, .12, .12); b.box(K.W, .62, .3, 0, .09, .09, .09);
  },
  '🔥': b => {                                                                    // fire
    const f = [0, .9, .22, .55, .4, .25, .5, -.1, .42, -.5, .2, -.75, -.2, -.75, -.42, -.5, -.5, -.1, -.38, .2, -.2, .35, -.1, .6];
    b.poly(K.RED, f, .26); b.poly(K.ORG, SC(f, .7, 0, -.14), .32); b.poly(K.YEL, SC(f, .4, 0, -.3), .38);
  },
  '🌶': b => {                                                                    // chili
    b.cyl(K.RED, 0, -.02, 0, .07, 1.5, { k: 4.2, rz: -.5 }); b.sph(K.RED2, -.36, -.64, 0, .1, .1, .1);
    b.sph(K.GRN, .36, .68, 0, .3, .14, .3, { rz: -.5 }); b.cyl(K.GRN2, .46, .86, 0, .08, .34, { rz: -.5 }); b.box('#ff8f7e', .1, .12, .26, .08, .5, .05, { rz: -.5 });
  },
  '🍅': b => {                                                                    // tomato
    b.sph(K.RED, 0, -.1, 0, .66, .55, .66); b.cyl(K.GRN, 0, .43, 0, .3, .1, { s: 5 }); b.cyl(K.GRN2, 0, .5, 0, .1, .1, { s: 5 }); b.box(K.GRN2, 0, .62, 0, .09, .22, .09);
    b.box('#ff8f7e', -.3, .05, .5, .12, .2, .06, { rz: .3 });
  },
  '🫧': b => {                                                                    // bubbles
    [[-.28, -.28, .44], [.38, .22, .32], [-.34, .5, .21], [.12, .72, .14], [.45, -.5, .18]].forEach(([x, y, r]) => { b.sph(K.SKY, x, y, 0, r); b.box(K.W, x - r * .35, y + r * .35, r * .8, r * .3, r * .3, r * .2); });
  },
  '🧊': b => {                                                                    // ice cubes
    b.box('#d6f3fb', -.3, -.3, 0, .8, .8, .8, { rx: .5, ry: .7 }); b.box('#bfeaf7', .42, .32, .1, .6, .6, .6, { rx: .6, ry: .9, rz: .2 }); b.box(K.W, -.32, .05, .25, .26, .09, .26, { rx: .5, ry: .7 });
    b.box(K.W, .35, .62, .25, .2, .08, .2, { rx: .6, ry: .9 });
  },
  '☕': b => {                                                                    // coffee cup
    b.cyl(K.G1, 0, -.6, 0, .72, .1); b.cyl(K.W, 0, -.12, 0, .44, .85, { k: 1.15 }); b.cyl(K.BRN2, 0, .32, 0, .47, .05);
    b.tor(K.W, .53, -.1, 0, .2, .08); b.box('#e6ecf5', -.1, .62, 0, .1, .2, .1); b.box('#e6ecf5', .1, .82, 0, .1, .2, .1);
  },
  '⏱': b => {                                                                    // stopwatch
    b.cyl(K.G1, 0, -.08, 0, .64, .3, { rx: PI / 2, s: 10 }); b.cyl(K.W, 0, -.08, .16, .52, .05, { rx: PI / 2, s: 10 });
    b.box(K.RED, .13, .08, .2, .07, .4, .04, { rz: -.55 }); b.box(K.G3, 0, -.08, .2, .1, .1, .04);
    [[0, .38], [0, -.54], [.46, -.08], [-.46, -.08]].forEach(([x, y]) => b.box(K.G2, x, y, .2, .08, .08, .03));
    b.cyl(K.G2, 0, .66, 0, .1, .2); b.cyl(K.RED, 0, .8, 0, .16, .1); b.box(K.G2, .52, .46, 0, .14, .14, .12, { rz: -.7 });
  },
  '🍴': b => {                                                                    // fork
    const g = b.grp(0, -.02, 0, 0, 0, .4);
    b.box(K.G1, 0, -.42, 0, .2, .85, .14, { p: g }); b.box(K.G2, 0, -.02, 0, .34, .2, .14, { p: g }); b.box(K.G1, 0, .2, 0, .86, .22, .14, { p: g });
    [-.33, 0, .33].forEach(x => b.box(K.W, x, .6, 0, .17, .62, .14, { p: g }));
  },
  '🌭': b => {                                                                    // hot dog
    b.cyl(K.TAN, 0, -.14, -.12, .34, 1.4, { rz: PI / 2 }); b.cyl('#c2452d', 0, .04, .1, .22, 1.7, { rz: PI / 2 });
    b.sph('#c2452d', -.85, .04, .1, .22); b.sph('#c2452d', .85, .04, .1, .22); b.cyl(K.TAN, 0, -.24, .3, .27, 1.3, { rz: PI / 2 });
    for (let i = 0; i < 6; i++) b.box(K.YEL, -.55 + i * .22, .26 + (i % 2) * .1, .12, .14, .1, .12);
  },
  '🟡': b => {                                                                    // mustard bottle
    b.cyl(K.YEL, 0, -.2, 0, .42, 1.0, { k: .9 }); b.cone(K.YEL, 0, .5, 0, .39, .32); b.cyl(K.RED, 0, .74, 0, .11, .2); b.cone(K.RED, 0, .88, 0, .11, .14);
    b.cyl(K.W, 0, -.2, 0, .45, .38, { k: .95 }); b.box(K.RED, 0, -.2, .45, .3, .08, .03);
  },
  '❄': b => {                                                                    // snowflake
    for (let i = 0; i < 3; i++) {
      const g = b.grp(0, 0, 0, 0, 0, i * PI / 3);
      b.box(K.ICE, 0, 0, 0, .15, 1.7, .15, { p: g });
      [-1, 1].forEach(s => { b.box(K.W, -.2, s * .55, 0, .1, .1, .1, { p: g, rz: .0 }); b.box(K.ICE, .17, s * .6, 0, .3, .09, .1, { p: g, rz: .7 }); b.box(K.ICE, -.17, s * .6, 0, .3, .09, .1, { p: g, rz: -.7 }); });
    }
    b.cyl(K.W, 0, 0, 0, .22, .2, { rx: PI / 2, s: 6 });
  },
  '🥛': b => {                                                                    // milk carton
    b.box(K.W, 0, -.1, 0, .66, .9, .66); b.box(K.BLU, 0, -.22, 0, .68, .34, .68); b.box(K.W, 0, -.22, .35, .3, .2, .02);
    b.poly(K.W, [-.33, 0, .33, 0, .33, .1, 0, .4, -.33, .1], .66, 0, .35, 0); b.box(K.BLU2, 0, .62, 0, .12, .16, .5);
  },
  '🍬': b => {                                                                    // wrapped candy
    b.sph(K.PNK, 0, 0, 0, .52, .44, .44); b.poly(K.W, [.4, 0, .86, .45, .86, -.45], .1); b.poly(K.W, [-.4, 0, -.86, .45, -.86, -.45], .1);
    b.poly(K.PNK, [.62, 0, .86, .22, .86, -.22], .14); b.poly(K.PNK, [-.62, 0, -.86, .22, -.86, -.22], .14);
    [-.25, 0, .25].forEach(x => b.box(K.W, x, 0, .43, .13, .5, .05, { rz: .3 })); b.box('#ff9bb8', -.2, .22, .4, .2, .1, .05);
  },
  '🍭': b => {                                                                    // lollipop
    b.cyl(K.W, 0, -.45, 0, .07, .9); b.cyl(K.PNK, 0, .28, 0, .6, .22, { rx: PI / 2, s: 12 });
    b.cyl(K.W, 0, .28, .12, .45, .04, { rx: PI / 2, s: 12 }); b.cyl(K.PNK, 0, .28, .14, .3, .04, { rx: PI / 2, s: 12 }); b.cyl(K.W, 0, .28, .16, .16, .04, { rx: PI / 2, s: 12 });
  },
  '🍾': b => {                                                                    // bottle
    const g = b.grp(0, 0, 0, 0, 0, -.18);
    b.cyl('#1f7a42', 0, -.2, 0, .36, .9, { p: g }); b.cyl('#1f7a42', 0, .32, 0, .2, .3, { p: g, k: .6 }); b.cyl('#1f7a42', 0, .55, 0, .12, .2, { p: g });
    b.cyl(K.RED, 0, .7, 0, .15, .12, { p: g }); b.cyl(K.CRM, 0, -.2, 0, .385, .4, { p: g });
    b.box(K.W, .5, .8, 0, .1, .1, .1); b.box(K.SKY, .7, .5, 0, .08, .08, .08); b.box(K.W, .35, .62, .1, .08, .08, .08);
  },
  '⛲': b => {                                                                    // fountain
    b.cyl(K.G1, 0, -.7, 0, .78, .18, { s: 10 }); b.cyl(K.SKY, 0, -.58, 0, .66, .07, { s: 10 }); b.cyl(K.G1, 0, -.22, 0, .13, .7);
    b.cyl(K.G1, 0, .15, 0, .36, .14, { k: 1.5 }); b.cyl(K.SKY, 0, .23, 0, .44, .04); b.cyl(K.SKY, 0, .5, 0, .06, .5, { k: .6 });
    [[-.22, .7], [.22, .7], [-.42, .4], [.42, .4], [-.55, .0], [.55, .0]].forEach(([x, y]) => b.sph(K.SKY, x, y, 0, .08));
  },
  '🥤': b => {                                                                    // soda cup
    b.cyl(K.RED, 0, -.15, 0, .38, .95, { k: 1.25 }); b.cyl(K.W, 0, -.1, 0, .43, .3, { k: 1.05 }); b.cyl(K.W, 0, .38, 0, .52, .1);
    b.cyl(K.G1, 0, .44, 0, .3, .08, { k: .8 }); b.cyl(K.YEL, .12, .78, 0, .05, .6, { rz: -.2 }); b.box(K.RED2, 0, -.1, .43, .12, .12, .02);
  },
  '🌀': b => {                                                                    // paper swirl
    for (let i = 0; i < 6; i++) b.box(i % 2 ? K.W : '#8fb4e8', Math.sin(i * 1.3) * (.3 - i * .03), .7 - i * .27, 0, 1.6 - i * .26, .22, .7 - i * .08, { ry: i * .3 });
    b.box('#8fb4e8', .3, -.78, .1, .2, .2, .2); b.box(K.W, -.7, .35, .5, .14, .14, .14); b.box(K.W, .75, -.2, .4, .14, .14, .14);
  },
  '💳': b => {                                                                    // credit card
    const g = b.grp(0, 0, 0, 0, 0, .22);
    b.box(K.BLU, 0, 0, 0, 1.6, 1.0, .1, { p: g }); b.box('#1e2a4a', 0, .27, .06, 1.6, .2, .03, { p: g }); b.box(K.YEL, -.5, -.05, .06, .32, .26, .03, { p: g });
    b.box(K.W, .1, -.3, .06, .8, .08, .03, { p: g }); b.box(K.W, -.2, -.42, .06, .4, .06, .03, { p: g });
  },
  '🏧': b => {                                                                    // ATM
    b.box(K.G2, 0, -.1, 0, 1.0, 1.55, .6); b.box(K.BLU, 0, .72, .05, 1.0, .18, .65); b.box('#1c3a2c', 0, .3, .31, .64, .44, .03); b.box('#6fe08a', 0, .3, .33, .5, .3, .02);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) b.box(K.W, -.2 + c * .2, -.12 - r * .18, .32, .13, .11, .04);
    b.box(K.INK, 0, -.55, .31, .55, .08, .04); b.box(K.GRN, 0, -.5, .35, .4, .1, .03);
  },
  '🍉': b => {                                                                    // watermelon slice
    const half = (r, a = 8) => [...ARC(0, .1, r, PI, 2 * PI, a)];
    b.poly(K.GRN2, half(.85), .36, 0, 0, 0); b.poly(K.W, half(.72), .4, 0, .0, 0); b.poly(K.RED, half(.62), .44, 0, .0, 0);
    [[-.3, -.15], [0, -.3], [.3, -.15], [-.12, -.05], [.14, -.05]].forEach(([x, y]) => b.box(K.INK, x, y + .1, .24, .08, .14, .04, { rz: .3 }));
  },
  '🗿': b => {                                                                    // moai statue
    b.box(K.STONE, 0, -.05, 0, .74, 1.45, .62); b.box(K.STONE2, 0, .38, .33, .72, .2, .14); b.box('#aab3c2', 0, 0, .36, .2, .62, .2);
    b.box(K.STONE2, -.2, .2, .33, .17, .1, .08); b.box(K.STONE2, .2, .2, .33, .17, .1, .08); b.box(K.STONE2, 0, -.4, .32, .42, .09, .1); b.box(K.STONE, 0, -.58, .32, .42, .26, .14);
    b.cyl('#b5533c', 0, .82, 0, .3, .22);
  },
  '🚰': b => {                                                                    // water cooler
    b.box(K.W, 0, -.28, 0, .8, 1.0, .6); b.cyl('#8fd8f2', 0, .53, 0, .37, .62, { k: .9 }); b.cyl(K.BLU, 0, .87, 0, .17, .06);
    b.box(K.BLU, -.15, -.06, .31, .14, .1, .1); b.box(K.RED, .15, -.06, .31, .14, .1, .1); b.box(K.G2, 0, -.5, .33, .5, .06, .12); b.box(K.G1, 0, -.28, .31, .5, .02, .02);
  },
  '💦': b => {                                                                    // water drops
    const drop = (x, y, s) => { b.sph(K.BLU, x, y, 0, .3 * s); b.cone(K.BLU, x, y + .38 * s, 0, .27 * s, .5 * s); b.box(K.W, x - .1 * s, y + .05 * s, .26 * s, .08 * s, .2 * s, .04); };
    drop(-.15, -.35, 1.15); drop(.5, .35, .8); drop(-.45, .45, .6);
  },
  '🍩': b => {                                                                    // donut
    const g = b.grp(0, 0, 0, -1.05, 0, 0);
    b.tor('#d9a066', 0, 0, 0, .5, .26, { p: g, rs: 6, ts: 12 }); b.tor(K.PNK, 0, 0, .1, .5, .24, { p: g, rs: 6, ts: 12 });
    [[.5, 0, K.W], [-.5, .1, K.YEL], [0, .5, K.SKY], [0, -.5, K.W], [.35, .35, K.YEL], [-.35, -.35, K.SKY], [-.35, .35, K.W], [.35, -.35, K.YEL]].forEach(([x, y, c]) => b.box(c, x, y, .34, .12, .06, .06, { p: g, rz: x + y }));
  },
  '🍯': b => {                                                                    // honey jar
    b.cyl('#e0a020', 0, -.12, 0, .52, .9); b.cyl(K.BRN2, 0, .45, 0, .45, .12); b.cyl(K.BRN, 0, .56, 0, .38, .12); b.cyl(K.CRM, 0, -.12, 0, .55, .42);
    b.box(K.GLD2, 0, -.12, .55, .34, .1, .02); b.box(K.YEL, .3, .3, .0, .1, .3, .1); b.sph(K.YEL, .3, .12, 0, .07);
  },
  '📦': b => {                                                                    // cardboard box
    b.box('#c89556', 0, -.12, 0, 1.3, 1.0, 1.0); b.box('#dba96b', -.32, .45, 0, .65, .1, 1.0, { rz: .2 }); b.box('#dba96b', .32, .45, 0, .65, .1, 1.0, { rz: -.2 });
    b.box('#f1e3b8', 0, -.1, .51, .26, 1.0, .02); b.box(K.W, .4, -.3, .51, .3, .22, .02); b.box('#f1e3b8', 0, .5, 0, .26, .02, 1.02);
  },
  '🥣': b => {                                                                    // cereal bowl
    b.cyl(K.BLU, 0, -.3, 0, .46, .6, { k: 1.5 }); b.cyl(K.W, 0, 0, 0, .66, .05); b.cyl(K.BLU2, 0, -.62, 0, .34, .08);
    [[-.25, .07], [.1, .1], [.3, .06], [-.05, .02]].forEach(([x, y], i) => b.tor(i % 2 ? K.ORG : K.YEL, x, .1 + y, (i - 1.5) * .12, .12, .06, { rx: -1.2 }));
    b.cyl(K.G1, .3, .35, 0, .04, .7, { rz: -.7 }); b.sph(K.G1, .6, .66, 0, .1, .06, .06, { rz: -.7 });
  },
  '🌾': b => {                                                                    // wheat
    b.cyl(K.TAN, 0, -.2, 0, .05, 1.2, { rz: -.05 }); b.cone(K.GLD, 0, .85, 0, .09, .2);
    for (let i = 0; i < 5; i++) { const y = .72 - i * .24; [-1, 1].forEach(s => b.sph(i % 2 ? K.GLD : K.YEL, s * .15, y, 0, .1, .16, .1, { rz: -s * .5 })); }
    b.box(K.GRN2, -.15, -.45, 0, .08, .6, .06, { rz: .5 });
  },
  '🧻': b => {                                                                    // toilet paper
    b.cyl(K.W, 0, .02, 0, .62, .85, { rx: PI / 2, s: 12 }); b.cyl(K.TAN, 0, .02, 0, .26, .87, { rx: PI / 2, s: 8 }); b.cyl(K.BRN2, 0, .02, 0, .17, .89, { rx: PI / 2, s: 8 });
    b.box(K.W, .35, -.65, .3, .45, .6, .04, { rz: -.1 }); b.box(K.G1, .35, -.9, .3, .45, .06, .05);
  },
  '📏': b => {                                                                    // ruler
    const g = b.grp(0, 0, 0, 0, 0, .75);
    b.box(K.YEL, 0, 0, 0, .5, 1.75, .1, { p: g });
    for (let i = 0; i < 9; i++) b.box(K.BRN2, -.2 + (i % 2 ? .04 : 0), -.75 + i * .19, .06, i % 2 ? .1 : .2, .05, .03, { p: g });
  },
  '🍜': b => {                                                                    // noodle bowl
    b.cyl(K.RED, 0, -.35, 0, .45, .6, { k: 1.55 }); b.cyl(K.ORG, 0, -.04, 0, .68, .04); b.cyl(K.W, 0, -.7, 0, .36, .08);
    [-.35, -.15, .05, .25, .4].forEach((x, i) => b.box(K.YEL, x, .08, (i % 2) * .1 - .05, .13, .16, .4));
    b.sph(K.W, -.15, .1, .2, .22, .16, .2); b.sph(K.YEL, -.15, .17, .26, .1);
    b.box(K.BRN, .35, .55, 0, .06, 1.1, .06, { rz: -.5 }); b.box(K.BRN, .5, .55, 0, .06, 1.1, .06, { rz: -.4 });
  },
  '🥚': b => {                                                                    // eggs in a nest
    b.sph('#f7ecd7', -.2, .12, 0, .46, .62, .46); b.sph('#d8a56b', .42, -.08, .1, .36, .5, .36);
    b.tor(K.BRN, 0, -.52, 0, .62, .13, { rx: PI / 2 - .35, rs: 5, ts: 12 }); b.box(K.W, -.36, .3, .4, .1, .22, .06);
  },
  '🔧': b => {                                                                    // wrench
    const g = b.grp(0, 0, 0, 0, 0, .75);
    b.box(K.G1, 0, -.32, 0, .28, 1.2, .18, { p: g }); b.cyl(K.G1, 0, -.9, 0, .22, .18, { rx: PI / 2, p: g });
    b.box(K.G1, 0, .38, 0, .8, .26, .18, { p: g }); b.box(K.G1, -.31, .66, 0, .2, .4, .18, { p: g }); b.box(K.G1, .31, .66, 0, .2, .4, .18, { p: g });
    b.box(K.G2, 0, -.32, .1, .08, .9, .03, { p: g });
  },
  '🛡': b => {                                                                    // shield
    b.poly(K.BLU2, [-.7, .85, .7, .85, .7, .1, 0, -.9, -.7, .1], .3); b.poly(K.BLU, [-.56, .72, .56, .72, .56, .14, 0, -.7, -.56, .14], .36);
    b.box(K.W, 0, .12, .2, .16, .8, .06); b.box(K.W, 0, .3, .2, .56, .16, .06);
  },
  '🪞': b => {                                                                    // hand mirror
    b.cyl('#c9a063', 0, .15, 0, .68, .18, { rx: PI / 2, s: 12 }); b.cyl(K.ICE, 0, .15, .1, .54, .06, { rx: PI / 2, s: 12 });
    b.box(K.W, -.2, .35, .15, .2, .08, .04, { rz: .8 }); b.box(K.W, -.05, .22, .15, .1, .08, .04, { rz: .8 });
    b.box('#c9a063', 0, -.72, 0, .18, .55, .14); b.sph(K.GLD2, 0, -.62, 0, .12);
  },
  '💵': b => {                                                                    // cash
    const g = b.grp(0, 0, 0, 0, 0, -.2); b.box('#2f8c4c', 0, 0, -.12, 1.6, .85, .08, { p: g });
    const h = b.grp(0, 0, .02, 0, 0, .12);
    b.box(K.GRN, 0, 0, 0, 1.6, .85, .1, { p: h }); b.box('#8fe0a0', 0, 0, .06, 1.38, .65, .03, { p: h }); b.cyl(K.GRN, 0, 0, .08, .24, .04, { rx: PI / 2, p: h, s: 10 });
    b.box(K.GRN2, -.58, .2, .08, .1, .1, .03, { p: h }); b.box(K.GRN2, .58, -.2, .08, .1, .1, .03, { p: h });
  },
  '🫙': b => {                                                                    // tip jar
    b.cyl(K.ICE, 0, -.05, 0, .5, 1.05); b.cyl(K.RED, 0, .62, 0, .52, .18); b.box(K.INK, 0, .72, .3, .34, .04, .02);
    [[-.2, -.62, 0], [.15, -.55, .1], [-.05, -.4, -.1], [.2, -.3, .1]].forEach(([x, y, z]) => b.cyl(K.YEL, x, y, z, .17, .06, { rx: PI / 2 - .3, s: 8 }));
    b.cyl(K.W, 0, .15, .5, .02, .02);
  },
  '📈': b => {                                                                    // chart going up
    [[-.6, .32], [-.2, .62], [.2, .98], [.6, 1.35]].forEach(([x, h], i) => b.box([K.GRN2, K.GRN, '#62d27c', '#8fe0a0'][i], x, -.78 + h / 2, 0, .3, h, .3));
    b.box(K.RED, -.1, .35, .2, 1.2, .1, .08, { rz: .55 }); b.poly(K.RED, [.36, .8, .8, .85, .58, .45], .08, 0, 0, .2);
  },
  '🛒': b => {                                                                    // shopping cart
    b.box(K.ORG, .05, .12, 0, 1.2, .62, .8); b.box(K.RED2, .05, .45, 0, 1.24, .08, .84);
    b.box(K.G2, -.7, .55, 0, .5, .08, .1, { rz: .3 }); b.box(K.G2, -.45, -.2, 0, .1, .7, .1, { rz: -.3 }); b.box(K.G2, .05, -.5, 0, 1.0, .08, .1);
    b.cyl(K.G3, -.35, -.7, .3, .15, .1, { rx: PI / 2 }); b.cyl(K.G3, .45, -.7, .3, .15, .1, { rx: PI / 2 }); b.cyl(K.G3, .45, -.7, -.3, .15, .1, { rx: PI / 2 });
  },
  '🔩': b => {                                                                    // bolt
    const g = b.grp(0, 0, 0, 0, 0, -.55);
    b.cyl(K.G1, 0, .5, 0, .46, .3, { s: 6, p: g }); b.cyl(K.G2, 0, -.2, 0, .22, 1.0, { p: g });
    [-.5, -.3, -.1, .1].forEach(y => b.cyl(K.G1, 0, y, 0, .25, .08, { p: g })); b.cyl(K.W, 0, .66, 0, .22, .04, { s: 6, p: g });
  },
  '⚠': b => {                                                                    // wet floor sign
    b.box(K.YEL, 0, 0, .22, .95, 1.55, .09, { rx: -.22 }); b.box('#e8b800', 0, 0, -.22, .95, 1.55, .09, { rx: .22 }); b.box(K.G2, 0, .8, 0, 1.0, .1, .2);
    b.box(K.INK, 0, .22, .3, .14, .5, .04, { rx: -.22 }); b.box(K.INK, 0, -.2, .27, .14, .14, .04, { rx: -.22 }); b.box(K.G3, 0, -.78, .2, .9, .08, .3);
  },
  '🎟': b => {                                                                    // ticket
    const g = b.grp(0, 0, 0, 0, 0, .3);
    b.box(K.ORG, 0, 0, 0, 1.65, .95, .1, { p: g }); b.box(K.G1, .2, -.02, .06, .82, .46, .03, { p: g });
    [-.7, -.55, -.4].forEach(x => b.box(K.W, x, .22, .06, .08, .26, .03, { p: g })); b.box(K.W, -.5, -.25, .06, .4, .07, .03, { p: g });
    b.box(K.RED, .05, -.02, .09, .12, .12, .03, { p: g }); b.box(K.RED, .38, -.02, .09, .12, .12, .03, { p: g });
  },
  '⏫': b => {                                                                    // double chevron up
    const c = [-.75, .05, 0, .72, .75, .05, .75, -.2, 0, .47, -.75, -.2];
    b.poly(K.GRN, SC(c, 1, 0, .2), .34); b.poly('#62d27c', SC(c, 1, 0, -.4), .34);
  },
  '🎯': b => {                                                                    // target + dart
    [[.78, K.RED, .1], [.6, K.W, .13], [.44, K.RED, .16], [.28, K.W, .19], [.12, K.RED, .22]].forEach(([r, c, h]) => b.cyl(c, 0, 0, h / 2 - .05, r, h, { rx: PI / 2, s: 12 }));
    const g = b.grp(0, 0, .05, -.4, .4, 0);
    b.cyl(K.G2, 0, 0, .55, .04, .9, { rx: PI / 2, p: g }); b.box(K.YEL, 0, 0, 1.05, .3, .04, .2, { p: g }); b.box(K.YEL, 0, 0, 1.05, .04, .3, .2, { p: g });
  },
  '🧾': b => {                                                                    // receipt
    const z = [-.55, .85, .55, .85, .55, -.7]; for (let i = 0; i < 5; i++) z.push(.55 - i * .22 - .11, -.55, .55 - (i + 1) * .22, -.7);
    z.push(-.55, -.7);
    b.poly(K.W, z, .14);
    for (let i = 0; i < 5; i++) b.box(K.G1, -.05 - (i % 2) * .1, .62 - i * .2, .09, .8 - (i % 2) * .2, .08, .03);
    b.box(K.GRN, .1, -.32, .09, .5, .12, .03);
  },
  '🪟': b => {                                                                    // window
    b.box(K.BRN, 0, 0, 0, 1.35, 1.55, .2); [[-.3, .35], [.3, .35], [-.3, -.35], [.3, -.35]].forEach(([x, y]) => b.box(K.SKY, x, y, .11, .5, .6, .04));
    b.box('#d9f4fc', -.4, .5, .14, .12, .12, .03); b.box(K.BRN2, 0, -.8, .1, 1.5, .1, .35); b.box(K.RED, -.55, -.1, .14, .22, .9, .06);
  },
  '💂': b => {                                                                    // royal guard
    b.box(K.RED, 0, -.58, 0, 1.1, .5, .6); b.box(K.GLD, 0, -.58, .31, .12, .5, .02); b.sph(K.SKIN, 0, -.05, 0, .4, .42, .4);
    b.cyl('#3a3340', 0, .62, 0, .42, .75, { k: .95 }); b.box(K.GLD, 0, .22, .4, .5, .06, .04);
    b.box(K.INK, -.14, -.02, .38, .08, .1, .04); b.box(K.INK, .14, -.02, .38, .08, .1, .04); b.box(K.BRN2, 0, -.18, .4, .26, .07, .04);
  },
  '🥶': b => {                                                                    // frozen face
    b.sph('#7fc4f0', 0, -.05, 0, .68); b.box(K.W, -.2, .1, .6, .24, .22, .06); b.box(K.W, .2, .1, .6, .24, .22, .06);
    b.box(K.INK, -.2, .1, .64, .1, .1, .04); b.box(K.INK, .2, .1, .64, .1, .1, .04); b.box(K.W, 0, -.3, .62, .4, .08, .04); b.box(K.G1, -.12, -.4, .6, .08, .1, .04);
    [-.4, -.1, .2, .5].forEach((x, i) => b.cone(K.ICE, x, .75 + (i % 2) * .08, 0, .12, .3));
  },
  '🚿': b => {                                                                    // shower head
    b.box(K.G2, -.55, .75, 0, 1.0, .12, .14); b.box(K.G2, -.05, .6, 0, .12, .3, .14);
    b.cyl(K.G1, 0, .38, 0, .56, .22, { k: .85, s: 10 }); b.cyl(K.G2, 0, .26, 0, .5, .04, { s: 10 });
    [-.4, -.13, .13, .4].forEach((x, i) => b.box(K.SKY, x, -.2 - (i % 2) * .12, 0, .13, .6 - (i % 2) * .1, .13));
    [-.27, 0, .27].forEach((x, i) => b.box(K.W, x, -.62 - (i % 2) * .1, 0, .1, .12, .1));
  },
  '✂': b => {                                                                    // scissors
    [-1, 1].forEach(s => {
      b.box(K.G1, s * .22, .42, 0, .2, 1.0, .1, { rz: -s * .42 }); b.box(K.RED, -s * .2, -.38, 0, .17, .62, .12, { rz: -s * .42 }); b.tor(K.RED, -s * .46, -.64, 0, .25, .1, { rs: 5, ts: 10 });
    });
    b.cyl(K.YEL, 0, 0, .06, .1, .1, { rx: PI / 2 });
  },
  '🏷': b => {                                                                    // price tag
    const g = b.grp(0, 0, 0, 0, 0, .45);
    b.poly(K.ORG, [-.75, .45, .4, .45, .85, 0, .4, -.45, -.75, -.45], .22, 0, 0, 0, { p: g }); b.cyl(K.CRM, .45, 0, .12, .12, .05, { rx: PI / 2, s: 8, p: g });
    b.box(K.RED, -.2, .0, .12, .6, .14, .03, { p: g }); b.box(K.W, -.35, -.22, .12, .3, .08, .03, { p: g }); b.tor(K.G1, .62, .02, 0, .2, .04, { p: g });
  },
  '🏦': b => {                                                                    // bank
    b.poly(K.TAN, [-.85, .35, 0, .88, .85, .35], .6); b.box(K.W, 0, .45, .31, .2, .2, .02, { rz: PI / 4 });
    [-.6, -.2, .2, .6].forEach(x => b.cyl(K.W, x, -.2, 0, .13, .85, { s: 8 })); b.box(K.TAN, 0, .3, 0, 1.75, .12, .65); b.box(K.G1, 0, -.68, 0, 1.7, .12, .7); b.box(K.G2, 0, -.78, 0, 1.9, .1, .8);
  },
  '🤑': b => {                                                                    // money face
    b.sph(K.YEL, 0, 0, 0, .68); b.cyl(K.GRN, -.24, .17, .58, .17, .06, { rx: PI / 2, s: 8 }); b.cyl(K.GRN, .24, .17, .58, .17, .06, { rx: PI / 2, s: 8 });
    b.box(K.W, 0, -.22, .62, .55, .18, .05); b.box(K.PNK, .15, -.38, .62, .24, .14, .05); b.box(K.GRN, .5, -.5, .64, .55, .28, .05, { rz: -.4 }); b.box('#8fe0a0', .5, -.5, .67, .38, .16, .02, { rz: -.4 });
  },
  '👑': b => {                                                                    // crown
    b.poly(K.GLD, [-.78, -.4, .78, -.4, .84, .4, .42, .05, 0, .62, -.42, .05, -.84, .4], .34); b.box(K.GLD2, 0, -.3, .18, 1.5, .18, .04);
    b.sph(K.RED, -.84, .46, 0, .1); b.sph(K.RED, .84, .46, 0, .1); b.sph(K.BLU, 0, .68, 0, .1); b.box(K.BLU, 0, -.3, .21, .2, .12, .04); b.box(K.RED, -.45, -.3, .21, .14, .1, .04); b.box(K.RED, .45, -.3, .21, .14, .1, .04);
  },
  '🪙': b => {                                                                    // coins
    b.cyl(K.GLD2, -.25, .1, -.2, .62, .14, { rx: PI / 2, s: 12 });
    b.cyl(K.GLD, .1, -.05, 0, .66, .16, { rx: PI / 2, s: 12 }); b.cyl(K.YEL, .1, -.05, .09, .5, .04, { rx: PI / 2, s: 12 });
    b.poly(K.GLD, STAR(5, .26, .11), .05, .1, -.05, .13);
  },
  '🌙': b => {                                                                    // crescent moon
    const pts = [...ARC(0, 0, .8, 50 * PI / 180, 310 * PI / 180, 10), ...ARC(.45, 0, .616, 276 * PI / 180, 96 * PI / 180, 8)];
    b.poly('#ffe27a', pts, .32, -.1, 0, 0); b.poly(K.YEL, STAR(4, .15, .04), .1, .6, .5, .1); b.box(K.W, .55, -.5, 0, .1, .1, .1); b.box(K.W, .3, .1, 0, .08, .08, .08);
  },
  '🏆': b => {                                                                    // trophy
    b.cyl(K.GLD, 0, .3, 0, .36, .75, { k: 1.45 }); b.cyl(K.GLD2, 0, -.15, 0, .12, .3); b.cyl(K.GLD, 0, -.38, 0, .38, .12, { k: .75 }); b.box(K.BRN2, 0, -.64, 0, .8, .22, .5);
    b.tor(K.GLD, -.55, .35, 0, .2, .06); b.tor(K.GLD, .55, .35, 0, .2, .06); b.poly(K.W, STAR(5, .2, .09), .05, 0, .35, .42);
  },
  '🎉': b => {                                                                    // party popper
    b.cyl(K.ORG, -.18, -.2, 0, .12, 1.25, { k: 3.2, rz: -.75 }); b.cyl(K.PNK, -.05, -.07, 0, .2, .16, { k: 1.2, rz: -.75 }); b.cyl(K.W, -.4, -.42, 0, .1, .1, { rz: -.75, k: 1.2 });
    [[.4, .65, K.RED], [.7, .3, K.BLU], [.2, .85, K.YEL], [.78, .7, K.GRN], [.5, .45, K.PNK], [.0, .6, K.PUR]].forEach(([x, y, c], i) => b.box(c, x, y, i % 2 * .1, .13, .13, .06, { rz: i }));
  },
  '🧱': b => {                                                                    // brick wall
    b.box('#cfc7b8', 0, 0, -.05, 1.7, 1.2, .3);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const off = r % 2 ? .27 : 0, x = -.55 + c * .55 + off; if (x > .85) continue;
      b.box((r + c) % 2 ? '#c25a3c' : '#b0482f', x, -.42 + r * .42, .06, .5, .36, .36);
    }
  },
  '🔭': b => {                                                                    // telescope
    const g = b.grp(0, .12, 0, 0, 0, -.95);
    b.cyl(K.BLU, 0, -.3, 0, .27, .7, { p: g }); b.cyl(K.G1, 0, .3, 0, .22, .55, { p: g }); b.cyl(K.BLU2, 0, .7, 0, .3, .3, { p: g, k: 1.3 }); b.cyl(K.GLD, 0, 0, 0, .29, .08, { p: g });
    b.box(K.BRN, .02, -.55, 0, .1, .6, .1); b.box(K.BRN2, -.3, -.58, .1, .1, .5, .1, { rz: .4 }); b.box(K.BRN2, .3, -.58, .1, .1, .5, .1, { rz: -.4 });
  },
  '🍀': b => {                                                                    // four-leaf clover
    const h = [0, 0, .32, .28, .36, .55, .18, .68, 0, .5, -.18, .68, -.36, .55, -.32, .28];
    for (let i = 0; i < 4; i++) { const g = b.grp(0, .1, 0, 0, 0, i * PI / 2); b.poly(i % 2 ? K.GRN : '#62d27c', SC(h, 1.1), .24, 0, 0, i * .01, { p: g }); b.box(K.GRN2, 0, .45, .14, .05, .5, .04, { p: g }); }
    b.box(K.GRN2, .15, -.52, 0, .1, .6, .1, { rz: .3 });
  },
  '🧰': b => {                                                                    // toolbox
    b.box(K.RED, 0, -.2, 0, 1.5, .85, .66); b.box(K.RED2, 0, .28, 0, 1.54, .14, .7);
    b.box(K.G1, -.34, .55, 0, .07, .3, .07); b.box(K.G1, .34, .55, 0, .07, .3, .07); b.box(K.G1, 0, .7, 0, .75, .07, .07);
    b.box(K.YEL, 0, .15, .36, .28, .16, .04); b.box(K.G2, -.5, -.2, .34, .2, .5, .02); b.box(K.W, .35, -.25, .34, .5, .08, .02);
  },
  '💥': b => {                                                                    // explosion
    b.poly(K.RED, STAR(10, .9, .5), .26); b.poly(K.ORG, STAR(10, .68, .38, PI / 2 + .15), .32); b.poly(K.YEL, STAR(8, .42, .24, PI / 2 + .3), .38); b.box(K.W, 0, 0, .2, .16, .16, .06);
  },
};
const GEM = (b, c) => { b.cone(c, 0, .35, 0, .5, .6, { s: 6 }); b.cone(c, 0, -.25, 0, .5, .6, { s: 6, rx: PI }); b.cyl(c, 0, .05, 0, .5, .2, { s: 6 }); b.box(K.W, 0, .1, .5, .12, .3, .05); };
const norm = e => String(e || '').replace(/\uFE0F/g, '');
const MODELS = new Map(Object.entries(M).map(([k, v]) => [norm(k), v]));

export const hasCardIcon = emoji => MODELS.has(norm(emoji));
export function buildIconModel(emoji, tint) {      // -> THREE.Group (the model; the materials are owned by group.userData.mats)
  const b = kit(), fn = MODELS.get(norm(emoji)) || GEM;
  fn(b, tint || K.W);
  b.root.userData.mats = [...b.mats.values()];
  return b.root;
}

// ---------- the icon: a model on a little pedestal, turning slowly, drawn into a 32x32 render target ----------
const LIGHT_K = parseInt(THREE.REVISION, 10) >= 155 ? Math.PI : 1;   // newer three.js dropped the legacy x PI light scale
export function createCardIcon(emoji, rarity = 'common') {
  const col = RC[rarity] || RC.common;
  const rt = new THREE.WebGLRenderTarget(ICON_PX, ICON_PX, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  rt.texture.generateMipmaps = false;
  const scene = new THREE.Scene(), H = 1.1;
  const cam = new THREE.OrthographicCamera(-H, H, H, -H, 1.5, 10); cam.position.set(0, 1.35, 5); cam.lookAt(0, -0.02, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.62 * LIGHT_K));
  const sun = new THREE.DirectionalLight(0xffffff, 0.78 * LIGHT_K); sun.position.set(-2.2, 3.4, 4); scene.add(sun);
  // pedestal in the rarity colour
  const ped = new THREE.Group(), pm = [new THREE.MeshLambertMaterial({ color: new THREE.Color(col).multiplyScalar(0.7) }), new THREE.MeshLambertMaterial({ color: col })];
  const p1 = new THREE.Mesh(geo('cyl', 10, 1), pm[0]); p1.scale.set(.88, .1, .88); p1.position.y = -.92;
  const p2 = new THREE.Mesh(geo('cyl', 10, 1), pm[1]); p2.scale.set(.7, .07, .7); p2.position.y = -.85;
  ped.add(p1, p2); scene.add(ped);
  const pivot = new THREE.Group(), model = buildIconModel(emoji, col); pivot.add(model); scene.add(pivot);
  return {
    texture: rt.texture,
    render(renderer, t, hover = 0) {
      pivot.rotation.y = Math.sin(t * 0.9) * (0.6 + 0.5 * hover);
      pivot.position.y = Math.sin(t * 1.7) * 0.04 + hover * 0.03;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(prev);   // the stage's clear colour is already transparent
    },
    dispose() { rt.dispose(); pm.forEach(m => m.dispose()); (model.userData.mats || []).forEach(m => m.dispose()); },
  };
}