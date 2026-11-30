// Pixelated 3D store thumbnails for the save-slot cards.
// One shared WebGL renderer draws a saved store (room size, counter, doors, shelves, machines) as a small isometric diorama,
// then copies the result into the card's own 2D canvas. The canvas is shown with image-rendering:pixelated, so it stays chunky.
import * as THREE from 'three';
import { ITEMS, ROOM_BASE, ROOM_STEP } from './game.js';

export const THUMB_W = 144, THUMB_H = 108;   // art pixels (4:3)
const AZ = Math.PI / 4, ELEV = 40 * Math.PI / 180;   // the same isometric angle the game uses
const DIR = new THREE.Vector3(Math.sin(AZ) * Math.cos(ELEV), Math.sin(ELEV), Math.cos(AZ) * Math.cos(ELEV));
const GOODS = [0xff5a5f, 0x4aa8ff, 0xffd23f];

let R = null, boxGeo = null;
const texCache = new Map();   // item id -> { src, t }
const matCache = new Map();   // flat shaded box materials, shared by every thumbnail

function init() {
  if (R) return R;
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(THUMB_W, THUMB_H, false); renderer.setClearColor(0x000000, 0);
  boxGeo = new THREE.BoxGeometry(1, 1, 1);
  R = { renderer, scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 120) };
  return R;
}

// every colour is shaded by hand per face (top bright, front lit, side dark): flat pixel-art lighting, no lights needed
const shade = (hex, k) => (Math.min(255, Math.round((hex >> 16 & 255) * k)) << 16) | (Math.min(255, Math.round((hex >> 8 & 255) * k)) << 8) | Math.min(255, Math.round((hex & 255) * k));
function mats(color, top = color) {
  const key = color + ':' + top;
  let m = matCache.get(key);
  if (!m) {
    const f = (c) => new THREE.MeshBasicMaterial({ color: c }), side = f(shade(color, 0.64)), front = f(shade(color, 0.84));
    m = [side, side, f(top), side, front, side];   // +x -x +y -y +z -z
    matCache.set(key, m);
  }
  return m;
}
function cube(g, m, w, h, d, x, y, z) {   // y = the bottom of the box
  const o = new THREE.Mesh(boxGeo, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); g.add(o); return o;
}

// a store with nothing built yet (the preview of an empty slot)
export function emptyStore() {
  return {
    room: 0, counterSide: 'top', doorSide: 'bottom', counterPos: 4,
    tills: [3, 4, 5].map(x => ({ x, y: 0 })), spawns: [2, 6].map(x => ({ x, y: 8, side: 'bottom' })),
    shelves: [], towers: [], traps: [],
  };
}

function build(s) {
  const n = ROOM_BASE + ROOM_STEP * (s.room || 0), o = (n - 1) / 2, wx = x => x - o, wz = y => y - o;
  const g = new THREE.Group(), own = [];
  const tills = s.tills || [], doors = s.spawns || [];
  const has = (list, x, y) => list.some(c => c.x === x && c.y === y);

  // floor: one pixel per tile, checkered; the counter cells are brown, the door cells light blue
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    c.fillStyle = has(tills, x, y) ? '#9a6a42' : has(doors, x, y) ? '#8fc7e6' : (x + y) & 1 ? '#f1ebdc' : '#e2dac5';
    c.fillRect(x, y, 1, 1);
  }
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.MeshBasicMaterial({ map: tex }), sd = new THREE.MeshBasicMaterial({ color: 0x8c8473 }), fr = new THREE.MeshBasicMaterial({ color: 0xa79f8c });
  own.push(tex, top, sd, fr);
  cube(g, [sd, sd, top, sd, fr, sd], n, 0.34, n, 0, -0.34, 0);

  // walls on the two far sides only (the near sides would hide the store); a gap where a door is
  const wall = mats(0xd8d2c4, 0x5b544a), t = 0.26, H = 1.0, edge = -n / 2 - t / 2;
  cube(g, wall, t, H, t, edge, 0, edge);
  for (let i = 0; i < n; i++) {
    if (!(doors.some(d => d.x === 0 && d.y === i))) cube(g, wall, t, H, 1, edge, 0, wz(i));
    if (!(doors.some(d => d.y === 0 && d.x === i))) cube(g, wall, 1, H, t, wx(i), 0, edge);
  }

  // counter: three till cells with a cash register in the middle
  const cm = mats(0x8b5a34, 0xd6a25f);
  tills.forEach((p, i) => {
    cube(g, cm, 0.92, 0.55, 0.92, wx(p.x), 0, wz(p.y));
    if (i === 1) cube(g, mats(0x2b2b33, 0x6fe3a8), 0.34, 0.26, 0.3, wx(p.x), 0.55, wz(p.y));
  });

  // shelves (and steel shelves, statues...): a coloured block per cell, plain shelves carry a little coloured stock
  for (const sh of s.shelves || []) {
    const def = ITEMS[sh.type || 'shelf'] || {}, col = def.color != null ? def.color : 0xa0703f;
    const h = sh.type === 'steel' ? 0.8 : sh.type === 'statue' ? 1.15 : 0.62;
    for (const [cx, cy] of sh.cells || [[sh.x, sh.y]]) {
      cube(g, mats(col, shade(col, 1.14)), 0.86, h, 0.86, wx(cx), 0, wz(cy));
      if (!sh.type) {
        const v = sh.v || 0;
        cube(g, mats(GOODS[v % 3]), 0.24, 0.2, 0.24, wx(cx) - 0.18, h, wz(cy) + 0.05);
        cube(g, mats(GOODS[(v + 1) % 3]), 0.24, 0.3, 0.24, wx(cx) + 0.18, h, wz(cy) - 0.05);
      }
    }
  }
  // mops and other traps: a small yellow bucket
  for (const tr of s.traps || []) cube(g, mats(0xf2c94c), 0.34, 0.34, 0.34, wx(tr.x), 0, wz(tr.y));

  // machines: their pixel icon standing on a soft shadow, a little bigger with every level
  for (const tw of s.towers || []) {
    if (tw.kind !== 'tower') continue;
    const px = wx(tw.x), pz = wz(tw.y), lvl = Math.max(1, tw.level || 1), size = 1.2 + 0.12 * (lvl - 1), ic = texCache.get(tw.type);
    const sm = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }); own.push(sm);
    const sh = new THREE.Mesh(boxGeo, sm); sh.scale.set(0.8, 0.01, 0.8); sh.position.set(px, 0.01, pz); g.add(sh);
    if (ic) {
      const m = new THREE.SpriteMaterial({ map: ic.t, alphaTest: 0.5 }); own.push(m);
      const sp = new THREE.Sprite(m); sp.scale.set(size, size, 1); sp.position.set(px, size / 2 + 0.03, pz); g.add(sp);
    } else {
      const col = (ITEMS[tw.type] && ITEMS[tw.type].color) || 0xd9534f;
      cube(g, mats(col, shade(col, 1.14)), 0.7, 0.9, 0.7, px, 0, pz);
    }
  }
  return { group: g, n, dispose: () => own.forEach(m => m.dispose()) };
}

// frame the whole room in the thumbnail (project its bounding box through the isometric camera)
function fit(cam, n) {
  const half = n / 2 + 0.3, v = new THREE.Vector3();
  cam.position.copy(DIR).multiplyScalar(40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const x of [-half, half]) for (const z of [-half, half]) for (const y of [-0.34, 1.3]) {
    v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
  }
  const aspect = THUMB_W / THUMB_H, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let hw = (x1 - x0) / 2 + 0.06, hh = (y1 - y0) / 2 + 0.06;
  if (hw / aspect > hh) hh = hw / aspect; else hw = hh * aspect;
  cam.left = cx - hw; cam.right = cx + hw; cam.top = cy + hh; cam.bottom = cy - hh; cam.updateProjectionMatrix();
}

// load the machine icons (data URLs from view.makeIcon) as textures; resolves when they are ready to be drawn
export function prepare(icons) {
  init();
  const jobs = [];
  for (const [id, src] of Object.entries(icons || {})) {
    if (!src || (texCache.get(id) && texCache.get(id).src === src)) continue;
    jobs.push(new Promise(ok => {
      const im = new Image();
      im.onload = () => {
        const t = new THREE.Texture(im); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
        if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
        t.needsUpdate = true; texCache.set(id, { src, t }); ok();
      };
      im.onerror = () => ok();
      im.src = src;
    }));
  }
  return Promise.all(jobs);
}

// draw one saved store (a Game.snapshot()) into a 2D canvas. Returns false if WebGL is not available.
export function drawStore(canvas, snap) {
  try {
    const r = init(), b = build(snap && snap.v === 3 ? snap : emptyStore());
    r.scene.add(b.group); fit(r.cam, b.n);
    r.renderer.render(r.scene, r.cam);
    canvas.width = THUMB_W; canvas.height = THUMB_H;
    const c = canvas.getContext('2d'); c.clearRect(0, 0, THUMB_W, THUMB_H); c.drawImage(r.renderer.domElement, 0, 0);
    r.scene.remove(b.group); b.dispose();
    return true;
  } catch (e) { console.warn('[slots] preview failed:', e); return false; }
}
