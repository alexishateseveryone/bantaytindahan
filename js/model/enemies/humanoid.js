// Shared burglar body: the same chibi kit as the customers (legs, torso, arms, head), plus hp bar, status pips and the held bomb.
// cfg: shirt, big, skin, pants, shoe, hood (hood colour), head (mask colour), visor, angry,
//      eyes ('wide'), faceKey + facePaint(ctx, at, W) (extra painted face marks), bare (skin-coloured arms), hair {style,color}, hat {type,color,rim}, torso(b), headgear(b),
//      legs([leftPivot, rightPivot]) - each leg pivot has userData.knee for lower-leg extras
import * as THREE from 'three';
import { S, geos, addLegs, addTorso, addArms, addHead, addHair, addHat } from '../chibi.js';
export { geos };

export function buildHumanoid(v, e, cfg) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  const big = cfg.big || 1, skin = cfg.skin || 0xf1c9a0;
  g.userData.legs = addLegs(v, body, cfg.pants || 0x1e1e28, cfg.shoe || 0x15151c);
  if (cfg.legs) cfg.legs(g.userData.legs);   // per-leg extras (knee pads, shorts, boot cuffs) that swing with the walk
  addTorso(v, body, { top: cfg.shirt, outfit: cfg.hood ? 0 : 3, hood: cfg.hood, pocket: false });
  if (cfg.torso) cfg.torso(body);
  g.userData.arms = addArms(v, body, cfg.sleeve || cfg.shirt, skin, !!cfg.bare);   // bare: skin-coloured arms (sleeveless)
  addHead(v, body, { skin, mask: cfg.head, visor: cfg.visor, angry: cfg.angry !== false, eyes: cfg.eyes, key: cfg.faceKey, paint: cfg.facePaint });
  if (cfg.hair) addHair(v, body, { style: cfg.hair.style, color: cfg.hair.color, hat: !!cfg.hat || !!cfg.hatGear });
  if (cfg.hat) addHat(v, body, cfg.hat);
  if (cfg.headgear) cfg.headgear(body);
  body.scale.setScalar(S * big);

  const H = S * big;   // height unit, so hud things clear the hair/hat
  const hold = new THREE.Group(); hold.position.set(0, 1.12 * H, 0); hold.visible = false;
  const hb = new THREE.Mesh(v.sph, v.toon(0x1b1b24)); hb.scale.setScalar(0.14); hold.add(hb);
  const hs = new THREE.Mesh(v.box, v.basic(0xffd23f)); hs.scale.setScalar(0.06); hs.position.set(0.05, 0.17, 0); hold.add(hs);
  g.add(hold); g.userData.hold = hold;

  const bar = new THREE.Group(); bar.position.y = H + 0.15; g.add(bar);
  const bg = new THREE.Mesh(v.plane, v.basic(0x15122b)); bg.scale.set(0.62, 0.11, 1); bar.add(bg);
  const fg = new THREE.Mesh(v.plane, v.basic(0xff5a5f)); fg.position.z = 0.01; bar.add(fg);
  g.userData.bar = bar; g.userData.fg = fg; bar.visible = false;

  const mk = (c, x) => { const m = new THREE.Mesh(v.box, v.basic(c)); m.scale.set(0.1, 0.1, 0.1); m.position.set(x, H + 0.34, 0); m.visible = false; g.add(m); return m; };
  g.userData.st = { burn: mk(0xff8c1a, -0.24), slow: mk(0x6fe3ff, -0.12), stun: mk(0xffee58, 0), flee: mk(0xffffff, 0.12), wind: mk(0xff2d2d, 0.24) };
  g.userData.big = big;
  return g;
}

// the loot bag most burglars carry on their back
export function lootBag(v, body) {
  const bag = v.part(body, v.sph, 0x7a5a2f, 0.17, 0.2, 0.15, 0, 0.3, -0.17); bag.userData.bag = true;
  v.part(body, v.box, 0x33d17a, 0.1, 0.12, 0.02, 0, 0.32, -0.28, false);
}
// horizontal stripes across the torso
export function stripes(v, b, col, ys) { for (const y of ys) v.part(b, geos().rbox, col, 0.305, 0.035, 0.225, 0, y, 0, false); }