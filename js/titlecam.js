// The camera director for the title screen. It never moves the camera itself: it only picks a SHOT (orbit, top-down, follow a burglar,
// close-up of a machine, slow pan, doors, counter) and writes target values into view.cine.tgt; View eases the real camera towards them.
// Shots are chosen by what is happening in the store (day / night / boss), and never the same kind twice in a row.
import { COLS, ROWS, BOSS_ORDER } from './game.js';

const D2R = Math.PI / 180, BASE_AZ = 45 * D2R;   // 45 degrees = the normal game angle (the two tall walls behind the store)
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createDirector(view) {
  let g = null, shot = null, t = 0, last = '', lastPhase = '';

  const home = () => view.cineHome();
  const world = o => view.gridToWorld(o.x, o.y);
  // the tall walls hide the floor when the camera looks from behind them at a low angle: low shots stay near the normal angle, top-down shots may swing wide
  const azRange = el => (el > 62 * D2R ? 105 : 58) * D2R;
  const tgt = () => view.cine.tgt;
  const setTgt = (o) => Object.assign(view.cine.tgt, o);
  const liveEnemies = () => g.enemies.filter(e => !e.dead);
  const bosses = () => liveEnemies().filter(e => BOSS_ORDER.includes(e.type));
  const towers = () => g.towers.filter(x => x.kind === 'tower' && !x.dead);

  // ---- the shots. begin() sets the starting targets, tick() runs every frame while the shot lasts ----
  const SHOTS = {
    // slow orbit around the whole store at a normal angle
    orbit: {
      dur: () => rnd(9, 13),
      begin(s) {
        s.el = rnd(33, 47) * D2R; s.drift = pick([-1, 1]) * rnd(0.05, 0.1); s.az = BASE_AZ + rnd(-0.6, 0.6) * azRange(s.el);
        const h = home(); setTgt({ el: s.el, az: s.az, zoom: rnd(0.95, 1.2), x: h.x, z: h.z }); view.cine.rate = 0.9;
      },
      tick(s, dt) {
        s.az += s.drift * dt; const r = azRange(s.el);
        if (Math.abs(s.az - BASE_AZ) > r * 0.9) { s.drift = -s.drift; s.az = BASE_AZ + Math.sign(s.az - BASE_AZ) * r * 0.9; }
        tgt().az = s.az;
      },
    },
    // straight down on the whole store, slowly turning
    top: {
      dur: () => rnd(8, 11),
      begin(s) {
        s.el = rnd(74, 82) * D2R; s.drift = pick([-1, 1]) * rnd(0.07, 0.12); s.az = BASE_AZ + rnd(-0.5, 0.5) * azRange(s.el);
        const h = home(); setTgt({ el: s.el, az: s.az, zoom: rnd(0.95, 1.15), x: h.x, z: h.z }); view.cine.rate = 1.0;
      },
      tick(s, dt) {
        s.az += s.drift * dt; const r = azRange(s.el);
        if (Math.abs(s.az - BASE_AZ) > r * 0.9) { s.drift = -s.drift; s.az = BASE_AZ + Math.sign(s.az - BASE_AZ) * r * 0.9; }
        tgt().az = s.az;
      },
    },
    // stick to one burglar / boss (night) or customer (day) and stay close
    follow: {
      dur: () => rnd(7, 10),
      can: () => (g.phase === 'wave' ? liveEnemies().length > 0 : g.customers.length > 0),
      begin(s) {
        const bs = bosses(); s.who = g.phase === 'wave' ? (bs.length ? bs[0] : pick(liveEnemies())) : pick(g.customers);
        s.el = rnd(27, 40) * D2R; s.az = BASE_AZ + rnd(-0.8, 0.8) * azRange(s.el); s.drift = pick([-1, 1]) * rnd(0.04, 0.09);
        setTgt({ el: s.el, az: s.az, zoom: s.who && BOSS_ORDER.includes(s.who.type) ? rnd(1.7, 2.2) : rnd(2.1, 2.8) }); view.cine.rate = 2.0;
      },
      tick(s, dt) {
        const w = s.who;
        if (!w || w.dead || !(g.enemies.includes(w) || g.customers.includes(w))) { s.over = true; return; }   // it died or left: cut to the next shot
        const p = world(w); setTgt({ x: p.x, z: p.z });
        s.az += s.drift * dt; const r = azRange(s.el); if (Math.abs(s.az - BASE_AZ) > r * 0.9) s.drift = -s.drift;
        tgt().az = s.az;
      },
    },
    // orbit slowly around one machine, ideally an upgraded one
    tower: {
      dur: () => rnd(6, 9),
      can: () => towers().length > 0,
      begin(s) {
        const ts = towers().sort((a, b) => (b.level || 1) - (a.level || 1)), who = Math.random() < 0.6 ? ts[Math.floor(Math.random() * Math.min(3, ts.length))] : pick(ts), p = world(who);
        s.el = rnd(25, 36) * D2R; s.az = BASE_AZ + rnd(-0.6, 0.6) * azRange(s.el); s.drift = pick([-1, 1]) * rnd(0.1, 0.18);
        setTgt({ el: s.el, az: s.az, zoom: rnd(2.6, 3.4), x: p.x, z: p.z }); view.cine.rate = 1.5;
      },
      tick(s, dt) {
        s.az += s.drift * dt; const r = azRange(s.el); if (Math.abs(s.az - BASE_AZ) > r * 0.9) s.drift = -s.drift;
        tgt().az = s.az;
      },
    },
    // dolly across the store from one side to the other
    pan: {
      dur: () => rnd(8, 11),
      begin(s) {
        const h = home(), ang = rnd(0, Math.PI * 2), R = Math.max(COLS, ROWS) * 0.34;
        s.a = { x: h.x + Math.cos(ang) * R, z: h.z + Math.sin(ang) * R }; s.b = { x: h.x - Math.cos(ang) * R, z: h.z - Math.sin(ang) * R };
        s.el = rnd(34, 46) * D2R; s.az = BASE_AZ + rnd(-0.7, 0.7) * azRange(s.el); s.len = 0;
        setTgt({ el: s.el, az: s.az, zoom: rnd(1.5, 1.9), x: s.a.x, z: s.a.z }); view.cine.rate = 1.6;
      },
      tick(s, dt) {
        s.len += dt; const k = clamp(s.len / s.dur, 0, 1), e = k * k * (3 - 2 * k);
        setTgt({ x: s.a.x + (s.b.x - s.a.x) * e, z: s.a.z + (s.b.z - s.a.z) * e });
        view.cine.rate = 1.1;   // a pan has to look smooth: the camera trails its moving target a little
      },
    },
    // a low look at a door, where the customers (day) and the burglars (night) come in
    door: {
      dur: () => rnd(6, 8),
      can: () => g.spawns && g.spawns.length > 0,
      begin(s) {
        const sp = pick(g.activeSpawns.length ? g.activeSpawns : g.spawns), p = world(sp);
        s.el = rnd(24, 32) * D2R; s.az = BASE_AZ + rnd(-0.7, 0.7) * azRange(s.el); s.drift = pick([-1, 1]) * rnd(0.05, 0.1);
        setTgt({ el: s.el, az: s.az, zoom: rnd(1.9, 2.4), x: p.x, z: p.z }); view.cine.rate = 1.4;
      },
      tick(s, dt) { s.az += s.drift * dt; const r = azRange(s.el); if (Math.abs(s.az - BASE_AZ) > r * 0.9) s.drift = -s.drift; tgt().az = s.az; },
    },
    // the till: what everybody is fighting for
    counter: {
      dur: () => rnd(6, 8),
      can: () => g.tills && g.tills.length > 0,
      begin(s) {
        const m = g.tills[Math.floor(g.tills.length / 2)], p = world(m);
        s.el = rnd(28, 38) * D2R; s.az = BASE_AZ + rnd(-0.7, 0.7) * azRange(s.el); s.drift = pick([-1, 1]) * rnd(0.05, 0.09);
        setTgt({ el: s.el, az: s.az, zoom: rnd(2.0, 2.5), x: p.x, z: p.z }); view.cine.rate = 1.4;
      },
      tick(s, dt) { s.az += s.drift * dt; const r = azRange(s.el); if (Math.abs(s.az - BASE_AZ) > r * 0.9) s.drift = -s.drift; tgt().az = s.az; },
    },
  };

  // how likely each shot is, by what is going on in the store
  const WEIGHTS = {
    day:   { orbit: 3, top: 2, pan: 3, tower: 1, follow: 3, door: 2, counter: 2 },
    night: { orbit: 1, top: 2, pan: 1, tower: 3, follow: 5, door: 1, counter: 1 },
    idle:  { orbit: 3, top: 2, pan: 2, tower: 1, follow: 0, door: 0, counter: 1 },
  };
  function choose() {
    const mode = g.phase === 'wave' ? 'night' : g.phase === 'morning' ? 'day' : 'idle', w = WEIGHTS[mode];
    const names = Object.keys(SHOTS).filter(k => k !== last && w[k] > 0 && (!SHOTS[k].can || SHOTS[k].can()));
    if (g.phase === 'wave' && bosses().length && last !== 'follow') return 'follow';   // a boss walks in: always cut to him
    let sum = 0; for (const k of names) sum += w[k];
    let r = Math.random() * sum; for (const k of names) { r -= w[k]; if (r <= 0) return k; }
    return 'orbit';
  }
  function start(name) {
    shot = { name, ...{} }; const def = SHOTS[name]; shot.dur = def.dur(); t = 0; last = name;
    def.begin(shot);
  }

  return {
    // call once whenever a new demo store is shown
    reset(game) {
      g = game; shot = null; last = ''; lastPhase = g.phase; view.startCine();
      start('orbit'); view.cine.cur.az = BASE_AZ + 0.5; view.cine.cur.zoom = 0.8;   // a gentle push-in at the very start
    },
    update(dt) {
      if (!g || !view.cine) return;
      // the night starts / ends: cut to something new soon
      if (g.phase !== lastPhase) { lastPhase = g.phase; if (shot && t > 2.5) shot.dur = Math.min(shot.dur, t + 1.2); }
      t += dt;
      if (!shot || t >= shot.dur || shot.over) start(choose());
      else SHOTS[shot.name].tick(shot, dt);
    },
  };
}
