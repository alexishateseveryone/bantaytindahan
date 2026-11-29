// Chocolate Bar skill model: a giant 3x3 chocolate bar that falls from the ceiling and stands as a fence. Every tile is one grid cell.
// Tiles on a free cell are tall fence blocks; tiles on top of an item are a thin chocolate shield slab resting on that item.
import * as THREE from 'three';

const CHOC = 0x6b3a22, CHOC_D = 0x4a2412, CHOC_L = 0x8a5030, FOIL = 0xd8d8e4, WRAP = 0xd4452a, GOLD = 0xffc83a;
const TALL = 0.95, SLAB = 0.3;

function makeTile(v, tall) {
  const t = new THREE.Group(), h = tall ? TALL : SLAB;
  const base = new THREE.Mesh(v.box, v.toon(CHOC)); base.scale.set(0.94, h, 0.94); base.position.y = h / 2; base.castShadow = true; base.receiveShadow = true; t.add(base);
  const rim = new THREE.Mesh(v.box, v.toon(CHOC_L)); rim.scale.set(0.96, 0.05, 0.96); rim.position.y = h - 0.02; rim.castShadow = false; t.add(rim);   // lighter bevelled top edge
  const pit = new THREE.Mesh(v.box, v.toon(CHOC_D)); pit.scale.set(0.62, 0.04, 0.62); pit.position.y = h + 0.0; pit.castShadow = false; t.add(pit);        // the pressed square on top
  const cracks = new THREE.Group(); cracks.visible = false;
  for (const [x, y, w, hh, r] of [[-0.1, h * 0.6, 0.05, h * 0.7, 0.35], [0.18, h * 0.45, 0.04, h * 0.5, -0.5], [0.0, h * 0.8, 0.28, 0.04, 0.2]]) {
    const c = new THREE.Mesh(v.box, v.toon(0x1c0c05)); c.scale.set(w, hh, 0.02); c.position.set(x, y, 0.48); c.rotation.z = r; c.castShadow = false; cracks.add(c);
  }
  t.add(cracks);
  return { g: t, base, cracks };
}

// opts.cells: 9 entries { i, j, y, item } (i, j = -1..1 offset from the middle, y = height of the item under that cell, item = an item stands there)
// opts.icon: a static, complete bar for the build-menu icon
export function makeChocoBar(v, opts = {}) {
  const g = new THREE.Group(), bar = new THREE.Group(); g.add(bar);
  const tiles = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const c = (opts.cells && opts.cells.find(k => k.i === i && k.j === j)) || { i, j, y: 0, item: false };
    const tile = makeTile(v, !c.item); tile.g.position.set(i, c.y, j); bar.add(tile.g);
    tiles.push({ i, j, item: !!c.item, ...tile });
  }
  // half-unwrapped: a foil sleeve with a red label around the front row, like a bar you just started eating
  const sleeve = new THREE.Group(); bar.add(sleeve);
  const foil = new THREE.Mesh(v.box, v.toon(FOIL)); foil.scale.set(3.0, 0.42, 1.0); foil.position.set(0, 0.21, 1); foil.castShadow = false; sleeve.add(foil);
  const label = new THREE.Mesh(v.box, v.toon(WRAP)); label.scale.set(3.02, 0.2, 1.02); label.position.set(0, 0.22, 1); label.castShadow = false; sleeve.add(label);
  const star = new THREE.Mesh(v.box, v.toon(GOLD)); star.scale.set(0.5, 0.12, 1.04); star.position.set(0, 0.22, 1); star.castShadow = false; sleeve.add(star);
  const sleeveTile = tiles.filter(t => t.j === 1 && t.item);   // a slab on an item has no room for the sleeve
  if (sleeveTile.length) sleeve.visible = sleeveTile.length < 3;
  if (opts.icon) { g.userData = { bar, tiles, sleeve, marker: new THREE.Group(), markMat: new THREE.MeshBasicMaterial() }; return g; }
  // 3x3 landing zone, only while it is still on its way
  const markMat = new THREE.MeshBasicMaterial({ color: 0xc98a5a, transparent: true, opacity: 0.8 });
  const marker = new THREE.Group();
  for (const [sx, sz, x, z] of [[3, 0.07, 0, -1.5], [3, 0.07, 0, 1.5], [0.07, 3, -1.5, 0], [0.07, 3, 1.5, 0]]) {
    const m = new THREE.Mesh(v.box, markMat); m.scale.set(sx, 0.02, sz); m.position.set(x, 0.07, z); m.castShadow = false; marker.add(m);
  }
  g.add(marker);
  g.userData = { bar, tiles, sleeve, marker, markMat };
  return g;
}

// s.t counts down from def.fuse while it falls; once landed s.h counts down from def.hold (the fence stands)
export function animChocoBar(g, s, time, v, def) {
  const u = g.userData, game = v.game;
  u.markMat.opacity = 0.4 + 0.4 * Math.sin(time * 14);
  u.marker.visible = !s.landed;
  if (!s.landed) {
    const k = Math.max(0, Math.min(1, (def.fuse - s.t) / def.fuse));
    u.bar.position.y = (1 - k * k) * 6.5;
    u.bar.rotation.set(Math.sin(time * 6) * 0.12 * (1 - k), time * 2.4 * (1 - k), Math.cos(time * 4) * 0.12 * (1 - k));
    u.bar.scale.set(1, 1, 1);
    return;
  }
  const age = Math.max(0, def.hold - s.h);
  const sq = age < 0.25 ? Math.sin(age / 0.25 * Math.PI) : 0;               // landing squash
  const warn = s.h < 1.3 ? (Math.floor(time * 14) % 2 ? 1 : 0) : 0;         // about to break: flickers
  u.bar.position.y = 0; u.bar.rotation.set(0, 0, 0);
  u.bar.scale.set(1 + 0.08 * sq, 1 - 0.14 * sq, 1 + 0.08 * sq);
  const walls = s.walls || [];
  for (const t of u.tiles) {
    let vis = true, frac = 1, hit = 0;
    if (!t.item) {
      const w = walls.find(o => o.x === s.x + t.i && o.y === s.y + t.j);
      vis = !!w && (!game || game.shelves.includes(w));                    // a smashed fence piece is gone
      if (w) { frac = Math.max(0, w.hp / w.maxhp); hit = w.hit > 0 ? 1 : 0; }
    }
    t.g.visible = vis && !(warn && s.h < 1.3 && (t.i + t.j) % 2);
    t.cracks.visible = !t.item && frac < 0.6;
    t.g.position.x = t.i + (hit ? (Math.random() - 0.5) * 0.06 : 0); t.g.position.z = t.j + (hit ? (Math.random() - 0.5) * 0.06 : 0);
    t.g.rotation.z = frac < 0.35 ? Math.sin(time * 9 + t.i) * 0.03 : 0;
  }
}