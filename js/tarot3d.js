// 3D playing-card stage for the morning delivery (three.js). Cards are real thin meshes drawn in a low-resolution render and scaled up
// with nearest-neighbour, so every edge is pixelated. Put this file next to main.js (js/tarot3d.js) with cardIcons3d.js (the 3D model icons).
import * as THREE from 'three';
import { createCardIcon } from './cardIcons3d.js';   // 3D pixel model icons for the cards (no Bootstrap icons here)

const CW = 2.5, CH = 3.5, R = 0.2, TH = 0.17;          // poker proportions (1 : 1.4), world units
const TW = 144, TH_PX = 202;                           // face texture size in pixels
const ART = 1.25, ART_Y = 0.728;                       // the 3D icon: size and height of the art window on the card face (world units)
const RC = { common: '#b9b3a8', uncommon: '#3fcf8a', rare: '#4f8dff', epic: '#b45cff', legendary: '#ffa21f', perma: '#ff7ad9' };
const LETTER = { common: 'C', uncommon: 'U', rare: 'R', epic: 'E', legendary: 'L', perma: '✦' };
const NAME = { common: 'COMMON', uncommon: 'UNCOMMON', rare: 'RARE', epic: 'EPIC', legendary: 'LEGENDARY', perma: 'PERMANENT' };

// timings (seconds)
const DEAL_GAP = 0.17, DEAL_DUR = 0.6, FLIP_START = 1.0, FLIP_GAP = 0.3, FLIP = 0.7, PICK = 0.7;
const FF = () => (document.body && getComputedStyle(document.body).fontFamily) || 'sans-serif';   // the game's own UI font
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeBack = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
let GEO = null;
function geometries() {
  if (GEO) return GEO;
  const shape = roundedShape(CW, CH, R);
  const body = new THREE.ExtrudeGeometry(shape, { depth: TH, bevelEnabled: false, curveSegments: 3 }); body.translate(0, 0, -TH / 2);   // few corner segments = chunky, pixel-friendly corners
  const face = new THREE.ShapeGeometry(shape, 3), p = face.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + CW / 2) / CW; uv[i * 2 + 1] = (p.getY(i) + CH / 2) / CH; }
  face.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  GEO = { body, face, glow: new THREE.PlaneGeometry(CW + 3.2, CH + 3.6), icon: new THREE.PlaneGeometry(ART, ART) };
  return GEO;
}

// ---------- card faces (drawn at 144x202 and sampled with nearest filtering) ----------
function tex(canvas) { const t = new THREE.CanvasTexture(canvas); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }
function canvas() { const c = document.createElement('canvas'); c.width = TW; c.height = TH_PX; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
const px = (x, ...a) => x.fillRect(...a.map(Math.round));
function pip(x, cx, cy, s, col) {   // little pixel diamond
  x.fillStyle = col; for (let i = -s; i <= s; i++) { const w = s - Math.abs(i); px(x, cx - w, cy + i, w * 2 + 1, 1); }
}
function wrap(x, text, maxW) {
  const words = String(text).split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function frame(x, col, inset, th) {   // stair-cornered rectangular frame
  x.fillStyle = col;
  px(x, inset + 2, inset, TW - inset * 2 - 4, th); px(x, inset + 2, TH_PX - inset - th, TW - inset * 2 - 4, th);
  px(x, inset, inset + 2, th, TH_PX - inset * 2 - 4); px(x, TW - inset - th, inset + 2, th, TH_PX - inset * 2 - 4);
  px(x, inset + 1, inset + 1, 1, 1); px(x, TW - inset - 2, inset + 1, 1, 1); px(x, inset + 1, TH_PX - inset - 2, 1, 1); px(x, TW - inset - 2, TH_PX - inset - 2, 1, 1);
}
function makeFace(card) {
  const r = card.rarity || 'perma', col = RC[r], perma = r === 'perma', [c, x] = canvas();
  // card stock
  x.fillStyle = perma ? '#171039' : '#f6efe0'; x.fillRect(0, 0, TW, TH_PX);
  if (perma) { const g = x.createLinearGradient(0, 0, TW, TH_PX); g.addColorStop(0, '#2a1a66'); g.addColorStop(1, '#0d0824'); x.fillStyle = g; px(x, 5, 5, TW - 10, TH_PX - 10); }
  frame(x, perma ? '#ffe9a8' : col, 4, 3);
  if (!perma) { x.fillStyle = 'rgba(0,0,0,.06)'; px(x, 8, 8, TW - 16, 1); }
  const ink = perma ? '#fff3c9' : '#2a2238';
  // corner index like a playing card: letter + pip, mirrored bottom-right
  const corner = () => { x.fillStyle = perma ? '#ffd36a' : col; x.font = `700 17px ${FF()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(LETTER[r], 14, 18); pip(x, 14, 31, 4, perma ? '#ff7ad9' : col); };
  corner(); x.save(); x.translate(TW, TH_PX); x.rotate(Math.PI); corner(); x.restore();
  // art
  x.fillStyle = perma ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.045)'; px(x, 30, 22, TW - 60, 74);
  frame(x, perma ? 'rgba(255,233,168,.6)' : col, 30, 1);
  x.textAlign = 'center'; x.textBaseline = 'middle';           // (the art window stays empty here: the 3D model icon is a plane in front of it, see build())
  // name band
  x.fillStyle = col; px(x, 18, 100, TW - 36, 17);
  x.fillStyle = perma ? '#1a1030' : '#17121f';
  let fs = 15; do { x.font = `700 ${fs}px ${FF()}`; fs--; } while (x.measureText(card.name).width > TW - 40 && fs > 8);
  x.fillText(card.name, TW / 2, 109);
  // rarity label + description
  x.font = `600 10px ${FF()}`; x.fillStyle = perma ? '#ffd36a' : col; x.fillText('— ' + NAME[r] + ' —', TW / 2, 127);
  x.font = `500 12px ${FF()}`; x.fillStyle = ink;
  const lines = wrap(x, card.desc, TW - 34).slice(0, 5), y0 = 163 - lines.length * 6 + 6;
  lines.forEach((l, i) => x.fillText(l, TW / 2, y0 + i * 12));
  return tex(c);
}
let BACK = null;
function makeBack() {
  if (BACK) return BACK;
  const [c, x] = canvas();
  x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, TW, TH_PX);                       // white border like a deck card
  x.fillStyle = '#c4202c'; px(x, 8, 8, TW - 16, TH_PX - 16);
  x.save(); x.beginPath(); x.rect(11, 11, TW - 22, TH_PX - 22); x.clip();
  x.fillStyle = '#e04a55';                                                   // diamond lattice
  for (let o = -TH_PX; o < TW + TH_PX; o += 10) for (let d = 0; d < TH_PX; d++) { px(x, o + d, d, 1, 1); px(x, o + d, TH_PX - d, 1, 1); }
  x.fillStyle = '#a3141f'; for (let yy = 12; yy < TH_PX; yy += 20) for (let xx = 12; xx < TW; xx += 20) px(x, xx + 9, yy + 9, 2, 2);
  x.restore();
  frame(x, '#fbf6ea', 11, 2);
  // medallion
  x.fillStyle = '#fbf6ea'; for (let i = -22; i <= 22; i++) { const w = Math.round(Math.sqrt(22 * 22 - i * i) * 0.85); px(x, TW / 2 - w, TH_PX / 2 + i, w * 2, 1); }
  x.fillStyle = '#c4202c'; for (let i = -18; i <= 18; i++) { const w = Math.round(Math.sqrt(18 * 18 - i * i) * 0.85); px(x, TW / 2 - w, TH_PX / 2 + i, w * 2, 1); }
  pip(x, TW / 2, TH_PX / 2, 10, '#fbf6ea'); pip(x, TW / 2, TH_PX / 2, 5, '#c4202c');
  return (BACK = tex(c));
}

// ---------- shaders: outline glow / fire (behind the card) and the holo prism film (over a permanent card) ----------
const GLSL_COMMON = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vnoise(p) * 0.55 + vnoise(p * 2.1) * 0.3 + vnoise(p * 4.3) * 0.15; }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec3 hsv(vec3 c){ vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0); vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www); return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y); }
`;
const glowMat = (mode, color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uMode: { value: mode }, uOn: { value: 0 } },
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vP; uniform float uTime, uMode, uOn; uniform vec3 uColor;
${GLSL_COMMON}
void main(){
  float sd = sdBox(vP, vec2(${(CW / 2 - R).toFixed(3)}, ${(CH / 2 - R).toFixed(3)}), ${R.toFixed(3)});
  if (sd <= 0.0 || uOn < 0.01) discard;
  vec3 col = uColor; float a = 0.0;
  if (uMode < 0.5) { a = step(sd, 0.16 + 0.04 * sin(uTime * 3.0)); }                                   // rare: clean outline
  else if (uMode < 1.5) { float n = fbm(vec2(vP.x * 1.6 + uTime * 0.25, vP.y * 1.6 - uTime * 0.5)); a = step(sd, 0.12 + n * 0.55); col = mix(uColor, vec3(1.0), step(sd, 0.1) * 0.5); }   // epic: wispy aura
  else if (uMode < 2.5) {                                                                             // legendary: fire
    float n = fbm(vec2(vP.x * 2.4, vP.y * 1.5 - uTime * 0.9));
    float up = smoothstep(-1.2, 1.8, vP.y);
    float h = 0.2 + n * (0.8 + up * 0.9);
    float f = floor(clamp(1.0 - sd / h, 0.0, 1.0) * 5.0) / 5.0;
    col = f > 0.7 ? vec3(1.0, 0.93, 0.4) : (f > 0.4 ? vec3(1.0, 0.5, 0.05) : vec3(0.85, 0.1, 0.02)); a = f > 0.0 ? 1.0 : 0.0;
  } else {                                                                                             // permanent: rainbow ring
    a = step(sd, 0.2); col = hsv(vec3(fract(vP.x * 0.25 + vP.y * 0.2 + uTime * 0.25), 0.7, 1.0));
  }
  if (a < 0.5) discard;
  gl_FragColor = vec4(col, 1.0);
}`,
});
const holoMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uTilt: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec2 uTilt;
${GLSL_COMMON}
void main(){
  vec2 q = floor(vUv * vec2(${TW}.0, ${TH_PX}.0)) / vec2(${TW}.0, ${TH_PX}.0);                          // snap to the texture pixels
  float t = q.x * 1.1 + q.y * 0.9 + uTilt.x * 1.8 - uTilt.y * 1.2 + uTime * 0.12;
  vec3 rb = hsv(vec3(fract(t), 0.8, 1.0));
  float bands = 0.5 + 0.5 * sin((q.x * 0.7 + q.y) * 26.0 + uTilt.x * 9.0 + uTime);
  float film = step(0.5, fract(q.y * 70.0)) * 0.1;
  float sp = step(0.988, hash(floor(q * vec2(70.0, 98.0)) + floor(uTime * 5.0))) * 0.9;
  float sweep = smoothstep(0.06, 0.0, abs(fract(q.x * 0.8 + q.y * 0.5 - uTime * 0.25 + uTilt.x) - 0.5) - 0.42) * 0.35;
  gl_FragColor = vec4(rb * (0.22 + 0.3 * bands) + film + sp + sweep, 1.0);
}`,
});

// ---------- the stage ----------
export function createTarotStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0);
  const el = renderer.domElement; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;image-rendering:pixelated;image-rendering:crisp-edges';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(9, 9);
  let token = 0, host = null, overlay = null, cards = [], hooks = {}, running = false, raf = 0, t0 = 0, hover = -1, busy = false, ro = null, lx = 0, ly = 0, last = 0;
  const back = makeBack();
  
  // the canvas covers the WHOLE overlay (so a lifted card is never clipped); the camera is framed so the hand fits the host area
  function layout() {
    if (!host || !overlay) return;
    const cw = Math.max(200, overlay.clientWidth), ch = Math.max(200, overlay.clientHeight), n = Math.max(1, cards.length);
    const hr = host.getBoundingClientRect(), orr = overlay.getBoundingClientRect();
    const rw = Math.max(200, hr.width), rh = Math.max(200, hr.height), rcx = hr.left - orr.left + hr.width / 2, rcy = hr.top - orr.top + hr.height / 2;
    const pxs = Math.max(2, Math.round(rh / 300));                                 // one big pixel = pxs screen pixels
    renderer.setSize(Math.round(cw / pxs), Math.round(ch / pxs), false);
    cam.aspect = cw / ch;
    const sp = CW * 0.96, W = (n - 1) * sp + CW * 1.25 + 2.2, H = CH + 2.6, tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const ppu = Math.min(rw / W, rh / H), z = ch / (2 * tv * ppu);                 // screen pixels per world unit, and the distance that gives it
    cam.position.set(-(rcx - cw / 2) / ppu, 0.1 + (rcy - ch / 2) / ppu, z); cam.lookAt(cam.position.x, cam.position.y, 0); cam.updateProjectionMatrix();
    cards.forEach((c, i) => { const k = i - (n - 1) / 2; c.slot = { x: k * sp, y: -k * k * 0.07, z: i * 0.2, rz: -k * 0.06 }; });
  }
  function disposeCards() { for (const c of cards) { if (c.icon) c.icon.dispose(); scene.remove(c.g); scene.remove(c.sh); c.sh.material.dispose(); c.g.traverse(o => { for (const m of [].concat(o.material || [])) { if (m.map && m.map !== back) m.map.dispose(); m.dispose(); } if (o.geometry && o.isPoints) o.geometry.dispose(); }); } cards = []; }

  function build(list) {
    disposeCards(); const G = geometries();
    list.forEach((def, i) => {
      const r = def.rarity || 'perma', g = new THREE.Group();
      const sideCol = r === 'perma' ? new THREE.Color(0x4a2f9a) : new THREE.Color(RC[r]).multiplyScalar(0.62);
      const body = new THREE.Mesh(G.body, [new THREE.MeshBasicMaterial({ color: 0xefe6cf }), new THREE.MeshBasicMaterial({ color: sideCol })]);   // [flat sides = card faces, rim = coloured edge]
      const front = new THREE.Mesh(G.face, new THREE.MeshBasicMaterial({ map: makeFace(def) })); front.position.z = TH / 2 + 0.002;
      const bk = new THREE.Mesh(G.face, new THREE.MeshBasicMaterial({ map: back })); bk.rotation.y = Math.PI; bk.position.z = -TH / 2 - 0.002;
      g.add(body, front, bk);
      const c = { def, r, g, front, body, i, icon: null, up: false, flipAt: FLIP_START + i * FLIP_GAP, flipT: -1, hov: 0, tx: 0, ty: 0, state: 'deal', st: 0, glow: null, holo: null, embers: null };
      const gm = { rare: 0, epic: 1, legendary: 2, perma: 3 }[r];
      if (gm !== undefined) { c.glow = new THREE.Mesh(G.glow, glowMat(gm, RC[r])); c.glow.position.z = -TH / 2 - 0.05; g.add(c.glow); }
      try {   // the 3D model icon: rendered into its own tiny 32x32 target (nearest filtered, no outline), shown on the art window of the card
        c.icon = createCardIcon(def.icon, r);
        const ip = new THREE.Mesh(G.icon, new THREE.MeshBasicMaterial({ map: c.icon.texture, alphaTest: 0.5 })); ip.position.set(0, ART_Y, TH / 2 + 0.012); g.add(ip);
      } catch (e) { c.icon = null; }
      if (r === 'perma') { c.holo = new THREE.Mesh(G.face, holoMat()); c.holo.position.z = TH / 2 + 0.024; g.add(c.holo); }   // the prism film sweeps over the icon too
      if (r === 'legendary') c.embers = makeEmbers(g);
      c.sh = new THREE.Mesh(G.face, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false })); c.sh.visible = false; scene.add(c.sh);   // hard pixel drop shadow
      g.visible = false; scene.add(g); cards.push(c);
    });
    layout();
  }
  function makeEmbers(g) {
    const N = 34, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.position.z = 0.08; pts.frustumCulled = false; g.add(pts);
    const st = Array.from({ length: N }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    return { pts, st, N };
  }
  function stepEmbers(e, dt, active) {
    const p = e.pts.geometry.attributes.position, c = e.pts.geometry.attributes.color;
    e.st.forEach((s, i) => {
      s.life -= dt * (0.4 + (i % 4) * 0.07);
      if (s.life <= 0) {
        const edge = Math.floor(Math.random() * 4), u = Math.random();
        s.x = edge === 0 ? (u - 0.5) * CW : edge === 1 ? -CW / 2 : edge === 2 ? CW / 2 : (u - 0.5) * CW;
        s.y = edge === 3 ? -CH / 2 : edge === 0 ? CH / 2 : (u - 0.5) * CH;
        s.vx = (Math.random() - 0.5) * 0.25; s.vy = 0.3 + Math.random() * 0.55; s.life = active ? 1.4 + Math.random() * 1.0 : 0;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      const f = clamp(s.life / 2.0, 0, 1);
      p.setXYZ(i, s.x, s.y, 0); c.setXYZ(i, f * 1.0, f * f * 0.75, f * f * f * 0.2);
    });
    p.needsUpdate = true; c.needsUpdate = true;
  }

  function pick(e) {
    const rect = el.getBoundingClientRect();
    ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const live = cards.filter(c => c.g.visible && c.state !== 'gone');
    const hits = ray.intersectObjects(live.map(c => c.body), false);   // the solid body is hit from either side, so face-down cards can be tapped too
    if (!hits.length) return null;
    // the card nearest the camera wins (hovered cards pop forward)
    const c = live.find(k => k.body === hits[0].object); const lp = c.g.worldToLocal(hits[0].point.clone()); lx = lp.x / (CW / 2); ly = lp.y / (CH / 2);
    return c;
  }
  function onMove(e) { if (busy || hooks.hover === false) return; const c = pick(e); hover = c ? c.i : -1; cards.forEach(k => { if (k.i === hover) { k.tx = clamp(lx, -1, 1); k.ty = clamp(ly, -1, 1); } }); overlay.style.cursor = c ? 'pointer' : 'default'; }
  function onLeave() { hover = -1; }
  function onClick(e) {
    if (busy || hooks.pick === false) return; const c = pick(e); if (!c) return;
    if (!c.up) { startFlip(c); return; }
    if (performance.now() - c.upAt < 400 || c.flipT >= 0 && c.flipT < FLIP) return;
    busy = true; hooks.onPick && hooks.onPick(c.def.id);
    for (const k of cards) { k.state = k === c ? 'chosen' : 'gone'; k.st = 0; }
    setTimeout(() => { hooks.onDone && hooks.onDone(c.def.id); }, PICK * 1000 + 100);
  }
  function startFlip(c) { if (c.up) return; c.up = true; c.upAt = performance.now(); c.flipT = 0; hooks.onFlip && hooks.onFlip(c.def); if (c.glow) c.glow.material.uniforms.uOn.value = 1; }
  const bind = on => { const f = on ? 'addEventListener' : 'removeEventListener'; overlay[f]('pointermove', onMove); overlay[f]('pointerdown', onMove); overlay[f]('pointerleave', onLeave); overlay[f]('click', onClick); };

  function frame(now) {
    if (!running) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    for (const c of cards) {
      const s = c.slot; if (!s) continue; const g = c.g; c.st += dt;
      if (c.state === 'deal') {
        const k = clamp((t - c.i * DEAL_GAP) / DEAL_DUR, 0, 1); g.visible = k > 0; const e = easeBack(k);
        g.position.set(s.x * e, -9 + (s.y + 9) * e, s.z); g.rotation.set(0, Math.PI, s.rz * e + (1 - e) * -0.6);
        if (hooks.onDeal && k > 0 && !c.dealt) { c.dealt = true; hooks.onDeal(); }
        if (t >= c.flipAt && !c.up) startFlip(c);
        if (c.up) c.state = 'live';
      }
      if (c.flipT >= 0) c.flipT = Math.min(FLIP, c.flipT + dt);
      const f = c.flipT < 0 ? 0 : easeOut(c.flipT / FLIP);
      if (c.state === 'live') {
        const h = hover === c.i && c.flipT >= FLIP * 0.7 && !busy && hooks.hover !== false ? 1 : 0; c.hov += (h - c.hov) * Math.min(1, dt * 14);
        const bob = Math.sin(t * 1.6 + c.i) * 0.03;
        const lift = Math.sin(Math.PI * f) * 0.8;
        g.position.set(s.x, s.y + c.hov * 0.35 + bob, s.z + lift + c.hov * 1.1);
        const tx = c.hov ? -c.ty * 0.34 : 0, ty = c.hov ? c.tx * 0.42 : 0;
        g.rotation.x += (tx - g.rotation.x) * Math.min(1, dt * 12);
        const ry = Math.PI * (1 - f) + ty; g.rotation.y += (ry - g.rotation.y) * (c.flipT < FLIP ? 1 : Math.min(1, dt * 12));
        g.rotation.z = s.rz * (1 - c.hov * 0.85);
        const pop = c.r === 'legendary' ? 1 + Math.sin(Math.PI * f) * 0.12 : 1; g.scale.setScalar(pop * (1 + c.hov * 0.03));
      } else if (c.state === 'chosen') {
        const k = clamp(c.st / PICK, 0, 1), e = easeOut(k);
        g.position.set(s.x * (1 - e), s.y * (1 - e) + e * 0.2, s.z + 3 + e * 3); g.rotation.set(g.rotation.x * (1 - e), g.rotation.y * (1 - e) + Math.sin(e * Math.PI) * 0.4, s.rz * (1 - e)); g.scale.setScalar(1 + e * 0.35);
      } else if (c.state === 'gone') {
        const k = c.st; g.position.set(s.x + (c.i % 2 ? 1 : -1) * k * 2, g.position.y - dt * (2 + k * 9), s.z); g.rotation.z += dt * (c.i % 2 ? 2 : -2);
      }
      c.sh.visible = g.visible; c.sh.position.set(g.position.x + 0.2 + c.hov * 0.18, g.position.y - 0.26 - c.hov * 0.22, g.position.z - 0.45);
      c.sh.rotation.set(0, 0, g.rotation.z); c.sh.scale.copy(g.scale);
      if (c.icon && c.up && g.visible && c.state !== 'gone') c.icon.render(renderer, t + c.i * 1.7, c.hov);   // turn the 3D icon (only once the card is face-up)
      if (c.glow) { const u = c.glow.material.uniforms; u.uTime.value = t; }
      if (c.holo) { const u = c.holo.material.uniforms; u.uTime.value = t; u.uTilt.value.set(g.rotation.y * 0.8, g.rotation.x * 0.8); }
      if (c.embers) stepEmbers(c.embers, dt, c.up && c.state !== 'gone');
    }
    renderer.render(scene, cam);
  }

  return {
    // host: element to draw in (position:relative, sized by CSS); list: cards {id, icon, name, desc, rarity?}; h: {onDeal, onFlip, onPick, onDone}
    show(hostEl, list, h = {}) {
      this.stop(); host = hostEl; overlay = host.closest('#tarot') || host.parentElement; hooks = h; busy = false; hover = -1; const my = ++token;
      overlay.appendChild(el); bind(true);
      const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load(`700 16px ${FF()}`), document.fonts.load(`500 12px ${FF()}`), document.fonts.load(`600 10px ${FF()}`)]).catch(() => {}) : Promise.resolve();
      fonts.then(() => {                                  // the card text is drawn once, so wait for the pixel font first
        if (my !== token) return;
        build(list); ro = new ResizeObserver(layout); ro.observe(host); ro.observe(overlay);
        running = true; t0 = last = performance.now(); raf = requestAnimationFrame(frame);
      });
    },
    stop() { token++; running = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); ro = null; if (overlay) { bind(false); overlay.style.cursor = ''; } disposeCards(); if (el.parentNode) el.parentNode.removeChild(el); },
  };
}