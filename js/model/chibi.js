// Shared chibi body kit, smooth procedural meshes (no voxel boxes): rounded torso, tapered capsule limbs,
// ball head. Recoloured through v.toon. Used by customers AND enemies.
// Local space (before scale): feet y=0, hips 0.17, torso 0.17-0.41, head centre 0.6 (top ~0.79), face looks +z.
// Legs and arms are two-segment chains: pivot (hip/shoulder) -> userData.knee / userData.elbow group.
// The pivot's rotation.x is whatever your walk animation already sets; the knee/elbow bend is derived from it
// automatically every frame (set pivot.userData.autoBend = false to drive the joint yourself).
import * as THREE from 'three';

export const S = 1.15;               // overall body scale

// box with rounded edges and corners, unit size (scale it with v.part). r is the corner radius in unit coords.
function roundedBox(r = 0.28, seg = 8, waist = 1) {
  const geo = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = geo.attributes.position, v = new THREE.Vector3();
  const lim = 0.5 - r;
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const inner = new THREE.Vector3(Math.max(-lim, Math.min(lim, v.x)), Math.max(-lim, Math.min(lim, v.y)), Math.max(-lim, Math.min(lim, v.z)));
    const d = v.sub(inner); if (d.lengthSq() > 0) d.normalize().multiplyScalar(r);
    inner.add(d);
    if (waist !== 1 && inner.y < 0) { const f = 1 + (waist - 1) * (-inner.y / 0.5); inner.x *= f; inner.z *= f; }   // taper towards the waist
    p.setXYZ(i, inner.x, inner.y, inner.z);
  }
  geo.computeVertexNormals();
  return geo;
}
// tapered capsule, unit height 1 centred on y=0, radius 0.5 at full width (scale it with v.part)
function limb(rTop = 0.5, rBot = 0.42, seg = 16) {
  const pts = [], cap = 6, cy = 0.2, ry = 0.3;
  for (let i = 0; i <= cap; i++) { const a = -Math.PI / 2 + (i / cap) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * rBot), -cy + Math.sin(a) * ry)); }
  for (let i = 0; i <= cap; i++) { const a = (i / cap) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * rTop), cy + Math.sin(a) * ry)); }
  return new THREE.LatheGeometry(pts, seg);
}
// curved hair mass that wraps the back and sides of the head, with a ragged bottom edge (not a box)
function mane(taper, jag) {
  const geo = new THREE.CylinderGeometry(0.5, 0.5 * taper, 1, 24, 2, true, Math.PI - 2.0, 4.0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < -0.49) {                                   // bottom edge: uneven strands, pulled in a little
      const a = Math.atan2(p.getX(i), p.getZ(i)), j = (Math.sin(a * 6.5) * 0.5 + 0.5) * jag;
      p.setY(i, y - j); p.setX(i, p.getX(i) * (1 - j * 0.25)); p.setZ(i, p.getZ(i) * (1 - j * 0.25));
    } else if (Math.abs(y) < 0.01) {                   // middle ring bulges a touch for a rounder shape
      p.setX(i, p.getX(i) * 1.05); p.setZ(i, p.getZ(i) * 1.05);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
let _g = null;
export function geos() {
  if (_g) return _g;
  _g = {
    box: new THREE.BoxGeometry(1, 1, 1),                  // hard-edged, for props and hardware only
    rbox: roundedBox(0.28, 8),                            // soft clothing / gear panels
    torso: roundedBox(0.34, 10, 0.88),                    // rounded torso, narrower at the waist
    limb: limb(0.5, 0.42),                                // arm / leg segment
    head: new THREE.SphereGeometry(0.5, 24, 18),          // smooth ball: head, hair cap, hat dome, eyes, hands
    cone: new THREE.ConeGeometry(0.5, 1, 8),              // spikes, hair locks
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 22),     // brims, hat crowns
    maneS: mane(0.9, 0.3), maneM: mane(0.85, 0.4), maneL: mane(0.72, 0.35),
  };
  return _g;
}

const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };

// Derives the knee / elbow bend from the pivot's own swing, before its matrices are built each frame,
// so any existing walk animation that rotates legs[i] / arms[i] on x now bends the joint too.
function autoBend(pv, kind) {
  const base = THREE.Object3D.prototype.updateMatrixWorld;
  pv.updateMatrixWorld = function (force) {
    const k = this.userData[kind === 'leg' ? 'knee' : 'elbow'];
    if (k && this.userData.autoBend !== false) {
      const x = this.rotation.x;                       // + = limb swung back, - = swung forward
      k.rotation.x = kind === 'leg'
        ? 0.06 + Math.max(0, x) * 1.15 + Math.max(0, -x) * 0.2     // knee folds as the foot lifts behind
        : -(0.22 + Math.max(0, -x) * 0.7 + Math.max(0, x) * 0.15); // elbow stays soft, folds more on forward swing
    }
    base.call(this, force);
  };
}

export function addLegs(v, body, pants, shoe) {
  const g = geos(), legs = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(s * 0.06, 0.17, 0); body.add(pv);
    v.part(pv, g.limb, pants, 0.105, 0.1, 0.11, 0, -0.04, 0, true);                      // thigh
    const knee = new THREE.Group(); knee.position.y = -0.085; pv.add(knee);
    v.part(knee, g.head, pants, 0.09, 0.09, 0.095, 0, 0, 0, true);                       // knee ball hides the seam
    v.part(knee, g.limb, pants, 0.09, 0.085, 0.095, 0, -0.035, 0, true);                 // shin
    v.part(knee, g.rbox, shoe, 0.105, 0.055, 0.16, 0, -0.06, 0.028, true);               // shoe
    pv.userData.knee = knee; autoBend(pv, 'leg');
    legs.push(pv);
  }
  return legs;
}

// outfit: 0 hoodie (hood bulge behind the neck), 1 tee, 2 overalls, 3 plain top
export function addTorso(v, body, o) {
  const g = geos(), top = o.top, outfit = o.outfit || 0;
  v.part(body, g.torso, outfit === 2 ? 0xf2f2f2 : top, 0.3, 0.25, 0.22, 0, 0.29, 0, true);
  if (outfit === 0) {
    v.part(body, g.head, o.hood || top, 0.3, 0.13, 0.15, 0, 0.42, -0.09, false);
    if (o.pocket !== false) v.part(body, g.rbox, o.hood || top, 0.14, 0.06, 0.03, 0, 0.22, 0.112, false);
  } else if (outfit === 2) {
    const bib = o.bib || 0x35507a;
    v.part(body, g.rbox, bib, 0.27, 0.12, 0.222, 0, 0.23, 0.002, false);
    v.part(body, g.rbox, bib, 0.04, 0.15, 0.03, -0.07, 0.34, 0.108, false);
    v.part(body, g.rbox, bib, 0.04, 0.15, 0.03, 0.07, 0.34, 0.108, false);
  }
}

export function addArms(v, body, sleeve, skin, bare) {
  const g = geos(), arms = [], c = bare ? skin : sleeve;
  for (const s of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(s * 0.18, 0.37, 0); body.add(pv);
    v.part(pv, g.head, c, 0.085, 0.085, 0.085, 0, 0, 0, false);                          // shoulder ball
    v.part(pv, g.limb, c, 0.08, 0.095, 0.08, 0, -0.037, 0, false);                       // upper arm
    const elbow = new THREE.Group(); elbow.position.y = -0.08; pv.add(elbow);
    v.part(elbow, g.head, c, 0.072, 0.072, 0.072, 0, 0, 0, false);                       // elbow ball
    v.part(elbow, g.limb, c, 0.07, 0.085, 0.07, 0, -0.035, 0, false);                    // forearm
    v.part(elbow, g.head, skin, 0.08, 0.08, 0.08, 0, -0.085, 0, false);                  // hand
    pv.userData.elbow = elbow; autoBend(pv, 'arm');
    arms.push(pv);
  }
  return arms;
}

// The face is painted into a texture on the head ball: eyes, blush and any marks are colour, not meshes, and
// there is no mouth. Textures are cached per look, so many heads share one canvas.
// o: skin, mask (balaclava colour, skin eye-strip shows), visor (dark band instead of eyes), angry (slanted eyes,
//    no blush), eyes ('wide' = big white eyes with small pupils), key + paint(ctx, at, W) for extra marks
//    (freckles, stubble...) where at(du, v) maps a face offset (du across, v up the sphere) to canvas pixels.
const _faceTex = new Map();
function faceTexture(o, skin) {
  const key = [skin, o.mask, o.visor, o.angry ? 1 : 0, o.eyes || '', o.key || ''].join('|');
  if (_faceTex.has(key)) return _faceTex.get(key);
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), hex = n => '#' + n.toString(16).padStart(6, '0');
  const at = (du, vv) => [(0.25 + du) * W, (1 - vv) * H];     // the front of the face (+z) sits at u = 0.25 on a three.js sphere
  x.fillStyle = hex(o.mask || skin); x.fillRect(0, 0, W, H);
  if (o.visor) {
    const [ax, ay] = at(-0.2, 0.55), [bx, by] = at(0.2, 0.42);
    x.fillStyle = hex(o.visor); x.fillRect(ax, ay, bx - ax, by - ay);
  } else {
    if (o.mask) {                                                // skin strip across the eyes
      const [ax, ay] = at(-0.11, 0.53), [bx, by] = at(0.11, 0.44);
      x.fillStyle = hex(skin); x.beginPath(); x.roundRect ? x.roundRect(ax, ay, bx - ax, by - ay, 14) : x.rect(ax, ay, bx - ax, by - ay); x.fill();
    } else if (!o.angry) {                                       // soft blush
      for (const s of [-1, 1]) {
        const [cx, cy] = at(s * 0.12, 0.405), gr = x.createRadialGradient(cx, cy, 0, cx, cy, 26);
        gr.addColorStop(0, 'rgba(240,110,100,0.55)'); gr.addColorStop(1, 'rgba(240,110,100,0)');
        x.fillStyle = gr; x.fillRect(cx - 30, cy - 30, 60, 60);
      }
    }
    for (const s of [-1, 1]) {
      const [ex, ey] = at(s * (o.mask ? 0.066 : 0.079), 0.483);
      x.save(); x.translate(ex, ey);
      if (o.angry) x.rotate(s * 0.35);                           // outer ends up, inner ends down
      // flat dark eyes: one solid oval, no shine, no white, no outline ('wide' just makes it bigger)
      x.fillStyle = '#15151c'; x.beginPath(); x.ellipse(0, 0, o.eyes === 'wide' ? 15 : 12, o.eyes === 'wide' ? 25 : 21, 0, 0, Math.PI * 2); x.fill();
      x.restore();
    }
  }
  if (o.paint) o.paint(x, at, W);
  const tex = new THREE.CanvasTexture(cv);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace; else tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  _faceTex.set(key, tex);
  return tex;
}

export function addHead(v, body, o) {
  const g = geos(), skin = o.skin || 0xf1c9a0;
  const mat = v.toon(0xffffff).clone(); mat.map = faceTexture(o, skin); mat.needsUpdate = true;
  const head = new THREE.Mesh(g.head, mat); head.scale.set(0.42, 0.38, 0.4); head.position.set(0, 0.6, 0); head.castShadow = true;
  body.add(head);
  if (!o.mask && !o.visor) for (const s of [-1, 1]) v.part(body, g.head, skin, 0.07, 0.09, 0.05, s * 0.205, 0.59, 0, false);   // ears
}

// hair styles (shared custom meshes, recoloured): 0 spiky, 1 quiff, 2 bob, 3 long. With a hat only back/side hair shows.
export function addHair(v, body, o) {
  const g = geos(), c = o.color, hat = !!o.hat;
  const P = (geom, sx, sy, sz, x, y, z, rx, ry, rz) => rot(v.part(body, geom, c, sx, sy, sz, x, y, z, false), rx, ry, rz);
  const wrap = (geom, bot) => P(geom, 0.47, 0.72 - bot, 0.45, 0, (0.72 + bot) / 2, -0.02);   // mane from y .72 down to bot
  const lock = (x, h, w, rz) => P(g.cone, w, h, 0.05, x, 0.745 - h / 2, 0.178, 0, 0, Math.PI + rz);  // pointed bang, tip down
  if (!hat) P(g.head, 0.45, 0.34, 0.44, 0, 0.685, -0.03);                       // scalp
  switch (o.style) {
    case 0:                                                                       // spiky
      if (!hat) {
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; P(g.cone, 0.1, 0.17, 0.1, Math.sin(a) * 0.12, 0.8 + (i % 2) * 0.02, Math.cos(a) * 0.11 - 0.03, Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55); }
        P(g.cone, 0.12, 0.2, 0.12, 0, 0.86, -0.02);
        [-0.12, -0.04, 0.05, 0.13].forEach((x, i) => lock(x, 0.1, 0.09, x * 1.5 + (i % 2) * 0.1));
      }
      wrap(g.maneS, 0.56);
      break;
    case 1:                                                                       // quiff / swoop
      if (!hat) {
        P(g.head, 0.3, 0.15, 0.3, 0, 0.84, 0.06, -0.35);
        P(g.cone, 0.12, 0.2, 0.05, 0.0, 0.725, 0.178, 0, 0, -1.25); P(g.cone, 0.09, 0.14, 0.05, -0.1, 0.71, 0.178, 0, 0, 1.2);
      }
      wrap(g.maneS, 0.58);
      break;
    case 2:                                                                       // bob with uneven fringe
      if (!hat) [[-0.15, 0.07, 0.3], [-0.075, 0.12, 0.1], [0, 0.09, 0], [0.075, 0.13, -0.1], [0.15, 0.07, -0.3]].forEach(([x, h, r]) => lock(x, h, 0.095, r));
      wrap(g.maneM, 0.5);
      break;
    default:                                                                      // long, side-parted
      if (!hat) { P(g.cone, 0.22, 0.14, 0.05, -0.08, 0.675, 0.18, 0, 0, Math.PI + 0.55); P(g.cone, 0.2, 0.12, 0.05, 0.09, 0.685, 0.18, 0, 0, Math.PI - 0.5); }
      wrap(g.maneL, 0.3);
  }
}

// hats: 1 beanie (rim + pompom), 2 baseball cap
export function addHat(v, body, o) {
  const g = geos(), c = o.color;
  v.part(body, g.head, c, 0.46, 0.35, 0.45, 0, 0.685, -0.03, false);
  if (o.type === 1) {
    v.part(body, g.cyl, o.rim || c, 0.445, 0.07, 0.43, 0, 0.675, -0.02, false);
    v.part(body, g.head, o.rim || c, 0.09, 0.09, 0.09, 0, 0.87, -0.03, false);
  } else {
    rot(v.part(body, g.rbox, o.rim || c, 0.3, 0.025, 0.17, 0, 0.715, 0.265, false), 0.12);
  }
}