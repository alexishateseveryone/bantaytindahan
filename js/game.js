// Shelf Defense: Closing Time — pure game logic + data (no rendering, runs in node too)
//
// Every day has two halves:
//   MORNING  customers wander in, pick random stations (shelves, vending machine, soda, microwave...),
//            walk to the counter to pay, then leave through the doors. Restock shelves while they shop.
//   NIGHT    burglars push in from the doors and try to reach the register. Defend it.

// The store is a small square by default; the "Room Expansion" paycheck upgrade grows it.
// COLS/ROWS are live bindings: setRoom() is called before every new Game, so importers see the new size.
export const ROOM_BASE = 9, ROOM_STEP = 2;
export let COLS = ROOM_BASE;      // doors and the counter spawn on a random side (left / top / right)
export let ROWS = ROOM_BASE;
export function setRoom(level = 0) { COLS = ROWS = ROOM_BASE + ROOM_STEP * level; }
// The counter and the doors are ALWAYS on opposite walls: counter top / doors bottom, counter left / doors right, or counter right / doors left.
// false = always counter right, doors left.
export const RANDOM_SIDES = true;
export const WAVES = Infinity;    // endless: nights never stop coming
export const HOURS = ['10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'];
export const SUB_GAP = 6;         // seconds of calm between the waves of one night
export const NIGHT_DELAY = 3;      // seconds between the store closing and the night starting by itself
export const DAY_LEN = 18;        // seconds during which new customers keep arriving on day 1
export const dayLenFor = n => Math.round((DAY_LEN + 1 * Math.floor(n / 2)) * 1.05 * 10) / 10;   // the buying time grows by 1 s every 2 days, and everything is 5% longer than before
export const CUSTOMER_PAY = 0.5775;   // every customer purchase pays this share of the old price (+5% income buff)
export const ROUTES = 6;          // how many different routes burglars spread over
export const SHELF_COST = 400;    // path weight of a shelf: burglars only push through when nothing else is open
export const SHELF_HP = 80;
export const START_CASH = 250;       // the store starts as an EMPTY room with this much cash
export const CUSTOMER_WEAR = 3;      // every purchase from a machine wears it like this many shots
export const MAX_STOCK = 6;       // goods a shelf holds
export const START_STOCK = MAX_STOCK;   // the store starts with its shelves fully stocked
export const UNIT_COST = 2;       // price to restock one good
export const TOWER_HP = 70;         // turrets can be bombed / rammed to pieces
export const DOOR_DMG = 140, DOOR_RANGE = 8.5, DOOR_SPEED = 10;   // Door Robber's thrown door: one-shots most items, flies out and comes back
export const SODA_RAPID_CHANCE = 0.14, SODA_RAPID_TIME = 2.4, SODA_RAPID_MUL = 3.6, SODA_HEAT_TIME = 3.4;   // Soda Fizz: sometimes goes into a rapid-fire frenzy, then overheats
export const RAIN_BOMB_MUL = 0.4;   // Bomb Expert's bomb rain (barrage + entrance): each bomb does this fraction of a normal bomb's damage
export const BOMB_DMG = 30, BOMB_RADIUS = 1.1, BOMB_FUSE = 1.0, DASH_DMG = 22;
export const MOLO_TIME = 2.6;          // seconds a molotov fire patch lasts (longer when it feeds on an item)
export const FIRE_ITEM_DPS = 2.5;       // damage per second a burning shelf / machine takes
export const FIRE_MAX = 5;             // never more than this many enemy fire patches at once
export const MOTO_CRIT = 0.25, MOTO_CRIT_MAX = 6, MOTO_CRIT_R = 1.7;   // crit = the crash wrecks many items around the impact
export const MOTO_TWO_HIT = new Set(['fence', 'steel', 'fridge', 'micro']);   // tough items: they take MOTO_TOUGH_EXTRA more hits than everything else
// A motor bandit's crash no longer wrecks an item in one go. A normal item takes 3 crashes; as the nights go by the bandits hit harder:
// [from night, hits a normal item takes]. Tough items (fence, steel shelf, fridge, microwave) take one more. A crit crash counts as 2 hits.
export const MOTO_HITS = [[0, 3], [30, 2], [60, 1]];
export const MOTO_TOUGH_EXTRA = 1;
export const motoHitsNeeded = (type, day) => { let n = 3; for (const [d, h] of MOTO_HITS) if (day >= d) n = h; return n + (MOTO_TWO_HIT.has(type || 'shelf') ? MOTO_TOUGH_EXTRA : 0); };
export const MOTO_DMG = 55;            // the motor bandit slamming into a shelf / machine
export const SMASH_DMG = 30;           // one bat swing
export const DEFLECT_CHANCE = 0.4;     // chance the bat swats away a shot that is about to hit it
export const TOWER_FUSE = 5;        // a broken-down machine that is not replaced within this many seconds explodes
export const BLAST_RADIUS = 1.7, BLAST_DMG = 35, BLAST_ITEM_DMG = 30;
export const BOUNCE_RANGE = 2.6;   // how far a hotdog can bounce to the next burglar
export const ICE_TIME = 4.5;       // seconds scattered ice cubes stay on the floor
export const CAN_COLORS = [0xe0463e, 0x3a86ff, 0x2fb67a, 0xffb703, 0xb26bd6, 0xff7aa2];
export const GUM_COLORS = [0xff5a8a, 0x5fe3a1, 0xffcf4a, 0x6fa8ff, 0xb26bd6, 0xffffff, 0xff8c1a];
export const COLA_PUSH_CAP = 3.2;   // max speed (tiles/s) a burglar can be shoved or dragged at
export const STEEL_REFUND = 0.75;   // share of its price a steel shelf pays back when burglars destroy it
export const FRUIT_DMG = 18, FRUIT_RADIUS = 1.15;   // one scattered fruit explosion
export const STATUE_RANGE = 5;      // the soda statue repairs everything within this many tiles (an 11x11 square around it)
export const STATUE_HEAL = 0.10;    // share of max HP it restores per second to each damaged item
export const STATUE_UNIT_HP = 150;
// ---------- Bosses: the first one comes on day 20, then one every 10th day (20, 30, 40, 50 ...), in the LAST wave of the night. They rotate: Bomb Expert, Gunslinger, Riding in Tandem, Door Robber, then it starts over ----------
// Bosses have 2 phases: below half HP they ENRAGE (no banner): they walk faster and everything they do (tricks, wind-ups, shots, summons) comes faster
export const RAGE_HP = 0.5, RAGE_SPEED = 1.3, RAGE_RATE = 1.6;
export const BOSS_ORDER = ['bombexpert', 'gunslinger', 'motoduo', 'doorrobber'];
export const BOSS_INFO = {
  bombexpert: { title: 'BOMBAMAN', sub: 'Lobs bombs, and sometimes rains 3 at once', icon: '💣' },
  gunslinger: { title: 'HOLDAPER', sub: 'Shotguns whatever blocks him. Calls 3 fast gunners', icon: '🔫' },
  motoduo:    { title: 'RIDING IN TANDEM', sub: 'Drives through the door and wrecks everything', icon: '🏍️' },
  doorrobber: { title: 'DOOR ROBBER', sub: 'His door tanks shots, slams the floor and flies like a boomerang', icon: '🚪' },
};
export const BOSS_START = 20, BOSS_EVERY = 10;   // the first boss night, and then a boss night every this many days
export const bossForDay = n => (n >= BOSS_START && (n - BOSS_START) % BOSS_EVERY === 0) ? BOSS_ORDER[((n - BOSS_START) / BOSS_EVERY) % BOSS_ORDER.length] : null;
// ---------- RAIDS: day 15, 25, 35, 45 ... (every 10th day, the days between the boss nights 20, 30, 40) open with a raid BEFORE the normal burglars come. They rotate: moto -> fire -> tornado -> incident, then it starts over ----------
// (on a boss night the raid comes first and the boss follows in the last wave. Set RAID_ON_BOSS_DAYS = false to skip the raid on those nights)
export const RAID_START = 15, RAID_EVERY = 10, RAID_ON_BOSS_DAYS = false;   // boss nights (20, 30, 40 ...) are boss only: a raid never shares a night with a boss
export const RAID_ORDER = ['moto', 'fire', 'tornado', 'incident', 'flood'];
export const RAID_INFO = {
  moto:     { title: 'MOTO RAID',        sub: '5 motor robbers ride in, one after another', icon: '🏍️' },
  fire:     { title: 'FIRE INCIDENT',    sub: 'A molotov robber sets the whole store ablaze, tile by tile', icon: '🔥' },
  tornado:  { title: 'ROBBER TORNADO',   sub: 'A twister of 20 robbers wrecks items, then scatters them across the room', icon: '🌪️' },
  flood:    { title: 'FLOOD CONTROL',    sub: 'A flash flood rushes in from the street: the current sweeps every robber faster towards the till', icon: '🌊' },
  incident: { title: 'ROBBER INCIDENT',  sub: '10 bat robbers go on a rampage: stuns and blockers do not stop them', icon: '⚾' },
};
export const raidForDay = n => (n >= RAID_START && (n - RAID_START) % RAID_EVERY === 0 && (RAID_ON_BOSS_DAYS || !bossForDay(n))) ? RAID_ORDER[((n - RAID_START) / RAID_EVERY) % RAID_ORDER.length] : null;
export const RAID_MOTOS = 5, RAID_MOTO_GAP = 0.9;          // moto raid: this many motor bandits, one every GAP seconds
export const RAID_BATS = 10, RAID_BAT_GAP = 0.8;            // robber incident: this many rampaging bat robbers
export const RAID_FIRE_STEP = 0.1, RAID_FIRE_TIME = 4.5, RAID_FIRE_MUL = 3;   // fire incident: seconds per ring of tiles the wave of fire moves, how long a tile burns, how hot it burns items
export const RAID_TORNADO_ROBBERS = 20, RTORN_TIME = 28, RTORN_SPEED = 2.4, RTORN_DMG = 45, RTORN_HITS_MIN = 3, RTORN_HITS_MAX = 5;   // robber tornado
// flood control raid: the water front rolls in from the street at FRONT_SPEED tiles/s; robbers standing in water walk (1 + BOOST) times as fast (the current pushes them along)
export const RAID_FLOOD_ROBBERS = 24, RAID_FLOOD_GAP = 0.75, FLOOD_FRONT_SPEED = 2.4, FLOOD_BOOST = 0.85, FLOOD_LEVEL = 0.11, FLOOD_DRAIN = 5, FLOOD_LAG = 0.7;
// how far the flood front has to travel to reach a point: distance in from the door wall, plus a lag the further you are from a doorway (the water comes in THROUGH the doors and fans out)
export function floodDepth(game, x, y) {
  const s0 = game.spawns && game.spawns[0]; if (!s0) return 0;
  const depth = (x - s0.x) * -s0.ox + (y - s0.y) * -s0.oy;
  if (depth < -0.5) return depth;   // the sidewalk is flooded all along the street
  const horiz = s0.side === 'bottom', u = horiz ? x : y; let dm = 1e9;
  for (const s of game.spawns) dm = Math.min(dm, Math.abs(u - (horiz ? s.x : s.y)));
  return depth + FLOOD_LAG * dm;
}
export const RAMPAGE_SPEED = 1.5, RAMPAGE_DMG = 40, RAMPAGE_HIT = 0.5;   // rampaging bats: speed multiplier, damage per swing, seconds per swing
export const RAID_HOLD_MAX = 80;   // safety: the night's normal burglars start after this many seconds even if the raid is not over
const ROBBER_INTRO = { sneak: 1, runner: 3, jacket: 4, vest: 5, molotov: 6, bruiser: 7, moto: 8, bat: 9, akyat: 10, snatcher: 11, tambay: 12 };   // the day each robber type first shows up
// money is kept in dollars inside the game (saves and balance stay the same); everything the player sees is shown in pesos
export const PESO = 64;
export const pesoN = n => Math.round(n * PESO).toLocaleString('en-US');
export const peso = n => '₱' + pesoN(n);
export const SLAM_DMG = 100;          // Door Robber floor slam: one-shots shelves and machines in the 3x3
// boss entrances: each boss does a show-off move before he comes through the door
export const AK_H = 9, AK_DROP = 1.7;   // Akyat Bahay: rope drop height and how long the rappel takes
export const ENT_BOMBS = 7, SMOKE_TIME = 10, SMOKE_ROWS = 3, DROP_TIME = 1.3, DROP_H = 18;   // Bomb Expert throws 7 bombs; smoke covers the 3 rows nearest the door; Door Robber himself falls from the sky for 1.3s
export const GUNNER_DMG = 5, GUNNER_RANGE = 2.4;   // gunners shoot machines that are close to them
export const TORNADO_CHANCE = 0.22;   // tornado attack is rare: only this share of roam drives ends in a spin
export const MOTODUO_GRID_TIME = 3;    // seconds of calm 'normal' driving between skills (was 7)
export const TORNADO_TIME = 7, TORNADO_R = 1.25, TORNADO_ITEM_DPS = 20, TORNADO_MAX = 3;
export const MOTODUO_MAX_SMASH = 3;  // the tandem wrecks at most 3 items when it crashes in, and at most 3 per roam drive
export const MOTODUO_ENTER_MUL = 3.6;   // the crash-in through the door is this many times the bike's normal speed (it wrecks everything it touches, no slow-down)
export const MOTODUO_RUSH = 42;       // seconds after it parks: the tandem stops playing around and races for the register  // one unit of statue stock repairs this much HP in total

// ---------- Build cards ----------
// 'shelf' is the shelf itself: place a new one on the floor. Tap any shelf to restock it.
export const ITEMS = {
  shelf: { id: 'shelf', kind: 'shelf', name: 'Shelf', cost: 18, color: 0xa0703f, sale: [3, 6],
    desc: 'A fully stocked shelf. Customers buy goods from it by day, burglars smash it by night. Tap a shelf to restock.' },
  cans: { id: 'cans', kind: 'tower', name: 'Vending Machine', cost: 45, range: 2.9, dmg: 8, rate: 1.5, wear: 1 / 150, color: 0xd9534f, sale: [3, 5],
    desc: 'Customers buy drinks from it. At night it shoots 3D cans that scatter on the floor. Overuse wears it out.' },
  sauce: { id: 'sauce', kind: 'tower', name: 'Hot Sauce Lobber', cost: 85, range: 3.7, dmg: 4, rate: 0.6, splash: 1.0, burn: 7, burnTime: 3.2, fireTime: 3, wear: 1 / 90, color: 0xf08a24, sale: [2, 4],
    desc: 'Lobs a glob of sauce over the shelves. Splash + burn over time.' },
  soda: { id: 'soda', kind: 'tower', name: 'Soda Fizz', cost: 100, range: 2.7, dmg: 5, rate: 0.7, splash: 1.15, slow: 0.5, slowTime: 2.4, wear: 1 / 110, color: 0x2fb6a6, sale: [3, 5],
    desc: 'Sprays fizzy soda that leaves a trail: splash damage + slows. Sometimes it goes into a rapid-fire frenzy... and then overheats.' },
  micro: { id: 'micro', kind: 'tower', name: 'Microwave', cost: 180, range: 2.3, dmg: 16, rate: 0.55, wear: 1 / 80, color: 0x8e96a8, sale: [5, 8],
    desc: 'Customers heat snacks in it. Zaps EVERY burglar nearby.' },
  coffee: { id: 'coffee', kind: 'tower', name: 'Coffee Machine', cost: 190, range: 2.85, area: 2, dmg: 9, rate: 0.6, buffTime: 1.5, buffRate: 1.2, wear: 1 / 90, color: 0x2a2d3a, sale: [4, 7],
    desc: 'Customers grab a cup. Splashes hot coffee over a 4x4 area around it, hurting EVERY burglar inside. Machines caught in the splash fire 20% faster for 1.5s.' },
  noodle: { id: 'noodle', kind: 'tower', name: 'Noodle Station', cost: 160, range: 3.6, dmg: 5, rate: 0.8, splash: 0.55, fuse: 1.1, push: 1.1, soak: 2, soakTime: 1.6, wear: 1 / 105, color: 0xf4f1e6, sale: [3, 6],
    desc: 'Customers get instant noodles. Lobs cup noodles that land, hiss for a moment, then detonate in a broth + noodle splash: a little damage, shove + soak.' },
  eggtray: { id: 'eggtray', kind: 'tower', name: 'Egg Tray', cost: 140, range: 3.4, dmg: 12, rate: 0.35, eggs: 5, boom: 0.85, wear: 1 / 100, color: 0x2f6fd0, sale: [3, 5],
    desc: 'Customers grab an egg. When burglars are near it rolls out 5 eggs that stop at different distances: step on one and it explodes, hurting everyone around it.' },
  mop: { id: 'mop', kind: 'trap', name: 'Mop & Bucket', cost: 20, uses: 12, color: 0xf2c94c,
    desc: 'Floor trap (not a wall). Slips burglars: stun + damage.' },
  hotdog: { id: 'hotdog', kind: 'tower', name: 'Hot Dog Launcher', cost: 130, range: 3.4, dmg: 15, rate: 1.3, bounces: 4, wear: 1 / 120, color: 0xe8a33d, sale: [3, 6],
    desc: 'Customers grab a hot dog. At night it fires hot dogs that BOUNCE from burglar to burglar.' },
  fridge: { id: 'fridge', kind: 'tower', name: 'Fridge', cost: 230, range: 3.2, dmg: 7, rate: 0.9, iceChance: 0.22, wear: 1 / 110, color: 0x9fd8ee, sale: [4, 7],
    desc: 'Customers buy frozen treats. Shoots milk and ice cream (chill + slow) and sometimes ice cubes that scatter on the floor and freeze burglars.' },
};
ITEMS.gum = { id: 'gum', kind: 'tower', name: 'Bubblegum Machine', cost: 120, range: 3.3, dmg: 3, rate: 0.55, burst: 5, wear: 1 / 85, color: 0xff7aa2, sale: [3, 5],
  desc: 'Customers buy gumballs. At night it fires 5 gumballs in a row that scatter and bounce across the floor on impact.' };
ITEMS.cola = { id: 'cola', kind: 'tower', name: 'Cola Dispenser', cost: 150, range: 2.8, dmg: 3, rate: 1.8, splash: 0.65, push: 2.6, soak: 4, soakTime: 2.4, wear: 1 / 130, color: 0xd6262b, sale: [3, 5],
  desc: 'Customers fill a cup. At night it sprays fizzy cola that shoves burglars back and keeps soaking them for damage.' };
ITEMS.atm = { id: 'atm', kind: 'tower', name: 'ATM', cost: 260, range: 2.8, dmg: 4, rate: 0.5, swirlR: 1.1, swirlTime: 1.5, swirlDps: 3, wear: 1 / 100, color: 0x2a5db0, sale: [6, 10],
  desc: 'Customers withdraw cash (fees included). At night it shoots receipts that leave a damaging zone, continuously hurting every burglar inside.' };
ITEMS.water = { id: 'water', kind: 'tower', name: 'Water Dispenser', cost: 130, range: 3.8, dmg: 7, rate: 0.4, count: 3, splash: 1.15, slow: 0.3, slowTime: 1.6, wear: 1 / 110, color: 0x4aa8ff, sale: [2, 4],
  desc: 'Customers fill a cup. At night it lobs 3 drops of water that each splash an area and slow burglars. Slow, but wide.' };
ITEMS.donut = { id: 'donut', kind: 'tower', name: 'Donut Tray', cost: 140, range: 3.6, dmg: 13, rate: 0.75, count: 3, speed: 9, back: 0.9, wear: 1 / 105, color: 0xff7aa2, sale: [3, 5],
  desc: 'Customers grab a donut. At night it throws 3 donuts in a row; a donut that hits a burglar flies back to the tray like a boomerang, hitting again on the way.' };
ITEMS.cereal = { id: 'cereal', kind: 'tower', name: 'Cereal Shelf', cost: 110, range: 3.6, dmg: 14, rate: 0.4, boxHp: 60, boxLife: 5, wear: 1 / 100, color: 0xff9f1c, sale: [3, 5],
  desc: 'Customers grab a box. At night it lobs a giant cereal box ahead of the burglars. It stands as a wall for 5 seconds: they must walk around or smash it.' };
ITEMS.tissue = { id: 'tissue', kind: 'tower', name: 'Tissue Dispenser', cost: 120, range: 4.5, dmg: 14, rate: 1.1, speed: 9.5, chill: 0.4, chillTime: 1.6, wear: 1 / 110, color: 0x8fb4e8, sale: [2, 4],
  desc: 'Customers pull a tissue. Only fires along its own row or column (never omni): a roll of tissue unrolls down the lane and pierces EVERY burglar on it.' };
ITEMS.bread = { id: 'bread', kind: 'tower', name: 'Bread Station', cost: 150, range: 2.9, area: 2, dmg: 9, rate: 1.5, loaves: 5, wear: 1 / 110, color: 0xd9953a, sale: [3, 5],
  desc: 'Customers grab a fresh loaf. When a burglar steps into the 4x4 area around it, 5 giant loaves rise up and keep orbiting, smacking everyone they touch, until the area is clear.' };
ITEMS.glasses = { id: 'glasses', kind: 'tower', name: 'Eyeglasses Stand', cost: 230, range: 5, dmg: 120, rate: 1, charge: 2, rest: 4, wear: 1 / 70, color: 0x39465c, sale: [4, 7],
  desc: 'Customers try on frames. Spots a burglar anywhere in a 10x10 area, charges for 2s, then fires a piercing laser that one-shots normal burglars. It has to rest for 4s afterwards.' };
ITEMS.choco = { id: 'choco', kind: 'tower', name: 'Chocolate Shelf', cost: 160, range: 4, dmg: 11, rate: 0.7, slow: 0.6, slowTime: 0.5, spikeLife: 0.9, stagger: 0.09, wear: 1 / 100, color: 0x6b3a22, sale: [3, 6],
  desc: 'Customers grab a chocolate bar. Only fires straight up, down, left or right: a row of 3D chocolate spikes pops out of every tile on the lane, hurting burglars and slowing them for 0.5s.' };
ITEMS.fan = { id: 'fan', kind: 'tower', name: 'Electric Fan Bundle', cost: 170, range: 2, area: 2, boostRate: 1.4, boostTime: 1.0, wear: 1 / 120, color: 0x6fa8ff, sale: [3, 6],
  desc: 'Customers pick up a fan. A support item: whenever a machine in the 5x5 area around it fires, the fans blow on it and it fires 40% faster for a moment. It never shoots by itself.' };
ITEMS.cerealbox = { id: 'cerealbox', kind: 'shelf', name: 'Cereal Box', cost: 0, hp: 60, cap: 0, color: 0xff9f1c,
  desc: 'A temporary wall made by the Cereal Shelf. It disappears after a few seconds.' };
// SKILL ITEMS: one-off tricks (not sellables). The mop is a floor trap; the other two are used at night and go off right where you drop them.
ITEMS.shakecola = { id: 'shakecola', kind: 'skill', name: 'Shaken Cola', cost: 55, fuse: 1.1, radius: 2.5, dmg: 16, push: 10, soak: 5, soakTime: 3.2, puddle: 3.6, puddleSlow: 0.5, color: 0xd6262b,
  desc: 'Night skill. Drop it and it erupts in a huge fizzy splash that blasts every burglar away and soaks them, splashing the whole grid around it. The sticky cola puddle then slows anyone who walks through.' };
ITEMS.cigs = { id: 'cigs', kind: 'skill', name: 'Cigarette Pack', cost: 70, count: 24, range: 5.4, spread: 3.6, interval: 0.2, radius: 1.05, dmg: 12, burn: 4, burnTime: 2.5, color: 0xd62828,
  desc: 'Night skill. Drop it and it lobs 24 lit cigarettes, one by one, at the burglars. Each one pops in a bigger blast when it hits the floor and sets them smouldering.' };
ITEMS.icecubes = { id: 'icecubes', kind: 'skill', name: 'Ice Cube Drop', cost: 80, fuse: 1.25, snap: 0.4, size: 3, radius: 1.5, dmg: 12, freeze: 2.2, slow: 0.6, slowTime: 3.5, zoneTime: 2.6, onItems: true, color: 0x8fd3f4,
  desc: 'Night skill. Can be dropped even on top of shelves and machines. A pile of ice falls from the ceiling, lands, then snaps in a 3x3 freeze that fades out. Burglars inside are frozen, slowed and hurt, and fires are put out.' };
ITEMS.bananas = { id: 'bananas', kind: 'skill', name: 'Banana Split', cost: 90, fuse: 0.9, count: 10, range: 4.6, spread: 3.2, interval: 0.1, radius: 1.0, dmg: 15, slip: 0.45, color: 0xffd93b,
  desc: 'Night skill. Drop the crate and it pops open, lobbing 10 bananas at the burglars. Each one explodes where it lands and makes burglars slip.' };
ITEMS.burger = { id: 'burger', kind: 'skill', name: 'All Out Burger', cost: 140, fuse: 0.75, hold: 5, size: 3, dmg: 22, stun: 0.6, sauceSlow: 0.45, sauceTime: 3.2, popR: 1.9, popDmg: 18, push: 6, minis: 20, miniDmg: 16, miniSpeed: 7.5, miniR: 0.65, popSplash: 0.9, onItems: true, color: 0xd9822b,
  desc: 'Night skill. Can be dropped even on top of shelves and machines. A giant 3x3 burger falls from the ceiling: burglars under it take damage and get splashed with sticky sauce. It then stands as a wall for 5 seconds, pops, and 20 tiny burgers fly out in a circle, hurting everyone they hit until they smash into the wall.' };
ITEMS.burgerwall = { id: 'burgerwall', kind: 'shelf', name: 'Giant Burger', cost: 0, hp: 900, cap: 0, color: 0xd9822b,
  desc: 'A temporary wall made by the All Out Burger.' };
ITEMS.goldapple = { id: 'goldapple', kind: 'skill', name: 'Golden Apple', cost: 160, fuse: 3, size: 3, boostRate: 1.8, boostDmg: 1.25, boostRange: 1.15, dmg: 24, push: 9, soak: 5, soakTime: 3, puddle: 3, puddleSlow: 0.5, color: 0xffc83a,
  desc: 'Night skill. For 3 seconds every machine fires faster, hits harder and reaches further (and does not wear out). Then the apple bursts in a golden 3x3 blast that shoves burglars away and soaks them in molten gold.' };
ITEMS.waterbottles = { id: 'waterbottles', kind: 'skill', name: 'Water Bottles', cost: 110, fuse: 0.95, scatter: 0.85, size: 5, bottles: 14, dmg: 14, push: 4.5, slow: 0.55, slowTime: 3.2, zoneTime: 3, color: 0x4fb4ff,
  desc: 'Night skill. A pack of water bottles falls from the ceiling and bursts open, scattering bottles all over the floor. A moment later they all burst together in a splash over a 5x5 grid: burglars inside are hurt, shoved and slowed, and every fire in the splash is put out.' };
ITEMS.chocobar = { id: 'chocobar', kind: 'skill', name: 'Chocolate Bar', cost: 120, fuse: 0.7, hold: 8, size: 3, dmg: 16, stun: 0.5, shield: 220, onItems: true, color: 0x6b3a22,
  desc: 'Night skill. Can be dropped even on top of shelves and machines. A giant 3x3 chocolate bar falls from the ceiling and stands as a sturdy fence for 8 seconds: burglars have to smash through it, and anything under it gets a thick chocolate shield that soaks up damage.' };
ITEMS.chocowall = { id: 'chocowall', kind: 'shelf', name: 'Chocolate Fence', cost: 0, hp: 800, cap: 0, color: 0x6b3a22,
  desc: 'A temporary wall made by the Chocolate Bar.' };
// ---- shelf family: all of these are "shelves" (burglars smash them, tap to restock), each with a twist ----
ITEMS.steel = { id: 'steel', kind: 'shelf', name: 'Steel Shelf', cost: 70, hp: 360, cap: MAX_STOCK * 3, foot: 3, onShelves: true, color: 0xaab2c0, sale: [4, 8],
  desc: 'Upgrades a row of 3 shelves into one steel shelf: holds all their stock and is much harder to smash. Pays back 75% of its price when destroyed.' };
ITEMS.fruit = { id: 'fruit', kind: 'shelf', name: 'Fruit Basket Shelf', cost: 40, hp: 80, cap: MAX_STOCK, color: 0xf08a24, sale: [4, 9],
  desc: 'A shelf of fresh fruit. When burglars smash it the fruit rolls out and blows up one by one, hurting everyone nearby.' };
ITEMS.statue = { id: 'statue', kind: 'shelf', name: 'Soda Statue', cost: 150, hp: 220, cap: 6, foot: 3, range: STATUE_RANGE, unitMul: 4, color: 0xd6262b,
  desc: 'A big 3x3 soda statue. While it has stock it keeps repairing every damaged shelf and machine within 5 tiles. Restock it when it runs dry.' };
ITEMS.fence = { id: 'fence', kind: 'shelf', name: 'Security Fence', cost: 10, hp: 140, cap: 0, color: 0xc9ced6,
  desc: 'A cheap, sturdy steel barrier. Burglars have to walk around it or smash through. Use it to build a maze.' };
export const BUILD_PRICE_MUL = 0.7;   // everything you build / place is 30% cheaper than the base prices above
for (const it of Object.values(ITEMS)) if (it.cost > 0) it.cost = Math.max(1, Math.round(it.cost * BUILD_PRICE_MUL));
export const SELLABLES = ['shelf', 'fence', 'cans', 'gum', 'fruit', 'sauce', 'soda', 'cola', 'steel', 'hotdog', 'micro', 'atm', 'statue', 'fridge', 'water', 'donut', 'cereal', 'tissue', 'coffee', 'noodle', 'eggtray', 'bread', 'glasses', 'choco', 'fan'];   // shelves + turrets: the things customers buy from
export const SKILLS = ['mop', 'shakecola', 'cigs', 'icecubes', 'bananas', 'burger', 'goldapple', 'waterbottles', 'chocobar'];
// Day one: only the shelf, the vending machine and the bubble gum machine. Everything else has to be reached (a day) AND bought (store profit).
export const BASE_UNLOCKS = ['shelf', 'cans', 'gum'];
// Unlocking is paid with the run's own cash (store profit), from the build menu. Each run starts with only the base items.
export const UNLOCKS = { hotdog: 35, sauce: 40, soda: 45, micro: 80, cola: 55, water: 60, fence: 25, steel: 70, fruit: 30, fridge: 90, cereal: 70, eggtray: 80, tissue: 85, noodle: 90, donut: 100, coffee: 110, bread: 120, glasses: 170, atm: 130, statue: 150, choco: 140, fan: 150 };   // much cheaper than before. Skill items are NOT here: they unlock by goals (SKILL_UNLOCKS)
// The first day each item can be bought. Each one arrives with the robber that needs it (robbers appear: runner day 3, jacket 4, vest 5, molotov 6, bruiser 7, motor bandit 8, bat 9).
export const UNLOCK_DAY = {   // exactly ONE new item per day
  hotdog: 2, sauce: 3, soda: 4, micro: 5, cola: 6, water: 7, fence: 8, steel: 9, fruit: 10, fridge: 11, cereal: 12, eggtray: 13, tissue: 14, noodle: 15, donut: 16, coffee: 17, atm: 18, statue: 19, bread: 20, glasses: 21, choco: 22, fan: 23,
};
// Skill items unlock by doing things, never by money or day. done() is checked all the time; prog() is [have, need] for the menu.
const maxed = (g, ...ids) => ids.every(t => g.countOf(t) >= g.limitOf(t));
export const SKILL_UNLOCKS = {
  mop:       { text: 'Finish day 10', done: g => g.wave >= 10, prog: g => [Math.min(g.wave, 10), 10] },
  shakecola: { text: 'Have the max Soda Fizz and Cola Dispensers in your store', done: g => maxed(g, 'soda', 'cola'),
               prog: g => [Math.min(g.countOf('soda'), g.limitOf('soda')) + Math.min(g.countOf('cola'), g.limitOf('cola')), g.limitOf('soda') + g.limitOf('cola')] },
  icecubes:  { text: 'Put a Fridge in your store', done: g => g.countOf('fridge') >= 1, prog: g => [Math.min(g.countOf('fridge'), 1), 1] },
  cigs:      { text: 'Defeat 150 robbers', done: g => g.kills >= 150, prog: g => [Math.min(g.kills, 150), 150] },
  bananas:   { text: 'Put 10 Fruit Basket Shelves in your store', done: g => g.countOf('fruit') >= 10, prog: g => [Math.min(g.countOf('fruit'), 10), 10] },
  burger:    { text: 'Have 5 Hot Dog Launchers and 5 Hot Sauce Lobbers in your store', done: g => g.countOf('hotdog') >= 5 && g.countOf('sauce') >= 5,
               prog: g => [Math.min(g.countOf('hotdog'), 5) + Math.min(g.countOf('sauce'), 5), 10] },
  goldapple: { text: 'Put 20 Fruit Basket Shelves in your store', done: g => g.countOf('fruit') >= 20, prog: g => [Math.min(g.countOf('fruit'), 20), 20] },
  waterbottles: { text: 'Have the max Water Dispensers in your store', done: g => maxed(g, 'water'), prog: g => [Math.min(g.countOf('water'), g.limitOf('water')), g.limitOf('water')] },
  chocobar:  { text: 'Have the max Chocolate Shelves in your store', done: g => maxed(g, 'choco'), prog: g => [Math.min(g.countOf('choco'), g.limitOf('choco')), g.limitOf('choco')] },
};
// the build menu lists everything in the order it unlocks: day 1 items first, then day 2, day 3 ... then the skill items
const dayKey = id => SKILLS.includes(id) ? 10000 + SKILLS.indexOf(id) : (UNLOCK_DAY[id] ?? 1) * 100 + (Object.keys(UNLOCK_DAY).indexOf(id) + 1);
export const BUILD_ORDER = [...SELLABLES, ...SKILLS].sort((x, y) => dayKey(x) - dayKey(y));
export const MAX_ROOM = 4;
export const MAX_PERMIT = 12;
export const PERMIT_FOR_RENO = [3, 6, 9, 12];   // store permit level you need for the 1st / 2nd / 3rd / 4th renovation
// how many of each thing you may place before the first renovation; every renovation raises each limit (by half the base, at least 1)
export const ITEM_LIMITS = { shelf: 20, fence: 20, fruit: 20, steel: 4, statue: 1, cans: 6, gum: 4, sauce: 5, soda: 4, cola: 3, hotdog: 5, micro: 2, atm: 2, fridge: 2, mop: 8, water: 3, donut: 3, cereal: 3, tissue: 3, coffee: 2, noodle: 3, eggtray: 3, bread: 2, glasses: 2, choco: 3, fan: 2 };
export const limitGrow = base => Math.max(1, Math.round(base / 2));
export const RENO_COST = [500, 1200, 2200, 3600];   // cash price of the next room level (RENOVATE tab)
export const MAX_LEVEL = 3;

// ---------- Enemies ----------
export const ENEMIES = {
  // abil: weights for the random night tricks (bomb = lob a bomb at a turret/shelf, dash = charge in a random direction); cd = seconds between tricks
  sneak:  { name: 'Sneak',   hp: 24,  push: 10, speed: 1.5,  steal: 1, bounty: 4,  armor: 0, cost: 1, abil: { bomb: 3, dash: 1 }, cd: 7 },
  runner: { name: 'Runner',  hp: 14,  push: 8,  speed: 2.5,  steal: 1, bounty: 4,  armor: 0, cost: 1, abil: { bomb: 1, dash: 4 }, cd: 5 },
  vest:   { name: 'Vest',    hp: 45,  push: 16, speed: 1.25,  steal: 1, bounty: 7,  armor: 3, cost: 2, abil: { bomb: 2, dash: 2 }, cd: 7 },
  bruiser:{ name: 'Bruiser', hp: 95,  push: 32, speed: 1.0, steal: 2, bounty: 12, armor: 1, cost: 3, abil: { bomb: 1, dash: 3 }, cd: 6, dashMul: 1.6 },
  // new robbers. noSlow = immune to slow and freeze. molo = molotov throw weight, smash = bat swing weight
  jacket: { name: 'Jacket',  hp: 70,  push: 14, speed: 1.15, steal: 1, bounty: 9,  armor: 1, cost: 2, abil: { bomb: 2, dash: 2 }, cd: 7, noSlow: true },
  molotov:{ name: 'Molotov', hp: 40,  push: 10, speed: 1.3,  steal: 1, bounty: 9,  armor: 0, cost: 2, abil: { molo: 4, dash: 1 }, cd: 5 },
  moto:   { name: 'Motor Bandit', hp: 50, push: 0, speed: 4, steal: 0, bounty: 10, armor: 1, cost: 3, abil: {}, cd: 99 },
  bat:    { name: 'Bat',     hp: 110, push: 24, speed: 1.1,  steal: 2, bounty: 14, armor: 1, cost: 3, abil: { smash: 1 }, cd: 3.2 },
  // Akyat Bahay: rappels into the store on a rope, then climbs over shelves and machines (walks on top of them) straight for the register. bk: 'akyat'
  akyat:  { name: 'Akyat Bahay', hp: 65, push: 0, speed: 1.3, steal: 2, bounty: 14, armor: 1, cost: 3, abil: {}, cd: 99, bk: 'akyat' },
  snatcher: { name: 'Snatcher', hp: 22, push: 6, speed: 2.9, steal: 1, bounty: 7, armor: 0, cost: 1, abil: { dash: 5 }, cd: 4 },
  tambay: { name: 'Tambay',  hp: 90,  push: 20, speed: 0.9, steal: 1, bounty: 10, armor: 1, cost: 2, abil: { bomb: 3, dash: 1 }, cd: 6 },
  // ----- BOSSES (boss: true). bk = a custom behaviour handled in bossAct() -----
  bombexpert: { name: 'Bombaman', hp: 320, push: 70, speed: 0.95, steal: 5, bounty: 80, armor: 2, cost: 0, abil: { bomb: 3, dash: 2 }, cd: 3.5, dashMul: 1.6, boss: true },
  gunslinger: { name: 'Holdaper', hp: 520, push: 50, speed: 1.0, steal: 5, bounty: 90, armor: 2, cost: 0, abil: {}, cd: 99, boss: true, bk: 'gunslinger' },
  gunner:     { name: 'Gunner', hp: 30, push: 6, speed: 3.6, steal: 1, bounty: 5, armor: 0, cost: 0, abil: {}, cd: 99, bk: 'gunner' },
  motoduo:    { name: 'Riding in Tandem', hp: 600, push: 0, speed: 3.2, steal: 5, bounty: 100, armor: 2, cost: 0, abil: {}, cd: 99, boss: true, bk: 'motoduo', noSlow: true },
  doorrobber: { name: 'Door Robber', hp: 560, push: 60, speed: 0.8, steal: 6, bounty: 100, armor: 3, cost: 0, abil: {}, cd: 5, boss: true, bk: 'doorrobber', shield: 0.7 },
};

// ---------- Restock upgrades (random per night) ----------
const hasTower = (g, t) => g.towers.some(x => x.type === t);
// ---------- Rarity: every card is drawn at a random rarity and its strength scales with it (uncommon = the base value) ----------
export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const RARITY_MUL = { common: 0.6, uncommon: 1, rare: 1.6, epic: 2.6, legendary: 4 };
export const RARITY_NAME = { common: 'COMMON', uncommon: 'UNCOMMON', rare: 'RARE', epic: 'EPIC', legendary: 'LEGENDARY', perma: 'KINSENAS' };
// better rarities get likelier as the days go on (day 1: legendary ~1%, day 30: ~7%)
export const rarityWeights = n => ({ common: Math.max(20, 62 - n * 1.2), uncommon: 28, rare: Math.min(24, 8 + n * 0.5), epic: Math.min(14, 1.5 + n * 0.35), legendary: Math.min(8, 0.5 + n * 0.2) });
// a card definition: d(m) is the description, a(g, m) the effect, m the rarity multiplier. from = the first day it can show up (new cards keep joining the pool)
const U = (id, icon, name, from, d, a, avail) => ({ id, icon, name, from, d, a, avail });
const P = (x, m) => Math.round(x * m * 10) / 10;           // base percent x scaled by the rarity
const up = (x, m) => 1 + x * m / 100, down = (x, m) => Math.max(0.2, 1 - x * m / 100);
const PS = n => '₱' + Math.round(n * 64).toLocaleString('en-US');
const extra = m => m >= 4 ? 2 : 1;                         // discrete +1 cards give +2 at legendary
const dmgCard = (id, icon, name, from, tower, tname, x = 10) => U(id, icon, name, from, m => `${tname} damage +${P(x, m)}%.`, (g, m) => g.mods.dmg[tower] *= up(x, m), g => hasTower(g, tower));
const rateCard = (id, icon, name, from, tower, tname, x = 8) => U(id, icon, name, from, m => `${tname} fire ${P(x, m)}% faster.`, (g, m) => g.mods.rate[tower] *= up(x, m), g => hasTower(g, tower));
export const UPGRADES = [
  dmgCard('cansdmg', '🥫', 'Extended Shelf Life', 1, 'cans', 'Vending Machine'),
  rateCard('cansrate', '⚡', 'Stock Boy Speedrun', 1, 'cans', 'Vending Machines'),
  U('burn', '🔥', 'Ghost Pepper Batch', 1, m => `Burn damage +${P(20, m)}% (Hot Sauce).`, (g, m) => g.mods.burn *= up(20, m), g => hasTower(g, 'sauce')),
  rateCard('sauceRate', '🌶️', 'Squeeze Bottles', 1, 'sauce', 'Hot Sauce Lobbers'),
  dmgCard('sauceDmg', '🍅', 'Hotter Sauce', 2, 'sauce', 'Hot Sauce'),
  U('shaken', '🫧', 'Shaken, Not Stirred', 1, m => `Soda splash +${P(10, m)}% radius and +${P(8, m)}% damage.`, (g, m) => { g.mods.splash *= up(10, m); g.mods.dmg.soda *= up(8, m); }, g => hasTower(g, 'soda')),
  U('brainfreeze', '🧊', 'Brain Freeze', 1, m => `Soda slows ${P(6, m)}% harder.`, (g, m) => g.mods.slow = Math.min(0.85, g.mods.slow + 0.06 * m), g => hasTower(g, 'soda')),
  dmgCard('espresso', '☕', 'Double Shot', 1, 'coffee', 'Coffee Machine', 12),
  rateCard('defrost', '⏱️', 'Turbo Defrost', 1, 'micro', 'Microwaves pulse', 10),
  dmgCard('fork', '🍴', 'Metal Fork Inside', 1, 'micro', 'Microwave', 12),
  U('bounce', '🌭', 'Extra Long Hot Dogs', 1, m => `Hot dogs bounce ${extra(m)} more time${extra(m) > 1 ? 's' : ''}.`, (g, m) => g.mods.bounce += extra(m), g => hasTower(g, 'hotdog')),
  dmgCard('mustard', '🟡', 'Spicy Mustard', 1, 'hotdog', 'Hot Dog Launcher', 15),
  rateCard('hotdogRate', '🔥', 'Grill Master', 3, 'hotdog', 'Hot Dog Launchers'),
  U('cold', '❄️', 'Deep Freeze', 1, m => `Fridges shoot ice cubes +${P(5, m)}% more often.`, (g, m) => g.mods.ice += 0.05 * m, g => hasTower(g, 'fridge')),
  dmgCard('dairy', '🥛', 'Fresh Dairy', 1, 'fridge', 'Fridge'),
  U('gumpack', '🍬', 'Family Size Pack', 1, m => `Bubblegum Machines fire ${extra(m)} more gumball${extra(m) > 1 ? 's' : ''} per burst.`, (g, m) => g.mods.gumExtra += extra(m), g => hasTower(g, 'gum')),
  dmgCard('gumdmg', '🍭', 'Sugar Rush', 1, 'gum', 'Bubblegum'),
  U('colafizz', '🍾', 'Extra Carbonation', 1, m => `Cola shoves ${P(15, m)}% harder and soaks ${P(12, m)}% more.`, (g, m) => { g.mods.push *= up(15, m); g.mods.soak *= up(12, m); }, g => hasTower(g, 'cola')),
  rateCard('colarate', '⛲', 'Fountain Pressure', 1, 'cola', 'Cola Dispensers'),
  dmgCard('coladmg', '🥤', 'Syrup Concentrate', 5, 'cola', 'Cola'),
  U('paperjam', '🌀', 'Paper Jam', 1, m => `ATM receipt swirls last ${P(15, m)}% longer and hit ${P(8, m)}% harder.`, (g, m) => { g.mods.swirlTime *= up(15, m); g.mods.swirlDmg *= up(8, m); }, g => hasTower(g, 'atm')),
  rateCard('atmrate', '💳', 'Overdraft Fees', 1, 'atm', 'ATMs print'),
  dmgCard('atmdmg', '🏧', 'Fee Hike', 5, 'atm', 'ATM'),
  U('ripefruit', '🍉', 'Ripe Fruit', 1, m => `Fruit explosions hit ${P(15, m)}% harder.`, (g, m) => g.mods.fruitDmg *= up(15, m), g => g.shelves.some(s => s.type === 'fruit')),
  U('statuefast', '🗿', 'Fizzy Fix', 1, m => `Soda Statues repair ${P(15, m)}% faster.`, (g, m) => g.mods.statueRate *= up(15, m), g => g.shelves.some(s => s.type === 'statue')),
  U('bigjug', '🚰', 'Big Jug', 1, m => `Water Dispensers lob ${extra(m)} more drop${extra(m) > 1 ? 's' : ''} per volley.`, (g, m) => g.mods.waterExtra += extra(m), g => hasTower(g, 'water')),
  U('coldwater', '💦', 'Ice Cold Water', 1, m => `Water splashes are ${P(8, m)}% wider and hit ${P(6, m)}% harder.`, (g, m) => { g.mods.waterR *= up(8, m); g.mods.dmg.water *= up(6, m); }, g => hasTower(g, 'water')),
  U('dozen', '🍩', "Baker's Dozen", 1, m => `Donut Trays throw ${extra(m)} more donut${extra(m) > 1 ? 's' : ''} per volley.`, (g, m) => g.mods.donutExtra += extra(m), g => hasTower(g, 'donut')),
  dmgCard('glaze', '🍯', 'Extra Glaze', 1, 'donut', 'Donut'),
  U('familybox', '📦', 'Family Size Box', 1, m => `Cereal walls last ${Math.max(1, Math.round(m))} s longer and have ${P(20, m)}% more HP.`, (g, m) => { g.mods.boxLife += Math.max(1, Math.round(m)); g.mods.boxHp *= up(20, m); }, g => hasTower(g, 'cereal')),
  rateCard('breakfast', '🥣', 'Breakfast Rush', 1, 'cereal', 'Cereal Shelves'),
  dmgCard('cerealdmg', '🌾', 'Sugary Coating', 6, 'cereal', 'Cereal Shelf'),
  dmgCard('triple', '🧻', 'Triple Ply', 1, 'tissue', 'Tissue Dispenser'),
  rateCard('quickroll', '📏', 'Quick Unroll', 1, 'tissue', 'Tissue Dispensers'),
  dmgCard('broth', '🍜', 'Extra Broth', 4, 'noodle', 'Noodle Station'),
  dmgCard('freerange', '🥚', 'Free Range', 4, 'eggtray', 'Egg Tray'),
  dmgCard('crustybread', '🍞', 'Extra Crusty Crust', 20, 'bread', 'Bread Station'),
  rateCard('freshbatch', '🥖', 'Fresh Out the Oven', 20, 'bread', 'Bread Stations', 10),
  dmgCard('prescription', '👓', 'Prescription Lenses', 21, 'glasses', 'Eyeglasses Stand', 12),
  rateCard('bluelight', '🕶️', 'Blue-Light Capacitor', 21, 'glasses', 'Eyeglasses Stands charge and cool down', 10),
  dmgCard('darkchoc', '🍫', 'Extra Dark Chocolate', 22, 'choco', 'Chocolate Shelf', 12),
  rateCard('cocoarush', '🍬', 'Cocoa Rush', 22, 'choco', 'Chocolate Shelves'),
  U('turbofan', '🌀', 'Turbo Blades', 23, m => `Electric Fan boost +${P(8, m)}%.`, (g, m) => g.mods.rate.fan *= up(8, m), g => hasTower(g, 'fan')),
  U('maint', '🔧', 'Maintenance Contract', 2, m => `Turrets wear out ${P(15, m)}% slower.`, (g, m) => g.mods.wear *= down(15, m), g => g.towers.some(t => t.kind === 'tower')),
  U('casing', '🛡️', 'Reinforced Casing', 2, m => `Turrets +${P(25, m)}% HP vs bombs and dashes (heals them).`, (g, m) => { const k = up(25, m); g.mods.towerHp *= k; g.towers.forEach(t => { if (t.kind === 'tower') { t.maxhp *= k; t.hp = t.maxhp; } }); }, g => g.towers.some(t => t.kind === 'tower')),
  U('mirror', '🪞', 'Convex Mirror', 1, m => `All tower range +${P(4, m)}%.`, (g, m) => g.mods.range *= up(4, m)),
  U('coffee', '☕', 'Bottomless Coffee', 1, m => `All towers fire ${P(3, m)}% faster.`, (g, m) => g.mods.rateAll *= up(3, m)),
  U('bulk', '📦', 'Bulk Order', 1, m => `Everything costs ${P(4, m)}% less (restocking too).`, (g, m) => g.mods.cost *= down(4, m)),
  U('cash', '💵', 'Employee Discount', 1, m => `+${PS(10 * m)} right now.`, (g, m) => g.cash += Math.round(10 * m)),
  U('tips', '🫙', 'Tip Jar', 1, m => `Burglar bounties +${P(8, m)}%.`, (g, m) => g.mods.cash *= up(8, m)),
  U('bestseller', '📈', 'Bestseller', 1, m => `Customers spend ${P(5, m)}% more on every purchase.`, (g, m) => g.mods.shelfPay *= up(5, m)),
  U('rush', '🛒', 'Rush Hour', 1, m => `${P(5, m)}% more customers each morning.`, (g, m) => g.mods.crowd *= up(5, m)),
  U('bolts', '🔩', 'Bolted Down', 1, m => `All shelves +${P(25, m)}% HP (heals them).`, (g, m) => { const k = up(25, m); g.mods.shelfHp *= k; g.shelves.forEach(s => { s.maxhp *= k; s.hp = s.maxhp; }); }),
  U('sign', '⚠️', 'Wet Floor Sign', 1, m => `Mops last +${extra(m) * 2} slips and stun a bit longer.`, (g, m) => { g.mods.mopUses += extra(m) * 2; g.mods.mopStun += 0.05 * m; g.traps.forEach(t => t.uses += extra(m) * 2); }),
  U('lucky', '🎟️', 'Lucky Scratcher', 3, m => `+${P(5, m)}% chance to crit (x2) with all towers.`, (g, m) => g.mods.crit += 0.05 * m / 1),
  U('overtime', '⏫', 'Overtime', 1, m => `Fully services ${extra(m) + (m >= 2.6 ? 1 : 0)} random turret${extra(m) + (m >= 2.6 ? 1 : 0) > 1 ? 's' : ''} (repairs, resets wear).`, (g, m) => { const k = extra(m) + (m >= 2.6 ? 1 : 0), c = g.towers.filter(t => t.kind === 'tower' && !t.broken); for (let i = 0; i < k && c.length; i++) { const t = c.splice(Math.floor(g.rng() * c.length), 1)[0]; t.wear = 0; t.hp = t.maxhp; t.warned = false; } }, g => g.towers.some(t => t.kind === 'tower' && !t.broken)),
  // cards that join the pool as the days go by
  U('hotstreak', '🎯', 'Hot Streak', 3, m => `All machine damage +${P(4, m)}%.`, (g, m) => g.mods.globalDmg *= up(4, m)),
  U('insurance', '🧾', 'Insurance Claim', 3, m => `Repairs every machine and shelf, and pays ${PS(3 * m)}.`, (g, m) => { for (const t of g.towers) if (t.kind === 'tower') { t.hp = t.maxhp; t.wear = 0; t.broken = null; t.warned = false; } for (const s of g.shelves) s.hp = s.maxhp; g.cash += Math.round(3 * m); }),
  U('display', '🪟', 'Window Display', 6, m => `Customers +${P(4, m)}% and they spend ${P(3, m)}% more.`, (g, m) => { g.mods.crowd *= up(4, m); g.mods.shelfPay *= up(3, m); }),
  U('guard', '💂', 'Security Guard', 8, m => `Shelves +${P(12, m)}% HP, machines +${P(8, m)}% HP (heals them).`, (g, m) => { const a = up(12, m), b = up(8, m); g.mods.shelfHp *= a; g.mods.towerHp *= b; g.shelves.forEach(s => { s.maxhp *= a; s.hp = s.maxhp; }); g.towers.forEach(t => { if (t.kind === 'tower') { t.maxhp *= b; t.hp = t.maxhp; } }); }, g => g.shelves.length > 0 || g.towers.length > 0),
  U('coldchain', '🥶', 'Cold Chain', 7, m => `All slows ${P(3, m)}% stronger.`, (g, m) => g.mods.slow = Math.min(0.85, g.mods.slow + 0.03 * m), g => hasTower(g, 'soda') || hasTower(g, 'fridge') || hasTower(g, 'water')),
  U('nozzle', '🚿', 'Wide Nozzle', 9, m => `Splash radius +${P(6, m)}%.`, (g, m) => g.mods.splash *= up(6, m), g => hasTower(g, 'soda') || hasTower(g, 'sauce')),
  U('coupons', '✂️', 'Coupon Book', 12, m => `Everything costs ${P(2, m)}% less and customers spend ${P(2, m)}% more.`, (g, m) => { g.mods.cost *= down(2, m); g.mods.shelfPay *= up(2, m); }),
  U('megasale', '🏷️', 'Mega Sale', 10, m => `All machines +${P(3, m)}% damage and ${P(3, m)}% faster fire.`, (g, m) => { g.mods.globalDmg *= up(3, m); g.mods.rateAll *= up(3, m); }),
  U('gym', '💪', 'Gym Membership', 1, m => `All machine damage +${P(6, m)}%.`, (g, m) => g.mods.globalDmg *= up(6, m)),
  U('empdisc', '🏷️', 'Employee Discount Card', 1, m => `Everything costs ${P(4, m)}% less.`, (g, m) => g.mods.cost *= down(4, m)),
  U('suppconn', '📦', 'Supplier Connections', 2, m => `+${extra(m)} card to choose from every morning.`, (g, m) => g.mods.choiceBonus = (g.mods.choiceBonus || 0) + extra(m)),
  U('retpol', '🔄', 'Return Policy', 2, m => `+${extra(m)} restock reroll${extra(m) > 1 ? 's' : ''}.`, (g, m) => { g.rerolls += extra(m); }),
  U('bank', '🏦', 'Small Business Loan', 14, m => `+${PS(25 * m)} right now.`, (g, m) => g.cash += Math.round(25 * m)),
];
// A drawn card: the definition + a rarity (its numbers and its text follow the rarity)
export const makeCard = (def, rarity = 'uncommon') => { const m = RARITY_MUL[rarity]; return { id: def.id, icon: def.icon, name: def.name, rarity, desc: def.d(m), apply: g => def.a(g, m) }; };
export const cardKey = u => u.id + ':' + u.rarity;

// ---------- KINSENAS BONUS SWELDO (permanent run cards): the morning after every boss you defeat you draw from these instead. They last for the whole run and are NOT kept in other saves ----------
export const isPermaDay = clearedNight => bossForDay(clearedNight) !== null;   // clearedNight = the night that was just survived
const nShelves = g => g.shelves.filter(s => s.ttl === undefined && (ITEMS[s.type].cap || 0) > 0).length;
export const KILL_SWELDO_PESO = 30;     // Kill Sweldo card: pesos paid per burglar defeated, after the night
export const PERMA = [
  { id: 'p_greed', icon: '🤑', name: 'GREED', desc: `Every morning gain ${'₱' + (10 * 64).toLocaleString('en-US')} for every shelf in your store.` },
  { id: 'p_iceRain', icon: '🧊', name: 'Rain of Ice', desc: 'Every 20 defeated burglars, 3 Ice Cube Drops fall on burglars for free.' },
  { id: 'p_midas', icon: '👑', name: 'Midas Touch', desc: 'Burglar bounties +30%, permanently.', apply: g => g.mods.cash *= 1.3 },
  { id: 'p_pickpocket', icon: '🪙', name: 'Loose Change', desc: `Every defeated burglar drops an extra ${'₱' + (1 * 64)}.` },
  { id: 'p_nightshift', icon: '🌙', name: 'Night Shift Pay', desc: 'The bonus for clearing a night is doubled.' },
  { id: 'p_bossbounty', icon: '🏆', name: 'Bounty Hunter', desc: 'Bosses pay out 3x their bounty.' },
  { id: 'p_loyalty', icon: '💳', name: 'Loyalty Program', desc: 'Customers spend 20% more on every purchase.', apply: g => g.mods.shelfPay *= 1.2 },
  { id: 'p_grand', icon: '🎉', name: 'Grand Reopening', desc: '25% more customers every morning.', apply: g => g.mods.crowd *= 1.25 },
  { id: 'p_wholesale', icon: '🏷️', name: 'Wholesale Deal', desc: 'Everything costs 12% less, permanently.', apply: g => g.mods.cost *= 0.88 },
  { id: 'p_concrete', icon: '🧱', name: 'Concrete Shelves', desc: 'All shelves +50% HP (heals them).', apply: g => { g.mods.shelfHp *= 1.5; g.shelves.forEach(s => { s.maxhp *= 1.5; s.hp = s.maxhp; }); } },
  { id: 'p_plating', icon: '🛡️', name: 'Armor Plating', desc: 'All machines +50% HP (heals them).', apply: g => { g.mods.towerHp *= 1.5; g.towers.forEach(t => { if (t.kind === 'tower') { t.maxhp *= 1.5; t.hp = t.maxhp; } }); } },
  { id: 'p_overclock', icon: '⚡', name: 'Overclock', desc: 'All machines fire 12% faster.', apply: g => g.mods.rateAll *= 1.12 },
  { id: 'p_sharp', icon: '🎯', name: 'Sharpshooter', desc: 'All machine damage +15%.', apply: g => g.mods.globalDmg *= 1.15 },
  { id: 'p_reach', icon: '🔭', name: 'Long Reach', desc: 'All machine range +10%.', apply: g => g.mods.range *= 1.1 },
  { id: 'p_lucky', icon: '🍀', name: 'Four-Leaf Clover', desc: '+10% chance to crit (x2) with all machines.', apply: g => g.mods.crit += 0.1 },
  { id: 'p_frost', icon: '❄️', name: 'Permafrost', desc: 'Slows are stronger and fridges throw ice cubes +10% more often.', apply: g => { g.mods.slow = Math.min(0.85, g.mods.slow + 0.1); g.mods.ice += 0.1; } },
  { id: 'p_maint', icon: '🔧', name: 'Maintenance Crew', desc: 'Machines wear out 35% slower.', apply: g => g.mods.wear *= 0.65 },
  { id: 'p_inspect', icon: '🧰', name: 'Morning Inspection', desc: 'At the start of every day all machines and shelves are fully repaired and un-worn.' },
  { id: 'p_chain', icon: '💥', name: 'Chain Reaction', desc: 'Every 15 defeated burglars, a shockwave hurts every burglar in the store.' },
  { id: 'p_killpay', icon: '💸', name: 'Kill Sweldo', desc: `After every night, gain ${'₱' + KILL_SWELDO_PESO} for every burglar you defeated that night.` },
  { id: 'p_proj', icon: '➕', name: 'Extra Ammo', desc: 'Every machine fires +1 projectile.', apply: g => { g.mods.projExtra = (g.mods.projExtra || 0) + 1; } },
  { id: 'p_13th', icon: '🎁', name: '13th Month Pay', desc: `Every morning gain ${'₱' + (1500).toLocaleString('en-US')}.` },
  { id: 'p_supplier', icon: '📦', name: 'Supplier Contract', desc: '+1 card to choose from every morning and +1 reroll now.', apply: g => { g.mods.choiceBonus = (g.mods.choiceBonus || 0) + 1; g.rerolls += 1; } },
].map(p => ({ perma: true, rarity: 'perma', apply: () => {}, ...p }));

// The old paycheck shop is gone (the export stays empty so older imports don't break). Bonus cards are bought with store cash instead:
export const META = [];
// ---------- Bonus cards: pay cash in the morning, open a pile of cards at once, and ALL of them are activated ----------
export const BONUS_CARDS = {
  morning:  { id: 'morning',  icon: '🎴', name: 'Open Bonus Card', n: 10, peso: 50000,  desc: 'Opens 10 random morning cards at once and activates every one of them.' },
  kinsenas: { id: 'kinsenas', icon: '💰', name: 'Kinsenas Bonus Sweldo', n: 5, peso: 100000, desc: 'Opens 5 random permanent Kinsenas cards and activates every one of them.' },
};
// Room expansion: every level makes the (square) store 2 tiles wider and taller. Applies to the next new store.
export const ROOM_UPGRADE = { id: 'room', icon: '📐', name: 'Bigger Starting Store', desc: 'New stores start 2 tiles wider and taller / level (you can also renovate in the build menu)', max: MAX_ROOM, cost: l => 120 + l * 140 };
// Every machine except the starter ones is a one-time purchase.
export const UNLOCK_ICONS = { shakecola: '🍾', cigs: '🚬', icecubes: '🧊', bananas: '🍌', burger: '🍔', goldapple: '🍏', waterbottles: '💧', chocobar: '🍫', mop: '🧹', sauce: '🌶️', gum: '🍬', soda: '🥤', cola: '🍹', hotdog: '🌭', micro: '🍲', atm: '🏧', fridge: '🧊', fence: '🚧', fruit: '🍎', steel: '🗄️', statue: '🗿', water: '🚰', donut: '🍩', cereal: '🥣', tissue: '🧻', coffee: '☕', noodle: '🍜', eggtray: '🥚', bread: '🍞', glasses: '👓', choco: '🍫', fan: '💨' };
export const UNLOCK_META = Object.keys(UNLOCKS).map(id => ({
  id: 'u_' + id, item: id, icon: UNLOCK_ICONS[id], name: ITEMS[id].name, desc: 'Unlocks this in the build menu.', max: 1, cost: () => UNLOCKS[id],
}));

function mulberry32(a) {
  const f = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.get = () => a; f.set = v => { a = v; };   // the generator state can be saved and restored
  return f;
}

const idx = (x, y) => y * COLS + x;
const NB = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const hm = t => { const H = Math.floor(t) % 24, M = Math.floor((t % 1) * 6) * 10; return `${(H + 11) % 12 + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };

export class Game {
  constructor(opts = {}) {
    const meta = opts.meta || {};
    this.meta = meta;
    this.room = Math.min(MAX_ROOM, meta.room || 0);
    setRoom(this.room);
    this.permit = this.room ? PERMIT_FOR_RENO[this.room - 1] : 1;   // a store that starts bigger already has the permit for it
    this.seed = opts.seed ?? ((Math.random() * 4294967296) >>> 0);
    this.rng = mulberry32(this.seed);
    this.on = null;
    this.nextId = 1;
    this.time = 0;
    // prep (before opening) -> morning (customers) -> evening (closed, get ready) -> wave (night) -> restock -> prep ...
    this.phase = 'prep';
    this.wave = 0;                  // nights completed
    this.cash = START_CASH + 15 * (meta.cash || 0);
    this.maxLives = 1;   // one life only: the first burglar that reaches the till ends the run
    this.lives = this.maxLives;
    this.kills = 0; this.served = 0; this.sales = 0; this.daySales = 0; this.dayServed = 0; this.paidOut = 0;
    this.rerolls = meta.reroll || 0;
    this.perma = [];                // permanent cards won this run (one after every boss); part of the run save only
    this.unlocked = new Set(BASE_UNLOCKS); this.nightIn = 0;
    this.mods = {
      dmg: { cans: 1, sauce: 1, soda: 1, micro: 1, hotdog: 1, fridge: 1, gum: 1, cola: 1, atm: 1, water: 1, donut: 1, cereal: 1, tissue: 1, coffee: 1, noodle: 1, eggtray: 1, bread: 1, glasses: 1, choco: 1, fan: 1 }, rate: { cans: 1, sauce: 1, soda: 1, micro: 1, hotdog: 1, fridge: 1, gum: 1, cola: 1, atm: 1, water: 1, donut: 1, cereal: 1, tissue: 1, coffee: 1, noodle: 1, eggtray: 1, bread: 1, glasses: 1, choco: 1, fan: 1 },
      waterExtra: 0, waterR: 1, donutExtra: 0, boxLife: 0, boxHp: 1, projExtra: 0,
      gumExtra: 0, push: 1, soak: 1, swirlTime: 1, swirlDmg: 1, fruitDmg: 1, statueRate: 1,
      bounce: 0, ice: 0, rateAll: 1, range: 1, cost: 1, cash: 1.365, burn: 1, splash: 1, slow: 0, crit: 0,
      mopUses: 0, mopStun: 0, globalDmg: 1, shelfPay: 1, crowd: 1, shelfHp: 1, wear: 1, towerHp: 1,
    };
    // blocked: 0 free, 1 permanent wall/prop, 2 tower, 3 shelf (breakable by burglars)
    this.blocked = new Uint8Array(COLS * ROWS);
    this.towers = []; this.traps = []; this.enemies = []; this.projectiles = []; this.customers = []; this.walkers = [];
    this.fires = []; this.bombs = []; this.smokes = []; this.ice = []; this.zones = []; this.swirls = []; this.skills = []; this.fruits = []; this.donuts = []; this.flyDoors = []; this.rolls = []; this.spikes = []; this.eggs = []; this.noodleCups = []; this.tornados = [];   // sauce puddles, enemy bombs waiting to blow, scattered ice cubes, ATM receipt whirlwinds
    this.shelves = []; this.obstacles = [];
    this.spawnQueue = []; this.waveTime = 0; this.waveTotal = 0; this.subWave = 1; this.subWaves = 1; this.gapT = 0; this.raid = null; this.flood = null; this.robTornados = [];
    this.dayQueue = []; this.dayTime = 0; this.walkT = 0.5; this.dayWalk = 0;
    this.choices = [];
    this.pathVersion = 0;
    this.daySnap = null;            // the store as it was when the day was opened (a lost night rolls back to it)
    this.spawns = [];
    this.genRoom();
    this.dist = this.flow();
  }

  emit(type, data) { if (this.on) this.on(type, data); }
  get activeSpawns() { return this.spawns.filter(s => this.wave + 1 >= s.from); }
  rint(a, b) { return a + Math.floor(this.rng() * (b - a + 1)); }

  // ---------- random room ----------
  // Long shelf rows run top-to-bottom with a gap in each, so everyone snakes through aisles.
  genRoom() {
    // counter and doors sit on OPPOSITE walls (top/bottom or left/right)
    const OPP = { top: 'bottom', left: 'right', right: 'left' };
    this.counterSide = RANDOM_SIDES ? ['top', 'left', 'right'][this.rint(0, 2)] : 'right';
    this.doorSide = OPP[this.counterSide];
    const len = side => side === 'top' || side === 'bottom' ? COLS : ROWS;
    const cell = (side, p) => side === 'left' ? { x: 0, y: p } : side === 'right' ? { x: COLS - 1, y: p } : side === 'bottom' ? { x: p, y: ROWS - 1 } : { x: p, y: 0 };
    const OUT = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };

    // two doors on the door wall; far enough apart for the room size (kept small so this can never loop forever)
    const dl = len(this.doorSide), sep = dl >= 11 ? 4 : 3;
    const d1 = this.rint(2, dl - 3);
    let d2 = d1;
    for (let tries = 0; Math.abs(d2 - d1) < sep && tries < 50; tries++) d2 = this.rint(1, dl - 2);
    if (Math.abs(d2 - d1) < sep) d2 = d1 < dl / 2 ? dl - 2 : 1;
    const [ox, oy] = OUT[this.doorSide];
    this.spawns = [d1, d2].map((p, i) => ({ ...cell(this.doorSide, p), side: this.doorSide, ox, oy, from: i ? 5 : 1 }));
    // the counter: 3 till cells along its wall
    const cl = len(this.counterSide);
    this.counterPos = RANDOM_SIDES ? this.rint(2, cl - 3) : Math.round((cl - 1) / 2);
    this.tills = [-1, 0, 1].map(k => cell(this.counterSide, this.counterPos + k));
    // the store starts EMPTY: no shelves, no machines. Everything is built by the player.
  }
  // cells on the counter / door walls are never buildable
  reserved(x, y) {
    for (const s of [this.counterSide, this.doorSide]) {
      if ((s === 'left' && x === 0) || (s === 'right' && x === COLS - 1) || (s === 'top' && y === 0) || (s === 'bottom' && y === ROWS - 1)) return true;
    }
    return false;
  }
  isTill(x, y) { return this.tills.some(t => t.x === x && t.y === y); }

  // ---------- renovation: grow the store from the build menu (before opening, cash only) ----------
  renovateCost() { return this.room >= MAX_ROOM ? Infinity : Math.round(RENO_COST[this.room] * this.mods.cost); }
  // ---------- store permit (STATUS tab): a higher permit is needed before the store may be renovated ----------
  permitCost() { return this.permit >= MAX_PERMIT ? Infinity : Math.round((40 + 35 * this.permit) * this.mods.cost); }
  canUpgradePermit() {
    if (this.permit >= MAX_PERMIT) return { ok: false, reason: 'Permit is maxed' };
    if (this.phase === 'lost') return { ok: false, reason: 'Game over' };
    if (this.permitCost() > this.cash) return { ok: false, reason: 'Not enough cash' };
    return { ok: true };
  }
  upgradePermit() {
    if (!this.canUpgradePermit().ok) return false;
    this.cash -= this.permitCost(); this.permit++;
    this.emit('permit', { level: this.permit }); return true;
  }
  // ---------- how many of an item you may have placed (grows with every renovation) ----------
  countOf(type) {
    const def = ITEMS[type]; if (!def) return 0;
    if (def.kind === 'shelf') return this.shelves.filter(s => (s.type || 'shelf') === type).length;
    if (def.kind === 'trap') return this.traps.filter(t => t.type === type).length;
    return this.towers.filter(t => t.type === type).length;
  }
  limitOf(type) { if (this.sandbox) return Infinity; const b = ITEM_LIMITS[type]; return b === undefined ? Infinity : b + this.room * limitGrow(b); }
  canRenovate() {
    if (this.room >= MAX_ROOM) return { ok: false, reason: 'Fully renovated' };
    if (this.permit < PERMIT_FOR_RENO[this.room]) return { ok: false, reason: `Needs Permit Lv ${PERMIT_FOR_RENO[this.room]}` };
    if (this.phase !== 'prep') return { ok: false, reason: 'Renovate before opening the store' };
    if (this.renovateCost() > this.cash) return { ok: false, reason: 'Not enough cash' };
    return { ok: true };
  }
  cellOn(side, p) { return side === 'left' ? { x: 0, y: p } : side === 'right' ? { x: COLS - 1, y: p } : side === 'bottom' ? { x: p, y: ROWS - 1 } : { x: p, y: 0 }; }
  // after a renovation the room is bigger, so the counter and the doors slide back to the middle of their walls
  // (the first door dead centre, the second one a few cells beside it). Wall cells are never built on, so nothing is in the way.
  recenter() {
    const horiz = side => side === 'top' || side === 'bottom';
    const cl = horiz(this.counterSide) ? COLS : ROWS, dl = horiz(this.doorSide) ? COLS : ROWS;
    this.counterPos = Math.round((cl - 1) / 2);
    this.tills = [-1, 0, 1].map(k => this.cellOn(this.counterSide, this.counterPos + k));
    const sep = dl >= 11 ? 4 : 3, mid = Math.round((dl - 1) / 2);
    const along = o => horiz(o.side) ? o.x : o.y;
    const dir = this.spawns.length > 1 && along(this.spawns[1]) < along(this.spawns[0]) ? -1 : 1;   // keep the second door on the same side as before
    this.spawns.forEach((o, i) => {
      let p = mid + (i ? dir * sep : 0);
      if (p < 1 || p > dl - 2) p = mid - dir * sep;
      Object.assign(o, this.cellOn(o.side, Math.max(1, Math.min(dl - 2, p))));
    });
  }
  // a renovation adds space ONLY on the two flanks (left / right of the counter-to-door line) and on the counter side. The door wall never moves,
  // so everything already built keeps its exact place relative to the doors; the counter simply moves out to the new wall.
  renoGrow() {
    const h = ROOM_STEP / 2, cs = this.counterSide;
    if (cs === 'top' || cs === 'bottom') return { l: h, r: h, t: cs === 'top' ? ROOM_STEP : 0, b: cs === 'bottom' ? ROOM_STEP : 0 };
    return { t: h, b: h, l: cs === 'left' ? ROOM_STEP : 0, r: cs === 'right' ? ROOM_STEP : 0 };
  }
  renovate() {
    if (!this.canRenovate().ok) return false;
    this.cash -= this.renovateCost(); this.room++;
    const oc = COLS, orw = ROWS, gr = this.renoGrow();
    setRoom(this.room);
    const nb = new Uint8Array(COLS * ROWS);
    for (let y = 0; y < orw; y++) for (let x = 0; x < oc; x++) nb[(y + gr.t) * COLS + (x + gr.l)] = this.blocked[y * oc + x];
    this.blocked = nb;
    // the new floor has its origin moved (new columns on the left / new rows on top): shift every placed thing by the same amount so nothing changes place
    const mv = o => { if (typeof o.x === 'number') o.x += gr.l; if (typeof o.y === 'number') o.y += gr.t; if (o.cells) o.cells = o.cells.map(([cx, cy]) => [cx + gr.l, cy + gr.t]); };
    for (const list of [this.towers, this.traps, this.shelves, this.obstacles, this.skills]) for (const o of list) mv(o);
    const horiz = side => side === 'top' || side === 'bottom';
    this.counterPos += horiz(this.counterSide) ? gr.l : gr.t;   // same spot along its wall; the wall itself is now the new outer row
    this.tills = [-1, 0, 1].map(k => this.cellOn(this.counterSide, this.counterPos + k));
    for (const o of this.spawns) Object.assign(o, this.cellOn(o.side, (horiz(o.side) ? o.x + gr.l : o.y + gr.t)));   // doors keep their place on the (unmoved) door wall
    this.lastReno = gr;   // the view reads this once to animate the new walls / floor
    this.refreshPaths();
    this.emit('renovate', { level: this.room, grow: gr });
    return true;
  }

  // ---------- sandbox helpers ----------
  // copy the layout of a saved store (room size, counter, doors, shelves, machines, mops) into this store; cash, unlocks and sandbox flags stay
  importLayout(s) {
    if (!s || s.v !== 3) return false;
    const c = x => JSON.parse(JSON.stringify(x));
    this.room = s.room; setRoom(s.room);
    this.counterSide = s.counterSide; this.doorSide = s.doorSide; this.counterPos = s.counterPos; this.tills = c(s.tills); this.spawns = c(s.spawns);
    this.shelves = c(s.shelves); this.towers = c(s.towers); this.traps = c(s.traps); this.obstacles = [];
    this.blocked = new Uint8Array(COLS * ROWS);
    for (const sh of this.shelves) for (const [cx, cy] of this.cellsOf(sh)) this.blocked[idx(cx, cy)] = 3;
    for (const t of this.towers) this.blocked[idx(t.x, t.y)] = 2;
    this.enemies = []; this.projectiles = []; this.fires = []; this.bombs = []; this.smokes = []; this.ice = []; this.zones = []; this.swirls = []; this.skills = []; this.fruits = []; this.donuts = []; this.flyDoors = []; this.rolls = []; this.spikes = []; this.eggs = []; this.noodleCups = []; this.tornados = []; this.customers = []; this.walkers = [];
    this.spawnQueue = []; this.gapT = 0; this.subWave = 1; this.subWaves = 1; this.dayQueue = []; this.waveTime = 0; this.dayTime = 0; this.waveTotal = 0; this.nightIn = 0; this.raid = null; this.flood = null; this.robTornados = [];
    this.nextId = Math.max(this.nextId, s.nextId || 0);
    this.phase = 'prep'; this.daySnap = null;
    for (const t of this.towers) { t.broken = null; t.fuse = null; t.wear = 0; t.hp = t.maxhp; t.warned = false; }
    for (const sh of this.shelves) { sh.hp = sh.maxhp; sh.units = this.capOf(sh); }
    this.refreshPaths();
    return true;
  }
  // sandbox: every machine to the top level
  maxUpgrades() {
    let n = 0;
    for (const t of this.towers) if (t.kind === 'tower' && t.level < MAX_LEVEL) { t.invested += this.upgradeCost(t) + (t.level === 1 ? this.upgradeCost({ ...t, level: 2 }) : 0); t.level = MAX_LEVEL; n++; this.emit('upgrade', { tower: t }); }
    return n;
  }

  // ---------- unlocks ----------
  isUnlocked(type) { return this.unlocked.has(type); }
  unlockCost(type) { return UNLOCKS[type] ?? 0; }
  unlockDay(type) { return UNLOCK_DAY[type] ?? 1; }          // the first day it can be bought
  canUnlock(type) { return !SKILLS.includes(type) && this.wave + 1 >= this.unlockDay(type); }   // has this day been reached yet? (skills can never be bought)
  // skill items unlock the moment their goal is reached
  checkSkillUnlocks() {
    for (const id of SKILLS) {
      if (this.unlocked.has(id) || !SKILL_UNLOCKS[id].done(this)) continue;
      this.unlocked.add(id); this.emit('unlock', { type: id, skill: true });
    }
  }
  unlock(type) {
    if (this.isUnlocked(type) || UNLOCKS[type] === undefined || !this.canUnlock(type)) return false;
    const c = this.unlockCost(type); if (c > this.cash) return false;
    this.cash -= c; this.unlocked.add(type);
    this.emit('unlock', { type }); return true;
  }

  // Machines face an open side: if the neighbour in front is a shelf / machine / wall, turn to a free one.
  // turn a machine a quarter turn (clockwise on screen); it stays that way until turned again
  rotate(t) {
    if (!t || t.kind !== 'tower' || !this.towers.includes(t)) return false;
    const f = (t.facing || 0) + Math.PI / 2;
    t.facing = Math.atan2(Math.sin(f), Math.cos(f)); t.angle = t.facing; t.manual = true;
    this.emit('facing', { tower: t }); return true;
  }
  updateFacing() {
    const dirs = [0, -Math.PI / 2, Math.PI / 2, Math.PI];   // angle convention: atan2(dx, dy), 0 = facing the front (+y)
    for (const t of this.towers) {
      if (t.kind !== 'tower') continue;
      const open = a => {
        const x = t.x + Math.round(Math.sin(a)), y = t.y + Math.round(Math.cos(a));
        return x >= 0 && y >= 0 && x < COLS && y < ROWS && this.blocked[idx(x, y)] === 0;
      };
      const was = t.facing;
      if (t.facing === undefined || (!t.manual && !open(t.facing))) {   // a machine the player turned by hand stays as turned
        const a = dirs.find(open);
        if (a !== undefined) t.facing = a; else if (t.facing === undefined) t.facing = 0;
      }
      if (t.facing !== was) { t.angle = t.facing; this.emit('facing', { tower: t }); }
    }
  }

  // weighted flow field to the counter cells. walls/towers are solid, shelves cost SHELF_COST.
  flow(extraIn = -1, noise = null) {   // extraIn: one cell index (or a list of them) to treat as solid, for "what if I built here" checks. noise: per-cell extra step cost (0..5) -> a different, equally valid way to the register
    const N = COLS * ROWS, B = this.blocked, ex = new Set(Array.isArray(extraIn) ? extraIn : [extraIn]);
    const d = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    for (const t of this.tills) { const i = idx(t.x, t.y); if (!B[i] && !ex.has(i)) d[i] = 0; }
    for (;;) {
      let i = -1, bd = 1e9;
      for (let k = 0; k < N; k++) if (!done[k] && d[k] >= 0 && d[k] < bd) { bd = d[k]; i = k; }
      if (i < 0) break;
      done[i] = 1;
      const cx = i % COLS, cy = (i / COLS) | 0;
      for (const [dx, dy] of NB) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const j = idx(nx, ny);
        if (done[j] || ex.has(j) || B[j] === 1 || B[j] === 2) continue;
        const nd = bd + (noise ? (B[j] === 3 ? SHELF_COST * 4 : 4 + noise[j]) : (B[j] === 3 ? SHELF_COST : 1));
        if (d[j] < 0 || nd < d[j]) d[j] = nd;
      }
    }
    return d;
  }

  // plain breadth-first walk over free floor (customers never break anything). Returns the cells to
  // step through (excluding the start), [] if already at a goal, or null when unreachable.
  bfs(sx, sy, goal) {
    const B = this.blocked, prev = new Int16Array(COLS * ROWS).fill(-2);
    const s = idx(sx, sy); prev[s] = -1;
    const q = [s];
    for (let h = 0; h < q.length; h++) {
      const i = q[h], cx = i % COLS, cy = (i / COLS) | 0;
      if (goal(cx, cy)) {
        const out = []; for (let k = i; k !== s; k = prev[k]) out.push([k % COLS, (k / COLS) | 0]);
        return out.reverse();
      }
      for (const [dx, dy] of NB) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const j = idx(nx, ny);
        if (prev[j] !== -2 || B[j] !== 0) continue;
        prev[j] = i; q.push(j);
      }
    }
    return null;
  }

  unitCost() { return Math.max(1, Math.round(UNIT_COST * this.mods.cost)); }
  costOf(type) { return Math.max(1, Math.round(ITEMS[type].cost * this.mods.cost)); }
  upgradeCost(t) { return t.level >= MAX_LEVEL ? Infinity : Math.round(ITEMS[t.type].cost * (t.level === 1 ? 0.8 : 1.2) * this.mods.cost); }
  sellValue(t) { if (t.kind === 'trap') return Math.floor(this.costOf(t.type) * 0.5 * Math.min(1, t.uses / ITEMS[t.type].uses)); return t.kind === 'shelf' ? Math.floor((t.cost || 0) * 0.5) : Math.floor(t.invested * (t.broken ? 0.3 : 0.7)); }
  towerAt(x, y) { return this.towers.find(t => t.x === x && t.y === y) || null; }
  trapAt(x, y) { return this.traps.find(t => t.x === x && t.y === y) || null; }
  // big shelves (steel shelf, soda statue) cover several cells; s.x / s.y is their middle cell
  cellsOf(s) { return s.cells || [[s.x, s.y]]; }
  shelfAt(x, y) { return this.shelves.find(s => s.cells ? s.cells.some(c => c[0] === x && c[1] === y) : (s.x === x && s.y === y)) || null; }
  shelfNear(s, x, y) { let m = 1e9; for (const [cx, cy] of this.cellsOf(s)) m = Math.min(m, Math.hypot(cx - x, cy - y)); return m; }
  capOf(s) { const c = ITEMS[s.type || 'shelf'].cap; return c === undefined ? MAX_STOCK : c; }          // how many goods it holds
  unitCostOf(s) { return Math.max(1, Math.round(this.unitCost() * (ITEMS[s.type || 'shelf'].unitMul || 1))); }
  isStation(s) { return s.type !== 'statue' && s.type !== 'fence' && s.type !== 'cerealbox' && s.type !== 'burgerwall' && s.type !== 'chocowall'; }                                       // customers shop here
  // an existing plain shelf row of 3 that contains (x, y), for upgrading to a steel shelf (middle of the row preferred)
  steelWindow(x, y) {
    const plain = (cx, cy) => { const s = this.shelfAt(cx, cy); return s && !s.type && s.placed !== false; };
    for (const [dx, dy, dir] of [[1, 0, 'x'], [0, 1, 'y']]) {
      for (const k of [1, 0, 2]) {
        const cells = [0, 1, 2].map(i => [x + (i - k) * dx, y + (i - k) * dy]);
        if (cells.every(([cx, cy]) => plain(cx, cy))) return { cells, dir };
      }
    }
    return null;
  }
  stat(t, key) {
    const def = ITEMS[t.type], L = t.level - 1, m = this.mods;
    switch (key) {
      case 'dmg': return def.dmg * (1 + 0.35 * L) * (m.dmg[t.type] || 1) * m.globalDmg * (this.goldBuff ? this.goldBuff.boostDmg : 1);
      case 'range': return def.range * (1 + 0.05 * L) * m.range * (this.goldBuff ? this.goldBuff.boostRange : 1);
      case 'rate': return def.rate * (m.rate[t.type] || 1) * m.rateAll;
    }
  }

  // the steel shelf is built ON TOP of 3 shelves in a row; the soda statue is a 3x3 block (x, y = its middle)
  canPlaceBig(type, x, y, mv) {
    const def = ITEMS[type];
    if (!mv && this.costOf(type) > this.cash) return { ok: false, reason: 'Not enough cash' };
    if (def.onShelves) return this.steelWindow(x, y) ? { ok: true } : { ok: false, reason: 'Needs 3 shelves in a row' };
    const cells = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) cells.push([x + dx, y + dy]);
    for (const [cx, cy] of cells) {
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || this.reserved(cx, cy)) return { ok: false, reason: 'Needs a free 3x3 spot' };
      if (this.spawns.some(s => s.x === cx && s.y === cy)) return { ok: false, reason: 'Door — keep clear' };
      if (this.blocked[idx(cx, cy)] || this.trapAt(cx, cy)) return { ok: false, reason: 'Needs a free 3x3 spot' };
    }
    for (const e of this.enemies) if (cells.some(([cx, cy]) => Math.hypot(e.x - cx, e.y - cy) < 0.75 || (e.tx === cx && e.ty === cy))) return { ok: false, reason: 'Burglar in the way' };
    for (const c of this.customers) if (cells.some(([cx, cy]) => Math.hypot(c.x - cx, c.y - cy) < 0.75 || (c.tx === cx && c.ty === cy))) return { ok: false, reason: 'Customer in the way' };
    const d = this.flow(cells.map(([cx, cy]) => idx(cx, cy)));
    if (this.spawns.some(s => d[idx(s.x, s.y)] < 0 || d[idx(s.x, s.y)] >= SHELF_COST)) return { ok: false, reason: 'Keep an aisle open for customers' };
    for (const e of this.enemies) {
      const cx = Math.min(COLS - 1, Math.max(0, Math.round(e.x))), cy = Math.min(ROWS - 1, Math.max(0, Math.round(e.y)));
      if (d[idx(cx, cy)] < 0) return { ok: false, reason: 'Would trap a burglar' };
    }
    return { ok: true };
  }

  canPlace(type, x, y, mv) {   // mv = checking a MOVE of an item you already own: no unlock / limit / cost checks
    const def = ITEMS[type];
    if (!mv && !this.isUnlocked(type)) return { ok: false, reason: SKILLS.includes(type) ? 'Locked: finish its goal first' : 'Locked: buy it in the shop' };
    if (!mv && this.countOf(type) >= this.limitOf(type)) return { ok: false, reason: `Limit reached (${this.limitOf(type)}): renovate for more` };
    if (def.foot > 1) return this.canPlaceBig(type, x, y, mv);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || this.reserved(x, y)) return { ok: false, reason: 'Not buildable here' };
    if (this.spawns.some(s => s.x === x && s.y === y)) return { ok: false, reason: 'Door — keep clear' };
    const bk = this.blocked[idx(x, y)];
    if (bk && !(def.onItems && (bk === 2 || bk === 3))) return { ok: false, reason: 'Occupied' };   // ice cubes can land on items
    if (def.kind === 'skill') {
      if (this.phase !== 'wave' && !this.sandbox) return { ok: false, reason: 'Skill items work at night' };
      if (!mv && this.costOf(type) > this.cash) return { ok: false, reason: 'Not enough cash' };
      return { ok: true };
    }
    if (this.trapAt(x, y)) return { ok: false, reason: 'Mop is there' };
    if (!mv && this.costOf(type) > this.cash) return { ok: false, reason: 'Not enough cash' };
    if (def.kind === 'trap') return { ok: true };
    for (const e of this.enemies) {
      if (Math.hypot(e.x - x, e.y - y) < 0.75 || (e.tx === x && e.ty === y)) return { ok: false, reason: 'Burglar in the way' };
    }
    for (const c of this.customers) {
      if (Math.hypot(c.x - x, c.y - y) < 0.75 || (c.tx === x && c.ty === y)) return { ok: false, reason: 'Customer in the way' };
    }
    // customers must always be able to walk from every door to the counter without breaking anything
    const d = this.flow(idx(x, y));
    if (this.spawns.some(s => d[idx(s.x, s.y)] < 0 || d[idx(s.x, s.y)] >= SHELF_COST)) return { ok: false, reason: 'Keep an aisle open for customers' };
    for (const e of this.enemies) {
      const cx = Math.min(COLS - 1, Math.max(0, Math.round(e.x))), cy = Math.min(ROWS - 1, Math.max(0, Math.round(e.y)));
      if (d[idx(cx, cy)] < 0) return { ok: false, reason: 'Would trap a burglar' };
    }
    return { ok: true };
  }

  place(type, x, y) {
    if (!this.canPlace(type, x, y).ok) return false;
    const def = ITEMS[type], cost = this.costOf(type);
    this.cash -= cost;
    if (def.kind === 'skill') {
      const sk = { id: this.nextId++, kind: 'skill', type, x, y, t: def.fuse || 0, max: def.fuse || 1, left: def.count || 0, gap: 0, kick: 0 };
      if (type === 'waterbottles') sk.bottles = this.rollBottles(x, y, def);
      this.skills.push(sk); this.emit('skillPlace', { skill: sk }); return true;
    }
    if (def.kind === 'trap') {
      const t = { id: this.nextId++, type, kind: 'trap', x, y, uses: def.uses + this.mods.mopUses };
      this.traps.push(t); this.emit('place', { tower: t }); return true;
    }
    if (def.kind === 'shelf') {
      const hp = (def.hp || SHELF_HP) * this.mods.shelfHp;
      const s = { id: this.nextId++, kind: 'shelf', x, y, v: this.rint(0, 2), units: MAX_STOCK, hp, maxhp: hp, hit: 0, placed: true, cost };
      if (type !== 'shelf') { s.type = type; s.units = def.cap; }
      if (type === 'steel') {   // swallow the 3 shelves underneath: their goods move into the steel shelf
        const w = this.steelWindow(x, y), olds = w.cells.map(([cx, cy]) => this.shelfAt(cx, cy));
        s.units = Math.min(def.cap, olds.reduce((a, o) => a + o.units, 0));
        s.cells = w.cells; s.dir = w.dir; s.x = w.cells[1][0]; s.y = w.cells[1][1];
        this.shelves = this.shelves.filter(o => !olds.includes(o));
      } else if (type === 'statue') {
        s.cells = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s.cells.push([x + dx, y + dy]);
        s.pool = 0; s.tick = 0;
      }
      this.shelves.push(s);
      for (const [cx, cy] of this.cellsOf(s)) this.blocked[idx(cx, cy)] = 3;
      this.refreshPaths(); this.emit('place', { tower: s }); return true;
    }
    const hp = TOWER_HP * this.mods.towerHp;
    const t = { id: this.nextId++, type, kind: def.kind, x, y, level: 1, cd: 0.3, invested: cost, angle: 0, hp, maxhp: hp, wear: 0, broken: null, warned: false, hit: 0 };
    this.towers.push(t); this.blocked[idx(x, y)] = 2;
    this.refreshPaths(); this.emit('place', { tower: t });
    return true;
  }

  // ---------- moving items you already own (free): shelves, machines, turrets, mops. The steel shelf is welded together, so it stays. ----------
  canMoveItem(t) { return !!t && (t.kind === 'tower' || t.kind === 'trap' || (t.kind === 'shelf' && t.placed !== false && t.type !== 'steel')) && this.phase !== 'lost'; }
  canMove(t, x, y) {
    if (!this.canMoveItem(t)) return { ok: false, reason: "Can't be moved" };
    if (t.x === x && t.y === y) return { ok: false, reason: 'Already here' };
    const own = t.kind === 'trap' ? [] : this.cellsOf(t), saved = own.map(([cx, cy]) => this.blocked[idx(cx, cy)]);
    own.forEach(([cx, cy]) => { this.blocked[idx(cx, cy)] = 0; });   // its own cells are free while we test the new spot
    const r = this.canPlace(t.type || 'shelf', x, y, true);
    own.forEach(([cx, cy], i) => { this.blocked[idx(cx, cy)] = saved[i]; });
    return r;
  }
  move(t, x, y) {
    if (!this.canMove(t, x, y).ok) return false;
    if (t.kind === 'trap') { t.x = x; t.y = y; this.emit('move', { tower: t }); return true; }
    for (const [cx, cy] of this.cellsOf(t)) this.blocked[idx(cx, cy)] = 0;
    t.x = x; t.y = y;
    if (t.cells) { t.cells = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t.cells.push([x + dx, y + dy]); }   // soda statue: 3x3 around its middle
    for (const [cx, cy] of this.cellsOf(t)) this.blocked[idx(cx, cy)] = t.kind === 'shelf' ? 3 : 2;
    this.refreshPaths(); this.emit('move', { tower: t }); return true;
  }

  // ---------- multi-select: move / sell a whole group at once (every item shifts by the same offset) ----------
  groupCells(t) { return t.kind === 'trap' ? [] : this.cellsOf(t); }
  canMoveGroup(items, dx, dy) {
    if (!items || !items.length) return { ok: false, reason: 'Nothing selected' };
    if (!dx && !dy) return { ok: false, reason: 'Already here' };
    for (const t of items) if (!this.canMoveItem(t)) return { ok: false, reason: "Can't be moved" };
    const own = items.flatMap(t => this.groupCells(t)), saved = own.map(([cx, cy]) => this.blocked[idx(cx, cy)]), added = [];
    own.forEach(([cx, cy]) => { this.blocked[idx(cx, cy)] = 0; });   // the group's own cells are free while we test the new spots
    let res = { ok: true };
    for (const t of items) {
      const r = this.canPlace(t.type || 'shelf', t.x + dx, t.y + dy, true);
      if (!r.ok) { res = r; break; }
      for (const [cx, cy] of this.groupCells(t)) { const k = idx(cx + dx, cy + dy); added.push([k, this.blocked[k]]); this.blocked[k] = t.kind === 'shelf' ? 3 : 2; }   // so two items can't land on the same tile
    }
    for (let i = added.length - 1; i >= 0; i--) this.blocked[added[i][0]] = added[i][1];
    own.forEach(([cx, cy], i) => { this.blocked[idx(cx, cy)] = saved[i]; });
    return res;
  }
  moveGroup(items, dx, dy) {
    if (!this.canMoveGroup(items, dx, dy).ok) return false;
    for (const t of items) for (const [cx, cy] of this.groupCells(t)) this.blocked[idx(cx, cy)] = 0;
    for (const t of items) {
      t.x += dx; t.y += dy;
      if (t.cells) { t.cells = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t.cells.push([t.x + i, t.y + j]); }   // soda statue: 3x3 around its middle
      for (const [cx, cy] of this.groupCells(t)) this.blocked[idx(cx, cy)] = t.kind === 'shelf' ? 3 : 2;
    }
    this.refreshPaths();
    for (const t of items) this.emit('move', { tower: t });
    return true;
  }
  // sells every sellable item of the group; returns the cash it brought in (upgrading is never possible for a group)
  sellGroup(items) {
    let total = 0;
    for (const t of [...items]) { if (t.kind === 'shelf' && !t.placed) continue; const v = this.sellValue(t); this.sell(t); total += v; }
    return total;
  }

  upgrade(t) {
    const c = this.upgradeCost(t);
    if (t.kind !== 'tower' || c > this.cash || t.level >= MAX_LEVEL) return false;
    this.cash -= c; t.invested += c; t.level++;
    this.emit('upgrade', { tower: t }); return true;
  }

  sell(t) {
    this.cash += this.sellValue(t);
    if (t.kind === 'trap') { this.traps = this.traps.filter(x => x !== t); this.emit('trapGone', { trap: t }); return; }
    if (t.kind === 'shelf') {
      if (!t.placed) return;
      this.shelves = this.shelves.filter(x => x !== t); for (const [cx, cy] of this.cellsOf(t)) this.blocked[idx(cx, cy)] = 0;
    } else {
      this.towers = this.towers.filter(x => x !== t); this.blocked[idx(t.x, t.y)] = 0;
    }
    this.refreshPaths(); this.emit('sell', { tower: t });
  }

  // ---------- wear, damage, service ----------
  // Turrets wear out with every shot; past 55% wear each shot has a growing chance to break them.
  // Bombs and dashes also hurt them. A broken turret does nothing until you REPLACE it.
  wearTower(t, mul = 1) {
    t.wear = Math.min(1, t.wear + ITEMS[t.type].wear * this.mods.wear * mul);
    if (t.wear > 0.7 && !t.warned) { t.warned = true; this.emit('towerWarn', { tower: t }); }
    if (t.wear > 0.55 && this.rng() < (t.wear - 0.55) * 0.14) this.breakTower(t, 'worn');
  }
  hurtTower(t, dmg) {
    if (t.broken) return;
    t.hp -= dmg; t.hit = 0.25;
    this.emit('towerHit', { tower: t });
    if (t.hp <= 0) { t.hp = 0; this.breakTower(t, 'destroyed'); }
  }
  // Worn-out machines stay (replace them). Destroyed ones are gone for good: they vanish and free their tile.
  breakTower(t, why) {
    if (t.broken) return;
    t.broken = why;
    if (why !== 'destroyed') { t.fuse = TOWER_FUSE; t.fuseSec = TOWER_FUSE; }   // worn out: fix it before the fuse runs out!
    this.emit('towerBreak', { tower: t, why });
    if (why === 'destroyed') {
      this.towers = this.towers.filter(x => x !== t);
      this.blocked[idx(t.x, t.y)] = 0;
      this.refreshPaths();
      this.emit('sell', { tower: t });   // same event as selling: the view removes the model
    }
  }
  // a machine nobody fixed goes off: hurts burglars AND every machine / shelf close to it, then it is gone
  blastTower(t) {
    t.fuse = null;
    this.towers = this.towers.filter(x => x !== t); this.blocked[idx(t.x, t.y)] = 0;
    for (const e of [...this.enemies]) if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) <= BLAST_RADIUS) this.damage(e, BLAST_DMG * this.mods.globalDmg, true);
    for (const o of [...this.towers]) if (o.kind === 'tower' && Math.hypot(o.x - t.x, o.y - t.y) <= BLAST_RADIUS + 0.3) this.hurtTower(o, BLAST_ITEM_DMG);
    for (const s of [...this.shelves]) {
      if (this.shelfNear(s, t.x, t.y) > BLAST_RADIUS + 0.3) continue;
      s.hp -= BLAST_ITEM_DMG; s.hit = 0.3;
      if (s.hp <= 0) this.breakShelf(s);
    }
    this.refreshPaths();
    this.emit('explode', { x: t.x, y: t.y, r: BLAST_RADIUS });
    this.emit('towerBlast', { tower: t });
    this.emit('sell', { tower: t });   // the view removes the model
  }
  serviceCost(t) {
    const need = Math.max(t.wear, 1 - t.hp / t.maxhp);
    return Math.max(2, Math.round(ITEMS[t.type].cost * (0.12 + 0.38 * need) * this.mods.cost));
  }
  needsService(t) { return t.kind === 'tower' && !t.broken && (t.wear > 0.05 || t.hp < t.maxhp - 0.5); }
  service(t) {
    if (!this.needsService(t)) return false;
    const c = this.serviceCost(t); if (c > this.cash) return false;
    this.cash -= c; t.wear = 0; t.hp = t.maxhp; t.warned = false;
    this.emit('service', { tower: t }); return true;
  }
  replaceCost(t) { return Math.max(3, Math.round(ITEMS[t.type].cost * 0.6 * this.mods.cost)); }
  replace(t) {
    if (t.kind !== 'tower' || !t.broken) return false;
    const c = this.replaceCost(t); if (c > this.cash) return false;
    this.cash -= c; t.broken = null; t.fuse = null; t.wear = 0; t.hp = t.maxhp; t.warned = false; t.cd = 0.5;
    this.emit('replace', { tower: t }); return true;
  }

  // ---------- restocking ----------
  restock(sh) {
    const uc = this.unitCostOf(sh), n = Math.min(this.capOf(sh) - sh.units, Math.floor(this.cash / uc));
    if (n <= 0) return false;
    this.cash -= n * uc; sh.units += n;
    this.emit('stock', { shelf: sh, shelves: [sh] }); return true;
  }
  restockCost() { return this.shelves.reduce((a, s) => a + (this.capOf(s) - s.units) * this.unitCostOf(s), 0); }
  // all-or-nothing: it only works when you can afford to refill every shelf (use a single shelf for a partial refill)
  restockAll() {
    const done = [];
    const need = this.restockCost();
    if (need <= 0 || this.cash < need) return false;
    for (const s of [...this.shelves].filter(s => s.units < this.capOf(s)).sort((a, b) => a.units - b.units)) {
      const uc = this.unitCostOf(s), n = Math.min(this.capOf(s) - s.units, Math.floor(this.cash / uc));
      if (n <= 0) break;
      this.cash -= n * uc; s.units += n; done.push(s);
    }
    if (done.length) this.emit('stock', { shelves: done });
    return done.length > 0;
  }

  breakShelf(s) {
    this.shelves = this.shelves.filter(x => x !== s);
    for (const [cx, cy] of this.cellsOf(s)) this.blocked[idx(cx, cy)] = 0;
    this.refreshPaths();
    this.emit('shelfBreak', { shelf: s });
    if (s.type === 'steel') {   // the steel pays you back when it goes down
      const amount = Math.round(s.cost * STEEL_REFUND); this.cash += amount;
      this.emit('refund', { x: s.x, y: s.y, amount });
    } else if (s.type === 'fruit') this.scatterFruit(s);
  }

  // ---------- Fruit basket shelf: the fruit rolls out and goes off one by one ----------
  scatterFruit(s) {
    const n = 3 + Math.ceil(s.units / 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.rng() * 0.8, r = 0.8 + this.rng() * 1.1;
      let tx = s.x + Math.cos(a) * r, ty = s.y + Math.sin(a) * r;
      tx = Math.max(0, Math.min(COLS - 1, tx)); ty = Math.max(0, Math.min(ROWS - 1, ty));
      this.fruits.push({ id: this.nextId++, x: s.x, y: s.y, sx: s.x, sy: s.y, tx, ty, age: 0, land: 0.45, fuse: 0.95 + i * 0.5 + this.rng() * 0.15, kind: i % 4, r: FRUIT_RADIUS,
        dmg: FRUIT_DMG * this.mods.fruitDmg * this.mods.globalDmg, h: 0 });
    }
    this.emit('fruitScatter', { x: s.x, y: s.y, n });
  }
  stepFruits(dt) {
    for (const f of this.fruits) {
      f.age += dt;
      const k = Math.min(1, f.age / f.land);
      f.x = f.sx + (f.tx - f.sx) * k; f.y = f.sy + (f.ty - f.sy) * k;
      f.h = k < 1 ? Math.sin(k * Math.PI) * 0.9 : 0;
      if (f.age >= f.fuse) {
        f.done = true;
        for (const e of [...this.enemies]) { if (!e.dead && Math.hypot(e.x - f.x, e.y - f.y) <= f.r) this.damage(e, f.dmg); }
        this.emit('fruitBoom', { x: f.x, y: f.y, r: f.r, kind: f.kind });
      }
    }
    this.fruits = this.fruits.filter(f => !f.done);
  }

  // ---------- Soda statue: while it has stock it heals everything damaged in its area ----------
  stepStatues(dt) {
    for (const st of this.shelves) {
      if (st.type !== 'statue' || st.units <= 0) continue;
      st.tick = (st.tick || 0) - dt; if (st.tick > 0) continue;
      st.tick = 0.5;
      const items = [...this.shelves, ...this.towers.filter(t => t.kind === 'tower' && !t.broken)], healed = [];
      for (const o of items) {
        if (o.hp >= o.maxhp - 0.01 || Math.abs(o.x - st.x) > STATUE_RANGE || Math.abs(o.y - st.y) > STATUE_RANGE) continue;
        const add = Math.min(o.maxhp - o.hp, o.maxhp * STATUE_HEAL * 0.5 * this.mods.statueRate);
        o.hp += add; st.pool = (st.pool || 0) + add / this.mods.statueRate; healed.push({ x: o.x, y: o.y });
        if (st.pool >= STATUE_UNIT_HP) { st.pool -= STATUE_UNIT_HP; st.units--; if (st.units <= 0) { this.emit('statueDry', { x: st.x, y: st.y }); break; } }
      }
      if (healed.length) this.emit('repair', { statue: st, items: healed });
    }
  }

  refreshPaths() {
    this.dist = this.flow();
    const N = COLS * ROWS;   // each burglar sticks to one of several slightly different flow fields, so they spread over different aisles and tills
    if (!this.noise || this.noise[0].length !== N) this.noise = Array.from({ length: ROUTES }, () => Uint8Array.from({ length: N }, () => Math.floor(Math.random() * 6)));
    this.flows = this.noise.map(nz => this.flow(-1, nz));
    this.pathVersion++; this.updateFacing();
  }

  // ---------- clock (for the HUD) ----------
  clock() {
    switch (this.phase) {
      case 'prep': return { icon: '☀', text: hm(7.5) };
      case 'morning': return { icon: '☀', text: hm(8 + 3.8 * Math.min(1, this.dayTime / ((this.dayLen || DAY_LEN) + 20))) };
      case 'evening': return { icon: '🌆', text: hm(18) };
      case 'wave': {
        const left = this.enemies.length + this.spawnQueue.length;
        const p = this.waveTotal ? Math.max(0, Math.min(1, 1 - left / this.waveTotal)) : 0;
        return { icon: '🌙', text: hm(22 + 7 * p) };
      }
      case 'won': return { icon: '🌅', text: hm(6) };
      default: return { icon: '🌙', text: hm(5.5) };
    }
  }
  get isNight() { return this.phase === 'wave' || this.phase === 'restock' || this.phase === 'lost' || this.phase === 'won'; }

  // ---------- Morning: customers ----------
  makeDay(n) {
    const count = Math.min(30, Math.max(1, Math.round((6 + n * 1.2) * this.mods.crowd)));
    const sp = this.activeSpawns, q = [], len = this.dayLen = dayLenFor(n), gap = len / count;
    let t = 0.5;
    for (let i = 0; i < count; i++) { q.push({ t, spawn: sp[Math.floor(this.rng() * sp.length)] }); t += gap * (0.6 + this.rng() * 0.8); }
    return q;
  }

  // you can't open an empty store: customers need something to buy (a stocked shelf or a working machine)
  canOpen() {
    if (this.phase !== 'prep') return { ok: false, reason: 'The store is already open' };
    if (this.sandbox || this.custom) return { ok: true };   // dev sandbox / custom battle: open even an empty store
    if (this.shelves.some(s => s.units > 0 && this.isStation(s)) || this.towers.some(t => t.kind === 'tower' && !t.broken)) return { ok: true };
    return { ok: false, reason: this.shelves.length ? 'Restock a shelf before opening' : 'Build a shelf or a machine before opening' };
  }
  startDay() {
    if (!this.canOpen().ok) return false;
    this.daySnap = this.snapshot();
    if (this.custom) { this.customers = []; this.dayQueue = []; this.walkers = []; this.phase = 'evening'; return this.startWave(); }   // custom battle: it is night the moment you open, no customers
    this.phase = 'morning'; this.dayTime = 0; this.daySales = 0; this.dayServed = 0; this.dayWalk = 0;
    this.dayQueue = this.makeDay(this.wave + 1);
    this.emit('dayStart', { n: this.wave + 1, count: this.dayQueue.length });
    return true;
  }

  // customers choose between groups: the store's shelves count double, each kind of machine once
  pickStops() {
    const groups = new Map();
    const add = (k, e) => { if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); };
    for (const s of this.shelves) if (s.units > 0 && this.isStation(s)) add('shelf', s);
    for (const t of this.towers) if (t.kind === 'tower' && !t.broken) add(t.type, t);
    const keys = [...groups.keys()], wt = k => (k === 'shelf' ? 2 : 1);
    if (!keys.length) return [];
    const want = 1 + Math.floor(this.rng() * 3), out = [];
    for (let k = 0; k < want * 4 && out.length < want; k++) {
      let r = this.rng() * keys.reduce((a, b) => a + wt(b), 0), key = keys[0];
      for (const kk of keys) { r -= wt(kk); if (r <= 0) { key = kk; break; } }
      const arr = groups.get(key), e = arr[Math.floor(this.rng() * arr.length)];
      if (!out.includes(e)) out.push(e);
    }
    return out;
  }

  // a spot on the sidewalk outside door s: 'out' tiles from the wall, 'off' tiles along it (random side when off is omitted)
  sidewalkPoint(s, out, off) {
    const horiz = s.side === 'bottom', LEN = horiz ? COLS : ROWS;
    if (off === undefined) off = (this.rng() < 0.5 ? -1 : 1) * (2.5 + this.rng() * 2);
    let along = (horiz ? s.x : s.y) + off;
    along = Math.max(-0.6, Math.min(LEN - 0.4, along));
    return horiz ? { x: along, y: s.y + s.oy * out } : { x: s.x + s.ox * out, y: along };
  }

  spawnCustomer(s) {
    const sw = this.sidewalkPoint(s, 2.2);
    const c = {
      id: this.nextId++, kind: 'customer', x: sw.x, y: sw.y, tx: s.x, ty: s.y, state: 'enter', door: s,
      stops: this.pickStops(), si: 0, cart: 0, bags: [], path: [], next: '', timer: 0, slot: null, age: 0, paid: false,
      angle: Math.PI / 2, speed: 2.9 + this.rng() * 0.7, look: Math.floor(this.rng() * 100000),
    };
    this.customers.push(c);
    if (!c.stops.length) this.emit('empty', { x: s.x, y: s.y });
  }

  stationAlive(st) { return st.kind === 'shelf' ? this.shelves.includes(st) : this.towers.includes(st) && !st.broken; }

  counterSlot(c) {
    const used = new Set(this.customers.filter(o => o !== c && o.slot !== null).map(o => o.slot));
    let best = 0, bd = 1e9;
    for (let i = 0; i < this.tills.length; i++) { const d = Math.abs(i - 1) + (used.has(i) ? 100 : 0); if (d < bd) { bd = d; best = i; } }
    return best;
  }

  // decide where a customer goes next (always called while standing on a cell)
  planCustomer(c) {
    const cx = Math.round(c.x), cy = Math.round(c.y);
    for (let guard = 0; guard < 12; guard++) {
      if (c.si < c.stops.length) {
        const st = c.stops[c.si];
        const cells = st.kind === 'shelf' ? this.cellsOf(st) : [[st.x, st.y]];
        const path = this.stationAlive(st) ? this.bfs(cx, cy, (x, y) => cells.some(([sx, sy]) => Math.abs(x - sx) + Math.abs(y - sy) === 1)) : null;
        if (!path) { c.si++; continue; }
        c.path = path; c.next = 'browse'; c.state = 'walk'; return;
      }
      if (c.cart > 0 && !c.paid) {
        c.slot = this.counterSlot(c);
        const till = this.tills[c.slot], path = this.bfs(cx, cy, (x, y) => x === till.x && y === till.y);
        if (path) { c.path = path; c.next = 'pay'; c.state = 'walk'; return; }
        c.cart = 0; c.slot = null;
      }
      const path = this.bfs(cx, cy, (x, y) => this.spawns.some(s => s.x === x && s.y === y));
      if (path) { c.path = path; c.next = 'exit'; c.state = 'walk'; c.slot = null; return; }
      c.dead = true; return;
    }
    c.dead = true;
  }

  arriveCustomer(c) {
    if (c.next === 'browse') {
      const st = c.stops[c.si];
      let fx = st.x, fy = st.y;   // face the nearest cell of a big shelf
      if (st.kind === 'shelf' && st.cells) { let bd = 1e9; for (const [sx, sy] of st.cells) { const d = Math.hypot(sx - c.x, sy - c.y); if (d < bd) { bd = d; fx = sx; fy = sy; } } }
      c.state = 'browse'; c.timer = 0.8 + this.rng() * 0.8; c.angle = Math.atan2(fx - c.x, fy - c.y);
    } else if (c.next === 'pay') { c.state = 'pay'; c.timer = 0.7 + this.rng() * 0.5; c.angle = Math.PI / 2; }
    else c.state = 'exit';
  }

  buy(c, st) {
    if (!this.stationAlive(st)) return;
    const type = st.kind === 'shelf' ? (st.type || 'shelf') : st.type, def = ITEMS[type];
    if (st.kind === 'shelf') {
      if (st.units <= 0) { this.emit('soldout', { x: st.x, y: st.y }); return; }
      st.units--;
    }
    const price = Math.max(0.5, Math.round((def.sale[0] + this.rng() * (def.sale[1] - def.sale[0])) * this.mods.shelfPay * CUSTOMER_PAY * 2) / 2);
    c.cart += price; c.bags.push(st.kind === 'shelf' ? CAN_COLORS[(st.id + c.bags.length) % CAN_COLORS.length] : ITEMS[type].color);
    this.emit('buy', { c, id: st.id, x: st.x, y: st.y, kind: st.kind === 'shelf' ? 'shelf' : type, price });
    if (st.kind === 'tower') this.wearTower(st, CUSTOMER_WEAR);   // customers wear machines out too: overuse can break them
  }

  stepMove(c, dt, tx, ty) {
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy), mv = c.speed * dt;
    if (d <= mv) { c.x = tx; c.y = ty; return true; }
    c.x += dx / d * mv; c.y += dy / d * mv; c.angle = Math.atan2(dx, dy); return false;
  }

  moveCustomer(c, dt) {
    c.age += dt;
    if (c.age > 90) { c.dead = true; return; }   // never get stuck forever
    switch (c.state) {
      case 'enter': {   // walk along the sidewalk to the spot in front of the door, then straight in (never cut across the wall)
        if (!c.apr) c.apr = [this.sidewalkPoint(c.door, 2.2, 0)];
        if (c.apr.length) { if (this.stepMove(c, dt, c.apr[0].x, c.apr[0].y)) c.apr.shift(); break; }
        if (this.stepMove(c, dt, c.door.x, c.door.y)) c.state = 'plan'; break;
      }
      case 'plan': this.planCustomer(c); break;
      case 'walk': {
        if (!c.path.length) { this.arriveCustomer(c); break; }
        const [nx, ny] = c.path[0];
        if (c.x === c.tx && c.y === c.ty && this.blocked[idx(nx, ny)] !== 0) { c.state = 'plan'; break; }   // something got built in the way
        c.tx = nx; c.ty = ny;
        if (this.stepMove(c, dt, nx, ny)) c.path.shift();
        break;
      }
      case 'browse':
        c.timer -= dt;
        if (c.timer <= 0) { this.buy(c, c.stops[c.si]); c.si++; c.state = 'plan'; }
        break;
      case 'pay':
        c.timer -= dt;
        if (c.timer <= 0) {
          if (c.cart > 0) {
            this.cash += c.cart; this.sales += c.cart; this.daySales += c.cart; this.served++; this.dayServed++;
            this.emit('pay', { c, amount: c.cart, x: this.tills[c.slot].x, y: this.tills[c.slot].y });
          }
          c.cart = 0; c.paid = true; c.slot = null; c.state = 'plan';
        }
        break;
      case 'exit': {   // out the door, then off along the sidewalk
        if (!c.exitPts) c.exitPts = [this.sidewalkPoint(c.door, 2.2, 0), this.sidewalkPoint(c.door, 2.2, (this.rng() < 0.5 ? -1 : 1) * 4.5)];
        if (this.stepMove(c, dt, c.exitPts[0].x, c.exitPts[0].y)) { c.exitPts.shift(); if (!c.exitPts.length) c.dead = true; } break;
      }
    }
  }

  // ---------- Night: burglars ----------
  // one more wave per night every 10 days (with the tier): days 1-9 have 1 wave, 10-19 have 2, 20-29 have 3 ...
  nightWaves(n) { return 1 + this.tierOf(n); }
  // every 10 days the burglars step up a tier: days 1-9 = tier 0, days 10-19 = tier 1, 20-29 = tier 2 ...
  tierOf(n) { return Math.floor(n / 10); }
  get tier() { return this.tierOf(this.wave + 1); }
  makeWave(n, scale = 1, boss = true) {
    // every robber type shows up on its day, but rarely at first: its share grows over the next days (so a new type is never a sudden wall)
    const INTRO = ROBBER_INTRO;
    const pool = []; for (const [t, d] of Object.entries(INTRO)) if (n >= d) pool.push([t, t === 'sneak' ? 1 : Math.min(1, 0.25 + 0.15 * (n - d))]);
    const pickType = () => { let r = this.rng() * pool.reduce((a, p) => a + p[1], 0); for (const [t, w] of pool) { r -= w; if (r <= 0) return t; } return 'sneak'; };
    // endless: grows fast early, then settles into steady growth (enemy HP keeps scaling per night)
    const count = Math.max(1, Math.round(5 * (1 + 0.07 * (n - 1) + 0.0028 * (n - 1) * (n - 1)) * scale));   // starts at 5 and grows every day, faster the later it gets (day 10: 9, day 20: 19, day 30: 33, day 50: 70)
    const list = [];
    for (let i = 0; i < count; i++) list.push(pickType());
    const bk = boss ? bossForDay(n) : null;
    if (bk) list.splice(Math.floor(list.length * 0.55), 0, bk);   // a boss on day 20 and every 10th night after, in the last wave: Bomb Expert, Gunslinger, Riding in Tandem, Door Robber
    const gap = Math.max(0.8, 1.6 - n * 0.03);
    let t = 0; const q = [];
    const sp = this.activeSpawns;
    list.forEach((type, i) => {
      q.push({ type, t, spawn: sp[Math.floor(this.rng() * sp.length)] });
      t += gap * (0.7 + this.rng() * 0.6);
    });
    return q;
  }

  startWave() {
    if (this.phase !== 'evening') return false;
    this.phase = 'wave'; this.waveTime = 0;
    const n = this.wave + 1;
    if (this.custom) {   // custom battle: one night, only the boss you picked (plus whatever he summons)
      const sp = this.activeSpawns;
      this.subWaves = 1; this.subWave = 1; this.gapT = 0; this.nightKills = 0; this.raid = null; this.flood = null;
      this.spawnQueue = [{ type: this.custom, t: 0.5, spawn: sp[Math.floor(this.rng() * sp.length)] }]; this.waveTotal = 1;
      this.emit('waveStart', { n, count: 1, sub: 1, subs: 1 });
      return true;
    }
    this.subWaves = this.nightWaves(n); this.subWave = 1; this.gapT = 0;
    this.spawnQueue = this.makeWave(n, this.subScale(1), this.subWaves === 1);
    this.waveTotal = this.spawnQueue.length; this.nightKills = 0;
    this.emit('waveStart', { n, count: this.spawnQueue.length, sub: 1, subs: this.subWaves });
    this.raid = null; this.flood = null; const rk = raidForDay(n); if (rk) this.startRaid(rk);   // every 5th night from day 15 opens with a raid
    return true;
  }
  // with several waves in a night each one is smaller than a full night; the last one is the biggest (and brings the boss)
  subScale(k) {   // the waves of one night share the night's burglars (the last one is the biggest), so day 10 is not a sudden jump
    const S = this.subWaves; if (S === 1) return 1;
    const w = j => 0.5 + 0.15 * (j - 1); let sum = 0; for (let j = 1; j <= S; j++) sum += w(j);
    return w(k) / sum * (1 + 0.12 * (S - 1));
  }

  // at = optional exact start (motor riders jumping off the bike): { x, y, tx, ty, hop }
  spawnEnemy(type, s, at) {
    const roped = type === 'akyat' && !at;   // Akyat Bahay: no walking in from the sidewalk, he rappels down a rope onto a spot inside the store
    if (roped) { const c = this.akyatDrop(); at = { x: c[0], y: c[1], tx: c[0], ty: c[1] }; }
    const def = ENEMIES[type], n = this.wave + 1, out = (type === 'moto' || type === 'motoduo') ? 5.5 : 0.9;
    const tier = this.tierOf(n);
    const st0 = at ? null : (out > 2 ? { x: s.x + s.ox * out, y: s.y + s.oy * out } : this.sidewalkPoint(s, 2.2));   // burglars come along the sidewalk (bikes ride in from the street)
    const hpMul = (def.boss ? 1 + 0.04 * (n - 1) + 0.0015 * (n - 1) * (n - 1) : 1 + 0.07 * (n - 1) + 0.004 * (n - 1) * (n - 1)) * (def.boss ? 1 + 0.15 * tier : 1 + 0.3 * tier);   // slow pace: day 10 burglars have ~2x HP (was 5.5x), and it keeps climbing smoothly, +15% HP per tier
    const e = {
      id: this.nextId++, type, x: at ? at.x : st0.x, y: at ? at.y : st0.y, hp: def.hp * hpMul, maxhp: def.hp * hpMul,
      speed: def.speed * (0.8 + Math.min(0.08, 0.008 * n)) * Math.min(1.4, 1 + 0.045 * tier), push: def.push * (1 + 0.15 * tier), pushT: 0, armor: def.boss ? Math.min(def.armor + 1, def.armor + Math.floor(tier / 2)) : def.armor + Math.floor(tier / 2), steal: def.steal, bounty: Math.round(def.bounty * (1 + 0.1 * tier)), tier,   // faster, shove harder, tougher armor, a bit more bounty
      tx: at ? at.tx : s.x, ty: at ? at.ty : s.y, noSlow: !!def.noSlow, burn: 0, burnDps: 0, soak: 0, soakDps: 0, kvx: 0, kvy: 0, slow: 0, slowF: 0, stun: 0, slipped: new Set(), iced: new Set(), angle: 0,
      jitter: (this.rng() - 0.5) * 0.0, route: Math.floor(Math.random() * ROUTES),
      flee: 0, wind: 0, pending: null, dash: null, abCd: def.cd * (0.5 + this.rng() * 0.8) * Math.max(0.5, 1.15 - 0.015 * n) * (1 + Math.max(0, 5 - n) * 0.2), dashMul: def.dashMul || 1,
    };
    e.boss = !!def.boss; e.bk = def.bk || null;
    if (st0) e.apr = [this.sidewalkPoint(s, 2.2, 0)];   // sidewalk first, then in through the door
    if (def.shield) { e.shield = e.shieldMax = e.maxhp * def.shield; }   // Door Robber: the door soaks shots until it breaks
    if (e.bk === 'gunslinger') { e.sumCd = 2.5; e.gunFor = null; e.gunT = 0; }
    if (e.bk === 'gunner') e.gunCd = 0.4 + this.rng() * 0.6;
    if (e.bk === 'motoduo') { e.ms = 'enter'; e.mt = 0; e.mh = Math.atan2(-s.ox, -s.oy); e.angle = e.mh; e.life = 0; e.door = s; e.cycle = 0; e.hitSlow = 0; e.sumCd = 0; e.wp = null; e.wpT = 0; e.pk = null; e.tornDone = false; e.parked = false; e.spin = false; }
    if (type === 'akyat') {
      e.ak = { st: roped ? 'rope' : 'walk', t: 0 }; e.lift = 0;
      if (roped) { e.fall = AK_H; e.apr = null; this.emit('akyatDrop', { x: e.x, y: e.y, enemy: e }); }
    }
    if (e.boss && !at) this.emit('bossSpawn', { enemy: e, info: BOSS_INFO[type] });
    if (type === 'moto') { e.moto = 'ride'; e.mdx = -s.ox; e.mdy = -s.oy; e.angle = Math.atan2(e.mdx, e.mdy); e.door = s; e.crossed = false; }
    if (at && at.hop) { e.hop = { t: 0.5, max: 0.5, sx: at.x, sy: at.y }; e.angle = Math.atan2(at.tx - at.x, at.ty - at.y); e.air = 0; }
    if (e.boss && !at) this.startEntrance(e, s);
    this.enemies.push(e);
    return e;
  }

  // ---------- Combat ----------
  damage(e, dmg, pierce = false) {
    if (e.dead) return;
    let crit = false;
    if (this.mods.crit > 0 && this.rng() < this.mods.crit) { dmg *= 2; crit = true; }
    if (!pierce) dmg = Math.max(1, dmg * (e.boss ? 0.4 : 0.2), dmg - e.armor);   // armor never blocks more than 60% (bosses) / 80% of a hit
    if (e.shield > 0 && !e.doorOut) {   // the shield door tanks it (burning / soaking / swirls go straight through)
      e.shield -= dmg; e.flash = 0.05;
      this.emit('shieldHit', { enemy: e, x: e.x, y: e.y });
      if (e.shield <= 0) {
        const over = -e.shield; e.shield = 0; e.speed *= 1.2; e.abCd = Math.min(e.abCd, 1.5);
        this.emit('shieldBreak', { enemy: e, x: e.x, y: e.y });
        if (over > 0) { e.hp -= over; if (e.hp <= 0) this.kill(e); }
      }
      return;
    }
    e.hp -= dmg; e.flash = 0.12;
    this.emit('hit', { x: e.x, y: e.y, crit });
    if (e.hp <= 0) this.kill(e);
  }

  kill(e) {
    if (e.dead) return;
    e.dead = true; this.kills++; this.nightKills = (this.nightKills || 0) + 1;
    let c = Math.round(e.bounty * this.mods.cash);
    if (this.perma.includes('p_pickpocket')) c += 1;
    if (e.boss && this.perma.includes('p_bossbounty')) c *= 3;
    this.cash += c;
    this.emit('kill', { enemy: e, cash: c });
    this.permaKill(e);
    if (e.type === 'molotov') this.molotovFire(e.x, e.y, 2, true);   // the Molotov robber bursts into a 2x2 fire
    else if (e.type === 'moto') this.motoRiders(e);             // shot off the bike: the two riders still bail out
  }

  // permanent cards that trigger on kills
  permaKill(e) {
    const P = this.perma; if (!P.length) return;
    if (P.includes('p_iceRain') && this.kills % 20 === 0) {
      const live = this.enemies.filter(o => !o.dead && o !== e && o.x > 0 && o.y > 0 && o.x < COLS - 1 && o.y < ROWS - 1), def = ITEMS.icecubes;
      for (let i = 0; i < 3 && live.length; i++) {
        const o = live.splice(Math.floor(this.rng() * live.length), 1)[0];
        const sk = { id: this.nextId++, kind: 'skill', type: 'icecubes', x: Math.round(o.x), y: Math.round(o.y), t: def.fuse, max: def.fuse, left: 0, gap: 0, kick: 0 };
        this.skills.push(sk); this.emit('skillPlace', { skill: sk });
      }
    }
    if (P.includes('p_chain') && this.kills % 15 === 0 && !this._chain) {
      this._chain = true;
      for (const o of [...this.enemies]) if (!o.dead) this.damage(o, 15 * this.mods.globalDmg, true);
      this._chain = false; this.emit('perma', { id: 'p_chain' });
    }
  }

  progress(e) {
    const cx = Math.min(COLS - 1, Math.max(0, Math.round(e.x))), cy = Math.min(ROWS - 1, Math.max(0, Math.round(e.y)));
    const d = this.dist[idx(cx, cy)];
    return d < 0 ? 999 : d;
  }

  towerFire(t) {
    const range = this.stat(t, 'range'), dmg = this.stat(t, 'dmg');
    const inRange = [];
    for (const e of this.enemies) if (!e.dead && e.x > -0.5 && e.y > -0.5 && e.x < COLS - 0.5 && e.y < ROWS - 0.5 && Math.hypot(e.x - t.x, e.y - t.y) <= range && !this.inSmoke(e.x, e.y) && !(e.fall > 0)) inRange.push(e);   // smoke blocks the view
    if (t.type === 'water') {   // the Water Dispenser always goes for enemy fire first (even with no burglar around)
      const hot = this.fireTarget(t, range);
      if (hot) return this.waterDouse(t, hot, dmg);
    }
    if (!inRange.length) { if (t.facing !== undefined) t.angle = t.facing; return false; }   // idle: face an open side
    if (t.type === 'tissue') return this.tissueFire(t, inRange, dmg);   // only along its own row / column
    if (t.type === 'choco') return this.chocoFire(t, inRange, dmg);     // only along its own row / column, spikes on every tile
    if (t.type === 'coffee') {   // splash: everyone inside the 4x4 square around the machine
      const A = ITEMS.coffee.area, hit = inRange.filter(e => Math.abs(e.x - t.x) <= A && Math.abs(e.y - t.y) <= A);
      if (!hit.length) { if (t.facing !== undefined) t.angle = t.facing; return false; }
      for (const e of hit) this.damage(e, dmg);
      for (const o of this.towers) if (o !== t && o.kind === 'tower' && o.type !== 'coffee' && Math.abs(o.x - t.x) <= A && Math.abs(o.y - t.y) <= A) o.coffeeT = ITEMS.coffee.buffTime;   // caffeinated machines
      this.emit('coffeeSplash', { tower: t, half: A });
      return true;
    }
    if (t.type === 'micro') {
      for (const e of inRange) this.damage(e, dmg);
      this.emit('pulse', { tower: t, r: range });
      return true;
    }
    // prefer enemy closest to the register; sauce prefers un-burnt, soda prefers un-slowed
    let best = null, bs = 1e9;
    for (const e of inRange) {
      let s = this.progress(e) * 10 + e.hp * 0.001;
      if (t.type === 'sauce' && e.burn > 0.5) s += 40;
      if (t.type === 'soda' && e.slow > 0.5) s += 40;
      if (t.type === 'cola' && e.soak > 0.5) s += 15;
      if (t.type === 'atm') s -= 12 * inRange.filter(o => o !== e && Math.hypot(o.x - e.x, o.y - e.y) <= ITEMS.atm.swirlR).length;   // aim where the crowd is
      if (s < bs) { bs = s; best = e; }
    }
    t.angle = Math.atan2(best.x - t.x, best.y - t.y);
    if (t.type === 'soda' && !(t.rapid > 0) && this.rng() < SODA_RAPID_CHANCE) { t.rapid = SODA_RAPID_TIME; this.emit('sodaRapid', { tower: t }); }
    const vend = t.type === 'cans';
    if (t.type === 'sauce') {   // lob: aim where the burglar WILL be, the glob can't turn in the air
      const sp = 5.5, fl = Math.hypot(best.x - t.x, best.y - t.y) / sp;
      let lx = best.x, ly = best.y;
      const mdx = best.tx - best.x, mdy = best.ty - best.y, md = Math.hypot(mdx, mdy);
      if (md > 0.01 && best.stun <= 0) { const mv = Math.min(md, best.speed * (best.slow > 0 ? 1 - best.slowF : 1) * fl); lx += mdx / md * mv; ly += mdy / md * mv; }
      const def = ITEMS.sauce;
      for (let pi = 0; pi <= (this.mods.projExtra || 0); pi++) this.projectiles.push({ delay: pi * 0.18, id: this.nextId++, kind: 'sauce', lob: true, arc: 1.7, x: t.x, y: t.y, h: 0.95, h0: 0.95, sx: t.x, sy: t.y,
        d0: Math.max(0.3, Math.hypot(lx - t.x, ly - t.y)), target: null, tx: lx, ty: ly, speed: sp, dmg, level: t.level, dx: 0, dy: 0,
        burnDps: def.burn * this.mods.burn * this.mods.globalDmg * (1 + 0.35 * (t.level - 1)) });
      this.emit('shoot', { tower: t });
      return true;
    }
    const f = t.facing || 0;
    const front = vend || ['hotdog', 'fridge', 'gum', 'cola', 'atm', 'water', 'donut', 'cereal', 'noodle', 'eggtray'].includes(t.type);   // these dispense from a chute on their front side
    const sx = t.x + (front ? Math.sin(f) * 0.32 : 0), sy = t.y + (front ? Math.cos(f) * 0.32 : 0);
    if (t.type === 'fridge') return this.fridgeFire(t, best, dmg, sx, sy);
    if (t.type === 'water') return this.waterFire(t, inRange, dmg, sx, sy);
    if (t.type === 'donut') return this.donutFire(t, inRange, dmg, sx, sy);
    if (t.type === 'cereal') return this.cerealFire(t, inRange, dmg, sx, sy);
    if (t.type === 'noodle') return this.noodleFire(t, best, dmg, sx, sy);
    if (t.type === 'eggtray') return this.eggFire(t, best, dmg, sx, sy);
    const speed = { cans: 10, gum: 8.5, cola: 11, atm: 8 }[t.type] || 9;
    const H0 = { cans: 0.32, gum: 0.4, cola: 0.5, atm: 0.62 }[t.type] ?? 0.8;   // height of the chute / nozzle / slot the shot comes out of
    const d0 = Math.hypot(best.x - sx, best.y - sy);
    const n = (t.type === 'gum' ? ITEMS.gum.burst + (this.mods.gumExtra || 0) : 1) + (this.mods.projExtra || 0);   // bubblegum: a burst of gumballs, one after another
    for (let i = 0; i < n; i++) {
      this.projectiles.push({ id: this.nextId++, kind: t.type, x: sx, y: sy, h: H0, h0: H0, sx, sy, d0: Math.max(0.3, d0), target: best,
        tx: best.x, ty: best.y, speed, dmg, level: t.level, dx: 0, dy: 0, delay: i * 0.11,
        color: vend ? CAN_COLORS[Math.floor(this.rng() * CAN_COLORS.length)] : t.type === 'gum' ? GUM_COLORS[Math.floor(this.rng() * GUM_COLORS.length)] : 0,
        bouncesLeft: t.type === 'hotdog' ? ITEMS.hotdog.bounces + (t.level - 1) + this.mods.bounce : 0, bounce: 0, hit: new Set() });
    }
    this.emit('shoot', { tower: t });
    return true;
  }

  // ---------- Fridge: milk, ice cream, and sometimes ice cubes ----------
  fridgeFire(t, best, dmg, sx, sy) {
    const chance = ITEMS.fridge.iceChance + this.mods.ice;
    if (this.rng() < chance) {   // lob a bag of ice cubes: lands, scatters on the floor, freezes burglars
      const sp = 5.5, fl = Math.hypot(best.x - sx, best.y - sy) / sp;
      let lx = best.x, ly = best.y;
      const mdx = best.tx - best.x, mdy = best.ty - best.y, md = Math.hypot(mdx, mdy);
      if (md > 0.01 && best.stun <= 0) { const mv = Math.min(md, best.speed * (best.slow > 0 ? 1 - best.slowF : 1) * fl); lx += mdx / md * mv; ly += mdy / md * mv; }
      for (let pi = 0; pi <= (this.mods.projExtra || 0); pi++) this.projectiles.push({ delay: pi * 0.18, id: this.nextId++, kind: 'ice', lob: true, arc: 1.5, x: sx, y: sy, h: 0.95, h0: 0.95, sx, sy,
        d0: Math.max(0.3, Math.hypot(lx - sx, ly - sy)), target: null, tx: lx, ty: ly, speed: sp, dmg, level: t.level, dx: 0, dy: 0 });
    } else {
      const kind = this.rng() < 0.5 ? 'milk' : 'icecream';
      for (let pi = 0; pi <= (this.mods.projExtra || 0); pi++) this.projectiles.push({ delay: pi * 0.18, id: this.nextId++, kind, x: sx, y: sy, h: 0.8, h0: 0.8, sx, sy, d0: Math.max(0.3, Math.hypot(best.x - sx, best.y - sy)),
        target: best, tx: best.x, ty: best.y, speed: 9, dmg, level: t.level, dx: 0, dy: 0 });
    }
    this.emit('shoot', { tower: t });
    return true;
  }

  chill(e, f, time) { if (e.noSlow) return; e.slow = Math.max(e.slow, time); e.slowF = Math.max(e.slowF, Math.min(0.85, f)); }
  freeze(e, patch) {
    if (e.dead) return;
    if (patch) { if (e.iced.has(patch.id)) return; e.iced.add(patch.id); }
    if (e.noSlow) { this.emit('immune', { enemy: e }); return; }   // the puffer jacket shrugs off the cold
    e.stun = Math.max(e.stun, e.boss ? 0.5 : 1.2);
    e.dash = null; e.wind = 0; e.pending = null;
    this.chill(e, 0.5, 2.2);
    this.emit('freeze', { enemy: e });
  }
  iceBurst(x, y, p) {
    const r = 1.0, cubes = [];
    for (let i = 0; i < 6; i++) { const a = this.rng() * Math.PI * 2, d = Math.sqrt(this.rng()) * r * 0.9; cubes.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, rot: this.rng() * 6.28 }); }
    const patch = { id: this.nextId++, x, y, r, t: ICE_TIME, max: ICE_TIME, cubes };
    this.ice.push(patch);
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - x, e.y - y) > r) continue;
      this.damage(e, p.dmg * 0.6);
      this.freeze(e, patch);
    }
    this.emit('iceBurst', { x, y, r, cubes, patch });
  }
  creamSplat(x, y, p) {
    const r = 0.85;
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - x, e.y - y) > r) continue;
      this.damage(e, p.dmg * 0.85);
      if (!e.dead) this.chill(e, 0.4, 2);
    }
    this.emit('splash', { x, y, r });
  }

  // ---------- Hot Dog Launcher: bounces from burglar to burglar ----------
  hotdogHit(p) {
    const e = p.target;
    if (e && !e.dead) { this.damage(e, p.dmg * Math.pow(0.85, p.bounce || 0)); p.hit.add(e.id); }
    if ((p.bouncesLeft || 0) <= 0) return;
    const bx = e ? e.x : p.tx, by = e ? e.y : p.ty;
    let best = null, bd = 1e9;
    for (const o of this.enemies) {
      if (o.dead || p.hit.has(o.id) || o.x < -0.5) continue;
      const d = Math.hypot(o.x - bx, o.y - by);
      if (d <= BOUNCE_RANGE && d < bd) { bd = d; best = o; }
    }
    if (!best) return;
    this.projectiles.push({ id: this.nextId++, kind: 'hotdog', x: bx, y: by, h: p.h, h0: p.h, sx: bx, sy: by, d0: Math.max(0.3, bd), target: best,
      tx: best.x, ty: best.y, speed: 9, dmg: p.dmg, level: p.level, dx: 0, dy: 0, hit: p.hit, bouncesLeft: p.bouncesLeft - 1, bounce: (p.bounce || 0) + 1 });
    this.emit('bounce', { x: bx, y: by });
  }

  splash(x, y, p) {
    const def = ITEMS.soda, r = def.splash * this.mods.splash;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - x, e.y - y) <= r) {
        this.damage(e, p.dmg);
        if (!e.noSlow) { e.slow = def.slowTime; e.slowF = Math.min(0.85, def.slow + this.mods.slow); }
      }
    }
    this.emit('splash', { x, y, r, kind: 'soda' });
  }

  // ---------- Cola Dispenser: shoves burglars back and keeps soaking them ----------
  drench(e, dps, time) {
    e.soakDps = e.soak > 0 ? Math.max(e.soakDps, dps) : dps;
    e.soak = Math.max(e.soak || 0, time);
  }
  // adds knock-back velocity (tiles/s); moveEnemy applies it and it fades out quickly
  shove(e, dx, dy, f, cap = COLA_PUSH_CAP) {
    e.kvx = (e.kvx || 0) + dx * f; e.kvy = (e.kvy || 0) + dy * f;
    const m = Math.hypot(e.kvx, e.kvy);
    if (m > cap) { e.kvx *= cap / m; e.kvy *= cap / m; }
  }
  // ---------- skill items (night) ----------
  stepSkill(sk, dt) {
    const def = ITEMS[sk.type];
    if (sk.kick > 0) sk.kick = Math.max(0, sk.kick - dt * 6);
    if (sk.type === 'shakecola') { sk.t -= dt; if (sk.t <= 0) { sk.done = true; this.colaBlast(sk, def); } return; }
    if (sk.type === 'icecubes') return this.stepIceDrop(sk, dt, def);
    if (sk.type === 'bananas') return this.stepBananas(sk, dt, def);
    if (sk.type === 'burger') return this.stepBurger(sk, dt, def);
    if (sk.type === 'goldapple') return this.stepGoldApple(sk, dt, def);
    if (sk.type === 'waterbottles') return this.stepWaterBottles(sk, dt, def);
    if (sk.type === 'chocobar') return this.stepChocoBar(sk, dt, def);
    // cigarette pack: lobs its cigarettes one after another, then disappears
    sk.gap -= dt;
    if (sk.left > 0 && sk.gap <= 0) { sk.gap = def.interval; sk.left--; this.lobCig(sk, def); sk.kick = 1; }
    if (sk.left <= 0) { sk.t += dt; if (sk.t > 0.45) sk.done = true; }
  }
  colaBlast(sk, def) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = e.x - sk.x, dy = e.y - sk.y, d = Math.hypot(dx, dy);
      if (d > def.radius) continue;
      this.damage(e, def.dmg * this.mods.globalDmg);
      if (e.dead) continue;
      this.drench(e, def.soak * this.mods.globalDmg, def.soakTime);
      const a = this.rng() * Math.PI * 2, nx = d > 0.05 ? dx / d : Math.cos(a), ny = d > 0.05 ? dy / d : Math.sin(a);   // straight away from the bottle
      this.shove(e, nx, ny, def.push * (1 - 0.5 * d / def.radius) * (e.boss ? 0.35 : 1), 9);
      e.dash = null; e.wind = 0; e.pending = null;
    }
    if (def.puddle) (this.zones ||= []).push({ id: this.nextId++, kind: 'cola', x: sk.x, y: sk.y, r: def.radius * 0.95, t: def.puddle, max: def.puddle, slow: def.puddleSlow, soak: def.soak * 0.5 * this.mods.globalDmg });
    this.emit('colaBlast', { x: sk.x, y: sk.y, r: def.radius, time: def.puddle || 2 });
  }
  // ---------- Ice Cube Drop: falls from the ceiling (even onto items), then snaps into a 3x3 freeze ----------
  stepIceDrop(sk, dt, def) {
    sk.t -= dt;
    if (!sk.landed && sk.t <= def.snap) { sk.landed = true; this.emit('iceLand', { x: sk.x, y: sk.y }); }
    if (sk.t <= 0 && !sk.done) { sk.done = true; this.iceSnap(sk, def); }
  }
  iceSnap(sk, def) {
    const half = def.size / 2, dmg = def.dmg * this.mods.globalDmg;
    for (const e of this.enemies) {
      if (e.dead || Math.abs(e.x - sk.x) > half || Math.abs(e.y - sk.y) > half) continue;
      this.damage(e, dmg); if (e.dead) continue;
      this.freeze(e, null);
      if (!e.noSlow) { e.stun = Math.max(e.stun, e.boss ? 0.7 : def.freeze); this.chill(e, def.slow, def.slowTime); }
      e.burn = 0;
    }
    for (const f of this.fires) if (f.foe && Math.abs(f.x - sk.x) < half + f.half && Math.abs(f.y - sk.y) < half + f.half) f.t = Math.min(f.t, 0.25);   // the cold puts out molotov fire
    (this.zones ||= []).push({ id: this.nextId++, kind: 'frost', x: sk.x, y: sk.y, half, t: def.zoneTime, max: def.zoneTime, slow: 0.5 });
    this.emit('iceSnap', { x: sk.x, y: sk.y, size: def.size, time: def.zoneTime });
  }
  // ---------- Banana Split: the crate pops, then lobs 10 bananas that explode where they land ----------
  stepBananas(sk, dt, def) {
    if (!sk.popped) {
      sk.t -= dt;
      if (sk.t <= 0) { sk.popped = true; sk.gap = 0; sk.after = 0; sk.kick = 1; this.emit('bananaPop', { x: sk.x, y: sk.y }); }
      return;
    }
    sk.gap -= dt;
    if (sk.left > 0 && sk.gap <= 0) { sk.gap = def.interval; sk.left--; this.lobBanana(sk, def, def.count - sk.left - 1); sk.kick = 0.5; }
    if (sk.left <= 0) { sk.after += dt; if (sk.after > 0.6) sk.done = true; }
  }
  lobBanana(sk, def, i) {
    if (i === 0) {   // every banana picks its own burglar, shuffled so they spread out
      sk.pool = this.enemies.filter(e => !e.dead && e.x > -0.5 && e.y > -0.5 && e.x < COLS - 0.5 && e.y < ROWS - 0.5 && Math.hypot(e.x - sk.x, e.y - sk.y) <= def.range);
      for (let k = sk.pool.length - 1; k > 0; k--) { const j = Math.floor(this.rng() * (k + 1)); [sk.pool[k], sk.pool[j]] = [sk.pool[j], sk.pool[k]]; }
    }
    let tx, ty;
    const e = sk.pool && sk.pool.length ? sk.pool[i % sk.pool.length] : null;
    if (e && !e.dead) { tx = e.x + (e.tx - e.x) * 0.4 + (this.rng() - 0.5) * 0.9; ty = e.y + (e.ty - e.y) * 0.4 + (this.rng() - 0.5) * 0.9; }
    else { const a = this.rng() * Math.PI * 2, r = Math.sqrt(this.rng()) * def.spread; tx = sk.x + Math.cos(a) * r; ty = sk.y + Math.sin(a) * r; }
    tx = Math.max(0, Math.min(COLS - 1, tx)); ty = Math.max(0, Math.min(ROWS - 1, ty));
    this.projectiles.push({ id: this.nextId++, kind: 'banana', lob: true, arc: 1.5 + this.rng() * 0.8, x: sk.x, y: sk.y, h: 0.7, h0: 0.7, sx: sk.x, sy: sk.y,
      d0: Math.max(0.5, Math.hypot(tx - sk.x, ty - sk.y)), target: null, tx, ty, speed: 5 + this.rng() * 1.5, dmg: def.dmg, level: 1, dx: 0, dy: 0 });
    this.emit('bananaLaunch', { skill: sk });
  }
  bananaBoom(p) {
    const def = ITEMS.bananas;
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - p.tx, e.y - p.ty) > def.radius) continue;
      this.damage(e, def.dmg * this.mods.globalDmg);
      if (!e.dead && !e.noSlow) e.stun = Math.max(e.stun, e.boss ? 0.1 : def.slip);   // slips on the banana mush
    }
    this.emit('bananaBoom', { x: p.tx, y: p.ty, r: def.radius });
  }
  // ---------- All Out Burger: falls (even onto items), splashes sauce, stands as a 5 second wall, pops into 20 tiny burgers ----------
  stepBurger(sk, dt, def) {
    if (sk.phase === 'minis') {   // the tiny burgers are flying: they pierce everyone on their way and pop where they hit the wall
      sk.after = (sk.after || 0) + dt;
      this.stepMinis(sk, def);
      if (sk.minis.every(p => p.done) || sk.after > 4) sk.done = true;
      return;
    }
    if (!sk.landed) { sk.t -= dt; if (sk.t <= 0) this.burgerLand(sk, def); return; }
    sk.h -= dt;
    if (sk.h <= 0) this.burgerPop(sk, def);
  }
  burgerLand(sk, def) {
    sk.landed = true; sk.t = 0; sk.h = def.hold; sk.walls = [];
    const half = def.size / 2, dmg = def.dmg * this.mods.globalDmg;
    for (const e of this.enemies) {   // under the burger: full damage + stun; the sauce splashes a little further out for half damage
      if (e.dead) continue;
      const cd = Math.max(Math.abs(e.x - sk.x), Math.abs(e.y - sk.y));
      if (cd > half + 0.8) continue;
      this.damage(e, cd <= half ? dmg : dmg * 0.5); if (e.dead) continue;
      if (cd <= half && !e.noSlow) e.stun = Math.max(e.stun, e.boss ? 0.15 : def.stun);
      this.chill(e, def.sauceSlow, def.sauceTime);   // sticky sauce
    }
    (this.zones ||= []).push({ id: this.nextId++, kind: 'sauce', x: sk.x, y: sk.y, r: half + 0.5, t: def.sauceTime, max: def.sauceTime, slow: def.sauceSlow });
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {   // every free cell under it becomes a wall for a moment (cells that already hold items stay as they are)
      const cx = sk.x + i, cy = sk.y + j;
      if (!this.boxCellOk(cx, cy)) continue;
      const w = { id: this.nextId++, kind: 'shelf', type: 'burgerwall', x: cx, y: cy, v: 0, units: 0, hp: ITEMS.burgerwall.hp, maxhp: ITEMS.burgerwall.hp, hit: 0, placed: false, cost: 0, ttl: def.hold + 1, ttlMax: def.hold + 1, age: 0 };
      this.shelves.push(w); this.blocked[idx(cx, cy)] = 3; sk.walls.push(w);
    }
    for (const e of this.enemies) {   // burglars that were walking INTO a wall cell turn back to the cell they are in
      if (e.dead || !sk.walls.some(w => w.x === e.tx && w.y === e.ty) || Math.hypot(e.x - e.tx, e.y - e.ty) <= 0.45) continue;
      e.tx = Math.max(0, Math.min(COLS - 1, Math.round(e.x))); e.ty = Math.max(0, Math.min(ROWS - 1, Math.round(e.y)));
    }
    this.refreshPaths();
    this.emit('burgerLand', { x: sk.x, y: sk.y, size: def.size });
  }
  burgerPop(sk, def) {
    for (const w of sk.walls || []) {   // the wall is gone (quietly: the pop effect covers it)
      if (!this.shelves.includes(w)) continue;
      this.shelves = this.shelves.filter(x => x !== w); this.blocked[idx(w.x, w.y)] = 0;
    }
    sk.walls = []; this.refreshPaths();
    for (const e of this.enemies) {   // the pop itself shoves and hurts everything close
      if (e.dead) continue;
      const dx = e.x - sk.x, dy = e.y - sk.y, d = Math.hypot(dx, dy);
      if (d > def.popR) continue;
      this.damage(e, def.popDmg * this.mods.globalDmg); if (e.dead) continue;
      const a = this.rng() * Math.PI * 2, nx = d > 0.05 ? dx / d : Math.cos(a), ny = d > 0.05 ? dy / d : Math.sin(a);
      this.shove(e, nx, ny, def.push * (e.boss ? 0.35 : 1), 7);
    }
    sk.phase = 'minis'; sk.after = 0; sk.minis = [];
    const lo = -0.45, hiX = COLS - 0.55, hiY = ROWS - 0.55;
    for (let k = 0; k < def.minis; k++) {   // 20 tiny burgers, spread evenly around the circle, flying straight out until they hit the wall
      const a = Math.PI / 4 + k * (Math.PI * 2 / def.minis), ux = Math.cos(a), uy = Math.sin(a);
      let tm = 99;
      if (ux > 0.001) tm = Math.min(tm, (hiX - sk.x) / ux); else if (ux < -0.001) tm = Math.min(tm, (lo - sk.x) / ux);
      if (uy > 0.001) tm = Math.min(tm, (hiY - sk.y) / uy); else if (uy < -0.001) tm = Math.min(tm, (lo - sk.y) / uy);
      tm = Math.max(0.5, tm);
      const p = { id: this.nextId++, kind: 'miniburger', lob: true, arc: 0.1, x: sk.x, y: sk.y, h: 0.6, h0: 0.6, sx: sk.x, sy: sk.y, d0: tm, target: null,
        tx: sk.x + ux * tm, ty: sk.y + uy * tm, speed: def.miniSpeed, dmg: def.miniDmg * this.mods.globalDmg, level: 1, dx: ux, dy: uy, hit: new Set() };
      this.projectiles.push(p); sk.minis.push(p);
    }
    this.emit('burgerPop', { x: sk.x, y: sk.y, size: def.size });
  }
  stepMinis(sk, def) {
    for (const p of sk.minis) {
      if (p.done) continue;
      for (const e of this.enemies) {
        if (e.dead || p.hit.has(e) || Math.hypot(e.x - p.x, e.y - p.y) > def.miniR) continue;
        p.hit.add(e); this.damage(e, p.dmg);
        if (!e.dead && !e.noSlow) e.stun = Math.max(e.stun, e.boss ? 0.05 : 0.25);
        this.emit('miniHit', { x: e.x, y: e.y });
      }
    }
  }
  miniPop(p) {   // a tiny burger smashes into the wall: it is destroyed in a small sauce pop
    const def = ITEMS.burger;
    for (const e of this.enemies) {
      if (e.dead || p.hit.has(e) || Math.hypot(e.x - p.tx, e.y - p.ty) > def.popSplash) continue;
      this.damage(e, p.dmg * 0.5);
    }
    this.emit('miniPop', { x: p.tx, y: p.ty });
  }
  // ---------- Water Bottles: the pack falls, bursts open and scatters bottles over the 5x5 floor, then they all burst in one splash that puts out every fire ----------
  rollBottles(x, y, def) {   // one bottle per spot, spread over the 5x5 grid (some cells get none, some a bit off-centre)
    const half = Math.floor(def.size / 2), cells = [];
    for (let i = -half; i <= half; i++) for (let j = -half; j <= half; j++) {
      const cx = x + i, cy = y + j;
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) continue;
      cells.push([cx, cy]);
    }
    for (let k = cells.length - 1; k > 0; k--) { const j = Math.floor(this.rng() * (k + 1)); [cells[k], cells[j]] = [cells[j], cells[k]]; }
    return cells.slice(0, def.bottles).map(([cx, cy]) => ({ x: cx + (this.rng() - 0.5) * 0.5, y: cy + (this.rng() - 0.5) * 0.5, rot: this.rng() * Math.PI * 2, roll: (this.rng() < 0.5 ? 1 : -1) * (1.2 + this.rng() * 1.6) }));
  }
  stepWaterBottles(sk, dt, def) {
    if (!sk.landed) {
      sk.t -= dt;
      if (sk.t <= 0) { sk.landed = true; sk.s = def.scatter; sk.sMax = def.scatter; this.emit('waterLand', { x: sk.x, y: sk.y, bottles: sk.bottles }); }
      return;
    }
    sk.s -= dt;
    if (sk.s <= 0 && !sk.done) { sk.done = true; this.waterBurst(sk, def); }
  }
  waterBurst(sk, def) {
    const half = def.size / 2, dmg = def.dmg * this.mods.globalDmg;
    for (const e of this.enemies) {
      if (e.dead || Math.abs(e.x - sk.x) > half || Math.abs(e.y - sk.y) > half) continue;
      this.damage(e, dmg); if (e.dead) continue;
      this.chill(e, def.slow, def.slowTime);
      e.burn = 0; e.burnDps = 0;   // a burning burglar is doused
      const dx = e.x - sk.x, dy = e.y - sk.y, d = Math.hypot(dx, dy), a = this.rng() * Math.PI * 2;
      this.shove(e, d > 0.05 ? dx / d : Math.cos(a), d > 0.05 ? dy / d : Math.sin(a), def.push * (e.boss ? 0.35 : 1), 6);
    }
    let out = 0;
    for (const f of this.fires) if (f.foe && f.t > 0 && Math.abs(f.x - sk.x) < half + f.half && Math.abs(f.y - sk.y) < half + f.half) { f.t = 0; out++; }   // molotov / raid fire: gone at once
    for (const it of [...this.towers.filter(x => x.kind === 'tower'), ...this.shelves]) {   // burning shelves and machines are put out too
      if (!(it.burning > 0) || Math.abs(it.x - sk.x) > half + 0.6 || Math.abs(it.y - sk.y) > half + 0.6) continue;
      it.burning = 0; it.burnMul = 1; it.bt = 0; out++;
    }
    (this.zones ||= []).push({ id: this.nextId++, kind: 'water', x: sk.x, y: sk.y, half, t: def.zoneTime, max: def.zoneTime, slow: 0.4 });
    this.emit('waterBurst', { x: sk.x, y: sk.y, size: def.size, time: def.zoneTime, bottles: sk.bottles, out });
  }
  // ---------- Chocolate Bar: falls (even onto items), stands as a 3x3 fence, and shields whatever is under it ----------
  stepChocoBar(sk, dt, def) {
    if (!sk.landed) { sk.t -= dt; if (sk.t <= 0) this.chocoLand(sk, def); return; }
    sk.h -= dt;
    if (sk.h <= 0 && !sk.done) this.chocoBreak(sk, def);
  }
  chocoLand(sk, def) {
    sk.landed = true; sk.t = 0; sk.h = def.hold; sk.walls = []; sk.guard = [];
    const half = def.size / 2, dmg = def.dmg * this.mods.globalDmg;
    for (const e of this.enemies) {   // the bar bonks whoever is under it
      if (e.dead || Math.abs(e.x - sk.x) > half || Math.abs(e.y - sk.y) > half) continue;
      this.damage(e, dmg); if (e.dead) continue;
      if (!e.noSlow) e.stun = Math.max(e.stun, e.boss ? 0.12 : def.stun);
    }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const cx = sk.x + i, cy = sk.y + j;
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) continue;
      if (this.boxCellOk(cx, cy)) {   // a free cell becomes a chocolate fence piece
        const w = { id: this.nextId++, kind: 'shelf', type: 'chocowall', x: cx, y: cy, v: 0, units: 0, hp: ITEMS.chocowall.hp, maxhp: ITEMS.chocowall.hp, hit: 0, placed: false, cost: 0, ttl: def.hold + 1, ttlMax: def.hold + 1, age: 0 };
        this.shelves.push(w); this.blocked[idx(cx, cy)] = 3; sk.walls.push(w);
      }
    }
    // everything standing under the bar gets a chocolate shield: extra HP on top of its own, gone again when the bar goes
    for (const it of [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves]) {
      if (it.type === 'chocowall' || it.type === 'burgerwall' || it.type === 'cerealbox' || it.ttl !== undefined) continue;
      if (!this.cellsOf(it).some(([x, y]) => Math.abs(x - sk.x) <= 1 && Math.abs(y - sk.y) <= 1)) continue;
      it.hp += def.shield; sk.guard.push(it);
    }
    for (const e of this.enemies) {   // burglars that were walking INTO a new fence piece turn back to the cell they are in
      if (e.dead || !sk.walls.some(w => w.x === e.tx && w.y === e.ty) || Math.hypot(e.x - e.tx, e.y - e.ty) <= 0.45) continue;
      e.tx = Math.max(0, Math.min(COLS - 1, Math.round(e.x))); e.ty = Math.max(0, Math.min(ROWS - 1, Math.round(e.y)));
    }
    this.refreshPaths();
    this.emit('chocoLand', { x: sk.x, y: sk.y, size: def.size });
  }
  chocoBreak(sk, def) {
    sk.done = true;
    for (const w of sk.walls || []) {
      if (!this.shelves.includes(w)) continue;
      this.shelves = this.shelves.filter(x => x !== w); this.blocked[idx(w.x, w.y)] = 0;
    }
    for (const it of sk.guard || []) if (it.hp > it.maxhp) it.hp = Math.max(1, Math.min(it.hp, it.maxhp));   // the shield melts: keep the item alive, but never above its own max
    sk.walls = []; sk.guard = []; this.refreshPaths();
    this.emit('chocoBreak', { x: sk.x, y: sk.y, size: def.size });
  }
  // ---------- Golden Apple: powers up every machine for 3 seconds, then bursts in a golden 3x3 ----------
  stepGoldApple(sk, dt, def) {
    sk.t -= dt;
    if (sk.t <= 0 && !sk.done) { sk.done = true; this.goldBlast(sk, def); }
  }
  goldBlast(sk, def) {
    const half = def.size / 2;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const dx = e.x - sk.x, dy = e.y - sk.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > half || Math.abs(dy) > half) continue;
      this.damage(e, def.dmg * this.mods.globalDmg); if (e.dead) continue;
      this.drench(e, def.soak * this.mods.globalDmg, def.soakTime);
      const a = this.rng() * Math.PI * 2, nx = d > 0.05 ? dx / d : Math.cos(a), ny = d > 0.05 ? dy / d : Math.sin(a);
      this.shove(e, nx, ny, def.push * (1 - 0.4 * d / (half * 1.42)) * (e.boss ? 0.35 : 1), 9);
      e.dash = null; e.wind = 0; e.pending = null;
    }
    (this.zones ||= []).push({ id: this.nextId++, kind: 'gold', x: sk.x, y: sk.y, r: half * 1.05, t: def.puddle, max: def.puddle, slow: def.puddleSlow, soak: def.soak * 0.5 * this.mods.globalDmg });
    this.emit('goldBlast', { x: sk.x, y: sk.y, size: def.size, time: def.puddle });
  }
  lobCig(sk, def) {
    const near = this.enemies.filter(e => !e.dead && e.x > -0.5 && e.y > -0.5 && e.x < COLS - 0.5 && e.y < ROWS - 0.5 && Math.hypot(e.x - sk.x, e.y - sk.y) <= def.range);
    let tx, ty;
    if (near.length) {
      const e = near[Math.floor(this.rng() * near.length)];
      tx = e.x + (e.tx - e.x) * 0.4 + (this.rng() - 0.5) * 1.1; ty = e.y + (e.ty - e.y) * 0.4 + (this.rng() - 0.5) * 1.1;   // a little ahead of where they're walking
    } else {
      const a = this.rng() * Math.PI * 2, r = Math.sqrt(this.rng()) * def.spread;
      tx = sk.x + Math.cos(a) * r; ty = sk.y + Math.sin(a) * r;
    }
    tx = Math.max(0, Math.min(COLS - 1, tx)); ty = Math.max(0, Math.min(ROWS - 1, ty));
    this.projectiles.push({ id: this.nextId++, kind: 'cig', lob: true, arc: 1.4 + this.rng() * 0.7, x: sk.x, y: sk.y, h: 0.6, h0: 0.6, sx: sk.x, sy: sk.y,
      d0: Math.max(0.5, Math.hypot(tx - sk.x, ty - sk.y)), target: null, tx, ty, speed: 4.4 + this.rng() * 1.2, dmg: def.dmg, level: 1, dx: 0, dy: 0 });
    this.emit('cigLaunch', { skill: sk });
  }
  cigBoom(p) {   // a lit cigarette only pops where it lands on the floor: small blast, sets burglars smouldering
    const def = ITEMS.cigs;
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - p.tx, e.y - p.ty) > def.radius) continue;
      this.damage(e, def.dmg * this.mods.globalDmg);
      if (!e.dead) this.ignite(e, def.burn * this.mods.globalDmg, def.burnTime);
    }
    this.emit('cigBoom', { x: p.tx, y: p.ty, r: def.radius });
  }
  applyKnock(e, dt) {
    if (e.bk === 'motoduo') { e.kvx = 0; e.kvy = 0; return; }   // a motorbike doesn't get shoved
    if (!e.kvx && !e.kvy) return;
    const nx = e.x + e.kvx * dt, ny = e.y + e.kvy * dt, cx = Math.round(nx), cy = Math.round(ny);
    if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || this.blocked[idx(cx, cy)] !== 0) { e.kvx = 0; e.kvy = 0; return; }   // never shove them through walls, shelves or machines
    e.x = nx; e.y = ny;
    const f = Math.exp(-5 * dt); e.kvx *= f; e.kvy *= f;
    if (Math.hypot(e.kvx, e.kvy) < 0.05) { e.kvx = 0; e.kvy = 0; }
  }
  colaHit(p) {
    const e = p.target, def = ITEMS.cola;
    const hx = e && !e.dead ? e.x : p.tx, hy = e && !e.dead ? e.y : p.ty;
    const dps = def.soak * (this.mods.soak ?? 1) * this.mods.globalDmg * (1 + 0.35 * (p.level - 1));
    for (const o of this.enemies) {
      if (o.dead || Math.hypot(o.x - hx, o.y - hy) > def.splash) continue;
      this.damage(o, o === e ? p.dmg : p.dmg * 0.5);
      if (o.dead) continue;
      this.drench(o, dps, def.soakTime);
      this.shove(o, p.dx, p.dy, def.push * (this.mods.push ?? 1) * (o.boss ? 0.3 : 1));
    }
    this.emit('colaSplash', { x: hx, y: hy, r: def.splash });
  }

  // ---------- Noodle Station: lobs cup noodles that splash like a (weaker) Cola ----------
  noodleFire(t, best, dmg, sx, sy) {
    const sp = 5.2, fl = Math.hypot(best.x - sx, best.y - sy) / sp;
    let lx = best.x, ly = best.y;
    const mdx = best.tx - best.x, mdy = best.ty - best.y, md = Math.hypot(mdx, mdy);
    if (md > 0.01 && best.stun <= 0) { const mv = Math.min(md, best.speed * (best.slow > 0 ? 1 - best.slowF : 1) * fl); lx += mdx / md * mv; ly += mdy / md * mv; }   // lead the shot
    this.projectiles.push({ id: this.nextId++, kind: 'noodle', lob: true, arc: 1.5, x: sx, y: sy, h: 0.5, h0: 0.5, sx, sy,
      d0: Math.max(0.3, Math.hypot(lx - sx, ly - sy)), target: null, tx: lx, ty: ly, speed: sp, dmg, level: t.level, dx: 0, dy: 0 });
    this.emit('shoot', { tower: t });
    return true;
  }
  // the cup lands and sits on the floor with a short fuse, then detonates (noodleDetonate)
  noodleHit(p) {
    const def = ITEMS.noodle;
    this.noodleCups.push({ id: this.nextId++, x: p.tx, y: p.ty, t: def.fuse, max: def.fuse, dmg: p.dmg, level: p.level });
    this.emit('noodleLand', { x: p.tx, y: p.ty });
  }
  stepNoodleCups(dt) {
    for (const c of this.noodleCups) { c.t -= dt; if (c.t <= 0) { c.done = true; this.noodleDetonate(c); } }
    this.noodleCups = this.noodleCups.filter(c => !c.done);
  }
  noodleDetonate(c) {
    const def = ITEMS.noodle, hx = c.x, hy = c.y;
    const dps = def.soak * (this.mods.soak ?? 1) * this.mods.globalDmg * (1 + 0.35 * (c.level - 1));
    for (const o of [...this.enemies]) {
      if (o.dead || Math.hypot(o.x - hx, o.y - hy) > def.splash) continue;
      this.damage(o, c.dmg);
      if (o.dead) continue;
      this.drench(o, dps, def.soakTime);
      const dx = o.x - hx, dy = o.y - hy, d = Math.hypot(dx, dy) || 1;
      this.shove(o, dx / d, dy / d, def.push * (this.mods.push ?? 1) * (o.boss ? 0.3 : 1));
    }
    this.emit('noodleSplash', { x: hx, y: hy, r: def.splash });
  }

  // ---------- Egg Tray: rolls eggs along the floor; an egg explodes when a burglar steps on it ----------
  eggFire(t, best, dmg, sx, sy) {
    const def = ITEMS.eggtray, n = def.eggs, base = Math.atan2(best.y - sy, best.x - sx);
    if (this.eggs.length > 40) return false;   // never flood the floor
    const ox = Math.round(t.x), oy = Math.round(t.y);
    const dists = [];   // every egg gets its own roll distance, spread from close to far and shuffled
    for (let i = 0; i < n; i++) dists.push(1.2 + (def.range + 1.8 - 1.2) * ((i + 0.3 + this.rng() * 0.4) / n));
    for (let i = dists.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [dists[i], dists[j]] = [dists[j], dists[i]]; }
    for (let i = 0; i < n; i++) {   // fired one after another, like a burst of shots
      const a = base + (i - (n - 1) / 2) * 0.22 + (this.rng() - 0.5) * 0.06, sp = 8 + this.rng() * 1.5;
      const fr = (sp - 0.15) / dists[i];   // friction that makes it stop after about dists[i] tiles (v = sp * e^(-fr t))
      this.eggs.push({ id: this.nextId++, x: sx, y: sy, dx: Math.cos(a), dy: Math.sin(a), v: sp, fr, age: 0, arm: 0.15, life: 14, dmg, r: def.boom, spin: 0, delay: i * 0.09, ox, oy });
    }
    t.angle = Math.atan2(best.x - sx, best.y - sy);
    this.emit('shoot', { tower: t });
    return true;
  }
  stepEggs(dt) {
    for (const g of this.eggs) {
      if (g.delay > 0) { g.delay -= dt; continue; }
      g.age += dt;
      if (g.v > 0.15) {                                                  // shot out fast, then rolls to a stop; stops at a wall / shelf (not the tray it came from)
        const mv = g.v * dt, nx = g.x + g.dx * mv, ny = g.y + g.dy * mv, cx = Math.round(nx), cy = Math.round(ny);
        const wall = cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || ((cx !== g.ox || cy !== g.oy) && this.blocked[idx(cx, cy)] !== 0);
        if (wall) g.v = 0; else { g.x = nx; g.y = ny; g.spin += mv; g.v *= Math.max(0, 1 - (g.fr || 1.1) * dt); }
      } else g.v = 0;
      let boom = false;
      if (g.age >= g.arm) for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - g.x, e.y - g.y) <= 0.45) { boom = true; break; }   // someone stepped on it
      if (boom) {
        g.done = true;
        for (const e of [...this.enemies]) if (!e.dead && Math.hypot(e.x - g.x, e.y - g.y) <= g.r) this.damage(e, g.dmg);
        this.emit('eggBoom', { x: g.x, y: g.y, r: g.r });
      } else if (g.age >= g.life) { g.done = true; this.emit('eggFizzle', { x: g.x, y: g.y }); }
    }
    this.eggs = this.eggs.filter(g => !g.done);
  }

  // ---------- ATM: receipts that start a swirl around every burglar nearby ----------
  receiptHit(p) {
    const e = p.target, def = ITEMS.atm;
    const hx = e && !e.dead ? e.x : p.tx, hy = e && !e.dead ? e.y : p.ty, r = def.swirlR;
    for (const o of this.enemies) {
      if (o.dead || Math.hypot(o.x - hx, o.y - hy) > r) continue;
      this.damage(o, o === e ? p.dmg : p.dmg * 0.3);
    }
    const T = def.swirlTime * (this.mods.swirlTime ?? 1);
    const s = { id: this.nextId++, x: hx, y: hy, follow: e && !e.dead ? e : null, r, t: T, max: T, dps: def.swirlDps * (this.mods.swirlDmg ?? 1) * this.mods.globalDmg * (1 + 0.35 * (p.level - 1)) };
    this.swirls.push(s);
    this.emit('swirl', { swirl: s });
  }

  // ---------- Water Dispenser: 3 slow lobbed drops, each one an AoE splash ----------
  waterFire(t, inRange, dmg, sx, sy) {
    const def = ITEMS.water, n = def.count + this.mods.waterExtra + (this.mods.projExtra || 0), sp = 4.4;
    const sorted = [...inRange].sort((a, b) => this.progress(a) - this.progress(b));
    for (let i = 0; i < n; i++) {
      const e = sorted[i % sorted.length], delay = i * 0.3, fl = Math.hypot(e.x - sx, e.y - sy) / sp + delay;
      let lx = e.x, ly = e.y;
      const mdx = e.tx - e.x, mdy = e.ty - e.y, md = Math.hypot(mdx, mdy);
      if (md > 0.01 && e.stun <= 0) { const mv = Math.min(md, e.speed * (e.slow > 0 ? 1 - e.slowF : 1) * fl); lx += mdx / md * mv; ly += mdy / md * mv; }
      if (i >= sorted.length) { lx += (this.rng() - 0.5) * 1.1; ly += (this.rng() - 0.5) * 1.1; }   // more drops than burglars: spread them around
      lx = Math.max(0, Math.min(COLS - 1, lx)); ly = Math.max(0, Math.min(ROWS - 1, ly));
      this.projectiles.push({ id: this.nextId++, kind: 'water', lob: true, arc: 1.5, x: sx, y: sy, h: 1.0, h0: 1.0, sx, sy, d0: Math.max(0.3, Math.hypot(lx - sx, ly - sy)),
        target: null, tx: lx, ty: ly, speed: sp, dmg, level: t.level, dx: 0, dy: 0, delay });
    }
    this.emit('shoot', { tower: t });
    return true;
  }
  // the Water Dispenser puts out enemy fire before it does anything else: burning patches first, then burning items
  fireTarget(t, range) {
    let best = null, bs = -1;
    for (const f of this.fires) {
      if (!f.foe || f.t <= 0) continue;
      const d = Math.hypot(f.x - t.x, f.y - t.y); if (d > range) continue;
      const sc = 100 + this.fireItems(f.x, f.y, f.half).length * 10 - d; if (sc > bs) { bs = sc; best = { x: f.x, y: f.y }; }
    }
    if (best) return best;
    for (const it of [...this.towers.filter(x => x.kind === 'tower'), ...this.shelves]) {
      if (!(it.burning > 0)) continue;
      const d = Math.hypot(it.x - t.x, it.y - t.y); if (d > range) continue;
      if (bs < 0 || d < bs) { bs = d; best = { x: it.x, y: it.y }; }
    }
    return best;
  }
  waterDouse(t, hot, dmg) {
    const def = ITEMS.water, n = def.count + this.mods.waterExtra + (this.mods.projExtra || 0), sp = 4.4, f = t.facing || 0;
    const sx = t.x + Math.sin(f) * 0.32, sy = t.y + Math.cos(f) * 0.32;
    t.angle = Math.atan2(hot.x - t.x, hot.y - t.y);
    for (let i = 0; i < n; i++) {
      const lx = hot.x + (i ? (this.rng() - 0.5) * 0.9 : 0), ly = hot.y + (i ? (this.rng() - 0.5) * 0.9 : 0), delay = i * 0.25;
      this.projectiles.push({ id: this.nextId++, kind: 'water', lob: true, arc: 1.5, x: sx, y: sy, h: 1.0, h0: 1.0, sx, sy, d0: Math.max(0.3, Math.hypot(lx - sx, ly - sy)),
        target: null, tx: lx, ty: ly, speed: sp, dmg, level: t.level, dx: 0, dy: 0, delay });
    }
    this.emit('shoot', { tower: t });
    return true;
  }
  waterSplash(p) {
    const def = ITEMS.water, r = def.splash * this.mods.waterR;
    for (const f of this.fires) if (f.foe && Math.hypot(f.x - p.tx, f.y - p.ty) <= r + f.half) f.t -= 0.45;   // every drop dampens the patch: it takes a couple of volleys to put it out
    for (const it of [...this.towers.filter(x => x.kind === 'tower'), ...this.shelves]) if (it.burning > 0 && Math.hypot(it.x - p.tx, it.y - p.ty) <= r + 0.6) { it.burning = Math.max(0, it.burning - 0.5); }
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - p.tx, e.y - p.ty) > r) continue;
      this.damage(e, p.dmg);
      if (!e.dead) this.chill(e, def.slow, def.slowTime);
    }
    this.emit('waterSplash', { x: p.tx, y: p.ty, r });
  }

  // ---------- Donut Tray: 2 boomerang donuts ----------
  donutFire(t, inRange, dmg, sx, sy) {
    const def = ITEMS.donut, n = def.count + this.mods.donutExtra + (this.mods.projExtra || 0);
    const sorted = [...inRange].sort((a, b) => this.progress(a) - this.progress(b));
    for (let i = 0; i < n; i++) {
      const e = sorted[Math.min(i, sorted.length - 1)];
      this.donuts.push({ id: this.nextId++, kind: 'donut', tower: t, x: sx, y: sy, sx, sy, h: 0.62, target: e, tx: e.x, ty: e.y, speed: def.speed, dmg, back: def.back,
        phase: 'out', delay: i * 0.3, age: 0, hit: new Set(), dx: 0, dy: 1, side: i % 2 ? -1 : 1, k: 0, len: 1, bx: 0, by: 0 });
    }
    this.emit('shoot', { tower: t });
    return true;
  }
  stepDonuts(dt) {
    for (const d of this.donuts) {
      const tw = d.tower;
      if (!this.towers.includes(tw) || tw.broken) { d.done = true; continue; }
      const f = tw.facing || 0, hx = tw.x + Math.sin(f) * 0.32, hy = tw.y + Math.cos(f) * 0.32;   // the tray's chute
      if (d.delay > 0) { d.delay -= dt; d.x = hx; d.y = hy; d.h = 0.62; continue; }   // waiting inside the tray
      d.age += dt; d.h = 0.62 + Math.sin(d.age * 6) * 0.04;
      if (d.age > 5) { d.done = true; continue; }
      const strike = (r, mul) => {
        for (const e of this.enemies) {
          if (e.dead || d.hit.has(e.id) || e.x < -0.5 || e.y < -0.5 || e.x > COLS - 0.5 || e.y > ROWS - 0.5) continue;
          if (Math.hypot(e.x - d.x, e.y - d.y) <= r) { d.hit.add(e.id); this.damage(e, d.dmg * mul); this.emit('donutHit', { x: d.x, y: d.y, h: d.h }); return true; }
        }
        return false;
      };
      if (d.phase === 'out') {
        const tg = d.target && !d.target.dead ? d.target : null;
        if (tg) { d.tx = tg.x; d.ty = tg.y; }
        const dx = d.tx - d.x, dy = d.ty - d.y, dist = Math.hypot(dx, dy), mv = d.speed * dt;
        if (dist > 0.001) { d.dx = dx / dist; d.dy = dy / dist; }
        let turn = false;
        if (dist <= mv + 0.05) { d.x = d.tx; d.y = d.ty; strike(0.6, 1); turn = true; }   // reached the target (or where it died)
        else { d.x += dx / dist * mv; d.y += dy / dist * mv; if (strike(0.4, 1)) turn = true; }   // anything in the way stops it too
        if (turn) { d.phase = 'back'; d.bx = d.x; d.by = d.y; d.k = 0; d.len = Math.max(0.5, Math.hypot(hx - d.x, hy - d.y)); d.hit = new Set(); }
      } else {   // boomerang: curve back to the tray, hitting whatever is on the way
        d.k = Math.min(1, d.k + d.speed * 1.05 * dt / d.len);
        const px = -(hy - d.by), py = hx - d.bx, pl = Math.hypot(px, py) || 1, bulge = Math.sin(d.k * Math.PI) * 0.7 * d.side;
        const nx = d.bx + (hx - d.bx) * d.k + px / pl * bulge, ny = d.by + (hy - d.by) * d.k + py / pl * bulge;
        if (Math.hypot(nx - d.x, ny - d.y) > 0.001) { d.dx = nx - d.x; d.dy = ny - d.y; }
        d.x = nx; d.y = ny;
        strike(0.4, d.back);
        if (d.k >= 1) { d.done = true; this.emit('donutCatch', { tower: tw }); }
      }
    }
    this.donuts = this.donuts.filter(d => !d.done);
  }

  // ---------- Cereal Shelf: lobs a box that lands as a temporary wall ----------
  boxCellOk(x, y, pending) {
    return x >= 0 && y >= 0 && x < COLS && y < ROWS && !this.reserved(x, y) && this.blocked[idx(x, y)] === 0 && !this.isTill(x, y)
      && !this.spawns.some(s => s.x === x && s.y === y) && !(pending && pending.has(x + ',' + y));
  }
  // a free cell on the burglar's way, a little ahead of where it is walking
  cerealCell(e, pending) {
    const fld = (this.flows && this.flows[e.route]) || this.dist, cand = [];
    let cx = e.tx, cy = e.ty;
    for (let k = 0; k < 4; k++) {
      let best = null, bd = fld[idx(cx, cy)];
      for (const [ox, oy] of NB) {
        const nx = cx + ox, ny = cy + oy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const j = idx(nx, ny), dd = fld[j];
        if (dd < 0 || this.blocked[j] === 1 || this.blocked[j] === 2) continue;
        if (dd < bd) { bd = dd; best = [nx, ny]; }
      }
      if (!best) break;
      cx = best[0]; cy = best[1]; cand.push([cx, cy]);
    }
    for (const [x, y] of cand) if (this.boxCellOk(x, y, pending)) return { x, y };
    if (this.boxCellOk(e.tx, e.ty, pending) && Math.hypot(e.x - e.tx, e.y - e.ty) > 0.5) return { x: e.tx, y: e.ty };
    return null;
  }
  cerealFire(t, inRange, dmg, sx, sy) {
    const pending = new Set(this.projectiles.filter(p => p.kind === 'cereal').map(p => Math.round(p.tx) + ',' + Math.round(p.ty)));
    const sorted = [...inRange].sort((a, b) => this.progress(a) - this.progress(b));
    for (const e of sorted) {
      const c = this.cerealCell(e, pending); if (!c) continue;
      this.projectiles.push({ id: this.nextId++, kind: 'cereal', lob: true, arc: 1.6, x: sx, y: sy, h: 1.2, h0: 1.2, sx, sy, d0: Math.max(0.3, Math.hypot(c.x - sx, c.y - sy)),
        target: null, tx: c.x, ty: c.y, speed: 3.6, dmg, level: t.level, dx: 0, dy: 0, variant: Math.floor(this.rng() * 4) });
      this.emit('shoot', { tower: t });
      return true;
    }
    return false;   // nowhere useful to drop a box right now
  }
  cerealLand(p) {
    const def = ITEMS.cereal, cx = Math.round(p.tx), cy = Math.round(p.ty);
    for (const e of [...this.enemies]) {   // the falling box bonks anyone under it (full damage + stun) and shakes those near it (half)
      if (e.dead) continue;
      const d = Math.hypot(e.x - p.tx, e.y - p.ty);
      if (d <= 0.75) { this.damage(e, p.dmg); if (!e.dead) e.stun = Math.max(e.stun, 0.45); }
      else if (d <= 1.3) this.damage(e, p.dmg * 0.5);
    }
    if (!this.boxCellOk(cx, cy)) { this.emit('cerealPoof', { x: p.tx, y: p.ty }); return; }
    const life = def.boxLife + this.mods.boxLife, hp = def.boxHp * this.mods.boxHp;
    const s = { id: this.nextId++, kind: 'shelf', type: 'cerealbox', x: cx, y: cy, v: p.variant || 0, units: 0, hp, maxhp: hp, hit: 0, placed: false, cost: 0, ttl: life, ttlMax: life, age: 0 };
    this.shelves.push(s); this.blocked[idx(cx, cy)] = 3;
    for (const e of this.enemies) {   // burglars that were walking INTO this cell turn back to the cell they are in
      if (e.dead || e.tx !== cx || e.ty !== cy || Math.hypot(e.x - cx, e.y - cy) <= 0.45) continue;
      e.tx = Math.max(0, Math.min(COLS - 1, Math.round(e.x))); e.ty = Math.max(0, Math.min(ROWS - 1, Math.round(e.y)));
    }
    this.refreshPaths();
    this.emit('cerealLand', { shelf: s });
  }
  stepBoxes(dt) {
    for (const s of [...this.shelves]) {
      if (s.ttl === undefined) continue;
      s.ttl -= dt; s.age = (s.age || 0) + dt;
      if (s.ttl <= 0) this.expireBox(s);
    }
  }
  expireBox(s) {
    this.shelves = this.shelves.filter(x => x !== s);
    this.blocked[idx(s.x, s.y)] = 0;
    this.refreshPaths();
    this.emit('boxGone', { shelf: s });
  }

  // ---------- Tissue Dispenser: only shoots along its own row / column, the roll pierces everyone ----------
  tissueFire(t, inRange, dmg) {
    const LANE = 0.55, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], score = [0, 0, 0, 0];
    for (const e of inRange) {
      const dx = e.x - t.x, dy = e.y - t.y;
      for (let i = 0; i < 4; i++) {
        const [ox, oy] = dirs[i], along = dx * ox + dy * oy, side = Math.abs(dx * oy - dy * ox);
        if (along > 0.3 && side <= LANE) score[i] += 1 + 0.001 / (1 + this.progress(e));
      }
    }
    let bi = -1, bs = 0; for (let i = 0; i < 4; i++) if (score[i] > bs) { bs = score[i]; bi = i; }
    if (bi < 0) { if (t.facing !== undefined) t.angle = t.facing; return false; }   // nobody on its lane: stay quiet
    const [ox, oy] = dirs[bi], def = ITEMS.tissue, range = this.stat(t, 'range');
    t.angle = Math.atan2(ox, oy);
    this.rolls.push({ id: this.nextId++, kind: 'tissue', x: t.x + ox * 0.35, y: t.y + oy * 0.35, dx: ox, dy: oy, sx: t.x + ox * 0.35, sy: t.y + oy * 0.35, dist: 0, max: range, speed: def.speed, dmg, hit: new Set(), n: 0 });
    this.emit('shoot', { tower: t });
    return true;
  }
  // ---------- Bread Station: 5 loaves orbit the machine for as long as a burglar stands in its square ----------
  stepBread(t, dt) {
    const def = ITEMS.bread, L = t.level - 1, m = this.mods;
    const A = def.area * (1 + 0.05 * L) * m.range * (this.goldBuff ? this.goldBuff.boostRange : 1);   // half-side of the square (2 = 4x4)
    const foes = [];
    for (const e of this.enemies) if (!e.dead && !(e.fall > 0) && Math.abs(e.x - t.x) <= A && Math.abs(e.y - t.y) <= A && !this.inSmoke(e.x, e.y)) foes.push(e);
    const on = foes.length > 0;
    if (on && !(t.bK > 0)) this.emit('breadOn', { tower: t });
    t.bK = Math.max(0, Math.min(1, (t.bK || 0) + dt * (on ? 3 : -2.4)));
    t.bA = (t.bA || 0) + dt * (2.4 + 1.4 * t.bK) * (m.rate[t.type] || 1) * m.rateAll;
    t.bT = (t.bT || 0) + dt;
    t.bRange = A;
    t.bR = (0.85 + Math.max(0, A - 1.15) * (0.5 + 0.5 * Math.sin(t.bT * 1.3))) * (0.35 + 0.65 * t.bK);   // the loaves breathe in and out so the whole square gets swept
    t.angle = t.bA;
    if (t.bK <= 0.6 || !on) return;
    const cd = t.bh || (t.bh = {}), dmg = this.stat(t, 'dmg'), gap = 1 / this.stat(t, 'rate');
    for (const k of Object.keys(cd)) { cd[k] -= dt; if (cd[k] <= 0) delete cd[k]; }
    const n = def.loaves;
    for (let i = 0; i < n; i++) {
      const a = t.bA + i * Math.PI * 2 / n, bx = t.x + Math.cos(a) * t.bR, by = t.y + Math.sin(a) * t.bR;
      for (const e of foes) {
        if (e.dead || cd[e.id] > 0 || Math.hypot(e.x - bx, e.y - by) > 0.55) continue;
        cd[e.id] = gap;
        this.damage(e, dmg);
        this.emit('breadHit', { tower: t, x: e.x, y: e.y }); this.fanBlow(t);
        if (!this.goldBuff) this.wearTower(t, 0.2);
        if (t.broken) return;
      }
    }
  }

  // ---------- Eyeglasses Stand: sees a burglar in a 10x10 square, charges 2s, fires a piercing laser, rests 4s ----------
  stepGlasses(t, dt) {
    const def = ITEMS.glasses, m = this.mods, R = this.stat(t, 'range'), sp = (m.rate[t.type] || 1) * m.rateAll;
    const foes = [];
    for (const e of this.enemies) if (!e.dead && e.x > -0.5 && e.y > -0.5 && e.x < COLS - 0.5 && e.y < ROWS - 0.5 && !(e.fall > 0) && Math.abs(e.x - t.x) <= R && Math.abs(e.y - t.y) <= R && !this.inSmoke(e.x, e.y)) foes.push(e);
    t.gS = t.gS || 'ready';
    const best = () => {   // the line that pierces the most burglars (ties: the one closest to the register)
      let b = null, bs = -1e9;
      for (const e of foes) {
        const d = Math.hypot(e.x - t.x, e.y - t.y); if (d < 0.5) continue;
        const ux = (e.x - t.x) / d, uy = (e.y - t.y) / d;
        let n = 0; for (const o of foes) { const ox = o.x - t.x, oy = o.y - t.y, al = ox * ux + oy * uy; if (al > 0 && Math.abs(ox * uy - oy * ux) <= 0.5) n++; }
        const s = n * 100 - this.progress(e);
        if (s > bs) { bs = s; b = e; }
      }
      return b;
    };
    if (t.gS === 'ready') {
      t.gK = 0;
      if (foes.length) { t.gS = 'charge'; t.gT = 0; this.emit('glassCharge', { tower: t }); }
      else { if (t.facing !== undefined) t.angle = t.facing; return; }
    }
    if (t.gS === 'charge' || t.gS === 'hold') {
      const tg = best(); if (tg) t.angle = Math.atan2(tg.x - t.x, tg.y - t.y);
      if (t.gS === 'charge') { t.gT += dt * sp; t.gK = Math.min(1, t.gT / def.charge); if (t.gT >= def.charge) t.gS = 'hold'; }
      if (t.gS === 'hold') {
        if (!tg) return;   // charged and waiting: the moment somebody walks in, it fires
        this.fireLaser(t, tg, R);
        t.gS = 'rest'; t.gT = 0; t.gK = 0;
      }
      return;
    }
    if (t.gS === 'rest') {
      t.gT += dt * sp; t.gK = 0;
      if (t.gT >= def.rest) { t.gS = 'ready'; t.gT = 0; this.emit('glassReady', { tower: t }); }
    }
  }
  fireLaser(t, tg, R) {
    const d = Math.hypot(tg.x - t.x, tg.y - t.y), ux = (tg.x - t.x) / d, uy = (tg.y - t.y) / d;
    const len = R * 1.45, dmg = this.stat(t, 'dmg'), hits = [];
    for (const e of this.enemies) {
      if (e.dead || (e.fall > 0)) continue;
      const ox = e.x - t.x, oy = e.y - t.y, al = ox * ux + oy * uy;
      if (al < 0.2 || al > len || Math.abs(ox * uy - oy * ux) > 0.5) continue;
      hits.push(e);
    }
    t.angle = Math.atan2(ux, uy);
    this.emit('glassBeam', { tower: t, x: t.x, y: t.y, ux, uy, len, hits: hits.map(e => ({ x: e.x, y: e.y })) }); this.fanBlow(t);
    for (const e of hits) this.damage(e, dmg, true);   // pierce: armor doesn't matter
    if (!this.goldBuff) this.wearTower(t, 1);
  }

  // ---------- Chocolate Shelf: only fires along its own row / column; a chocolate spike erupts on every tile of the lane, one after another ----------
  chocoLen(t) { return Math.max(1, Math.floor(this.stat(t, 'range') + 0.25)); }
  chocoFire(t, inRange, dmg) {
    const def = ITEMS.choco, L = this.chocoLen(t), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], score = [0, 0, 0, 0];
    for (const e of inRange) {
      const dx = e.x - t.x, dy = e.y - t.y;
      for (let i = 0; i < 4; i++) {
        const [ox, oy] = dirs[i], along = dx * ox + dy * oy, side = Math.abs(dx * oy - dy * ox);
        if (along > 0.3 && along <= L + 0.5 && side <= 0.55) score[i] += 1 + 0.001 / (1 + this.progress(e));   // the lane with the most burglars wins
      }
    }
    let bi = -1, bs = 0; for (let i = 0; i < 4; i++) if (score[i] > bs) { bs = score[i]; bi = i; }
    if (bi < 0 || this.spikes.length > 60) { if (t.facing !== undefined) t.angle = t.facing; return false; }   // nobody on its lane: stay quiet
    const [ox, oy] = dirs[bi]; let n = 0;
    t.angle = Math.atan2(ox, oy);
    for (let k = 1; k <= L; k++) {
      const x = t.x + ox * k, y = t.y + oy * k;
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) break;
      const b = this.blocked[idx(x, y)];
      if (b === 1) break;      // a wall ends the lane
      if (b !== 0) continue;   // shelves / machines: nobody walks there, so the chocolate skips them
      this.spikes.push({ id: this.nextId++, kind: 'spike', x, y, k, dx: ox, dy: oy, delay: (k - 1) * def.stagger, age: 0, life: def.spikeLife, max: def.spikeLife, up: false, dmg, level: t.level, hit: new Set() });
      n++;
    }
    if (!n) return false;
    this.emit('shoot', { tower: t });
    return true;
  }
  stepSpikes(dt) {
    const def = ITEMS.choco;
    for (const s of this.spikes) {
      if (s.delay > 0) { s.delay -= dt; if (s.delay > 0) continue; }
      if (!s.up) { s.up = true; this.emit('spikeUp', { spike: s }); }
      s.age += dt;
      if (s.age <= s.max * 0.75) for (const e of this.enemies) {   // anyone on the tile while the spike is up: damage + a 0.5 s slow (once per spike)
        if (e.dead || s.hit.has(e.id) || e.x < -0.5 || e.y < -0.5 || e.x > COLS - 0.5 || e.y > ROWS - 0.5) continue;
        if (Math.abs(e.x - s.x) > 0.6 || Math.abs(e.y - s.y) > 0.6) continue;
        s.hit.add(e.id); this.damage(e, s.dmg);
        if (!e.dead) this.chill(e, Math.min(0.85, def.slow + this.mods.slow), def.slowTime);
        this.emit('spikeHit', { x: e.x, y: e.y });
      }
      if (s.age >= s.max) s.done = true;
    }
    this.spikes = this.spikes.filter(s => !s.done);
  }
  // ---------- Electric Fan Bundle: support. When a machine inside its 5x5 area fires, the fans blow on it and it runs faster for a moment ----------
  fanBlow(t) {
    if (t.type === 'fan') return;
    const def = ITEMS.fan;
    for (const f of this.towers) {
      if (f.type !== 'fan' || f.broken || f === t) continue;
      if (Math.abs(f.x - t.x) > def.area || Math.abs(f.y - t.y) > def.area) continue;   // 5x5: two tiles each side of the fan
      const mul = 1 + (def.boostRate - 1) * (1 + 0.25 * (f.level - 1)) * (this.mods.rate.fan || 1);
      t.fanMul = t.fanT > 0 ? Math.max(t.fanMul || 1, mul) : mul;   // several fans do not stack: the strongest one wins
      t.fanT = def.boostTime;
      f.blowAng = Math.atan2(t.x - f.x, t.y - f.y); f.blowT = 0.8;
      if (!(f.blowCd > 0)) {
        f.blowCd = 0.35;
        if (!this.goldBuff) this.wearTower(f, 0.25);
        this.emit('fanBlow', { fan: f, tower: t });
      }
    }
  }

  stepRolls(dt) {
    const def = ITEMS.tissue;
    for (const r of this.rolls) {
      const mv = r.speed * dt; r.x += r.dx * mv; r.y += r.dy * mv; r.dist += mv;
      for (const e of this.enemies) {
        if (e.dead || r.hit.has(e.id)) continue;
        const rx = e.x - r.x, ry = e.y - r.y, along = rx * r.dx + ry * r.dy, side = Math.abs(rx * r.dy - ry * r.dx);
        if (side > 0.5 || Math.abs(along) > 0.5) continue;
        r.hit.add(e.id); this.damage(e, r.dmg * Math.pow(0.97, r.n)); r.n++;
        if (!e.dead) this.chill(e, def.chill, def.chillTime);
        this.emit('tissueHit', { x: e.x, y: e.y });
      }
      if (r.dist >= r.max || r.x < -0.8 || r.y < -0.8 || r.x > COLS - 0.2 || r.y > ROWS - 0.2) {
        r.done = true;   // end of the lane / end of the room: the paper scatters and leaves a trail
        this.emit('tissueEnd', { sx: r.sx, sy: r.sy, x: Math.max(0, Math.min(COLS - 1, r.x)), y: Math.max(0, Math.min(ROWS - 1, r.y)), dx: r.dx, dy: r.dy });
      }
    }
    this.rolls = this.rolls.filter(r => !r.done);
  }

  hitProjectile(p) {
    if (p.kind === 'smoke') { this.addSmoke(); return; }
    if (p.kind === 'gum') {
      this.emit('gumHit', { x: p.x, y: p.y, dx: p.dx, dy: p.dy, color: p.color });   // the gumball bounces off and scatters on the floor
      if (p.target && !p.target.dead) this.damage(p.target, p.dmg);
      return;
    }
    if (p.kind === 'cig') { this.cigBoom(p); return; }
    if (p.kind === 'banana') { this.bananaBoom(p); return; }
    if (p.kind === 'miniburger') { this.miniPop(p); return; }
    if (p.kind === 'cola') { this.colaHit(p); return; }
    if (p.kind === 'atm') { this.receiptHit(p); return; }
    if (p.kind === 'water') { this.waterSplash(p); return; }
    if (p.kind === 'cereal') { this.cerealLand(p); return; }
    if (p.kind === 'noodle') { this.noodleHit(p); return; }
    if (p.kind === 'sauce') { this.sauceSplash(p.tx, p.ty, p); return; }
    if (p.kind === 'bomb') { this.plantBomb(p.tx, p.ty, p.rain ? RAIN_BOMB_MUL : 1); return; }
    if (p.kind === 'molo') { this.molotovFire(p.tx, p.ty, 2); return; }
    if (p.kind === 'ice') { this.iceBurst(p.tx, p.ty, p); return; }
    if (p.kind === 'hotdog') { this.hotdogHit(p); return; }
    const e = p.target;
    if (p.kind === 'milk') { if (e && !e.dead) { this.damage(e, p.dmg); if (!e.dead) this.chill(e, 0.25, 1.6); } return; }
    if (p.kind === 'icecream') { this.creamSplat(e && !e.dead ? e.x : p.tx, e && !e.dead ? e.y : p.ty, p); return; }
    if (p.kind === 'soda') { this.splash(e && !e.dead ? e.x : p.tx, e && !e.dead ? e.y : p.ty, p); return; }
    if (p.kind === 'cans') {
      this.emit('canHit', { x: p.x, y: p.y, dx: p.dx, dy: p.dy, color: p.color });   // the can bounces off and scatters on the floor
      if (e && !e.dead) this.damage(e, p.dmg);
      return;
    }
    if (!e || e.dead) return;
    this.damage(e, p.dmg);
  }

  // ---------- Hot Sauce Lobber ----------
  ignite(e, dps, time) {
    e.burnDps = e.burn > 0 ? Math.max(e.burnDps, dps) : dps;
    e.burn = Math.max(e.burn, time);
  }
  sauceSplash(x, y, p) {
    const def = ITEMS.sauce, r = def.splash;
    for (const e of this.enemies) {
      if (e.dead || Math.hypot(e.x - x, e.y - y) > r) continue;
      this.damage(e, p.dmg);
      if (e.dead) continue;
      this.ignite(e, p.burnDps, def.burnTime);
    }
    this.fires.push({ id: this.nextId++, x, y, r: r * 0.85, t: def.fireTime, max: def.fireTime, dps: p.burnDps * 0.8 });
    this.emit('sauceSplash', { x, y, r });
  }

  // ---------- Night tricks: bombs and dashes ----------
  plantBomb(x, y, mul = 1) {
    this.bombs.push({ id: this.nextId++, x, y, t: BOMB_FUSE, max: BOMB_FUSE, r: BOMB_RADIUS, mul });
    this.emit('bombLand', { x, y });
  }
  explode(b) {
    for (const t of [...this.towers]) if (t.kind === 'tower' && Math.hypot(t.x - b.x, t.y - b.y) <= b.r + 0.3) this.hurtTower(t, BOMB_DMG * (b.mul ?? 1));
    for (const s of [...this.shelves]) {
      if (this.shelfNear(s, b.x, b.y) > b.r + 0.3) continue;
      s.hp -= BOMB_DMG * (b.mul ?? 1); s.hit = 0.3;
      if (s.hp <= 0) this.breakShelf(s);
    }
    for (const tr of [...this.traps]) if (Math.hypot(tr.x - b.x, tr.y - b.y) <= b.r) { this.traps = this.traps.filter(x => x !== tr); this.emit('trapGone', { trap: tr }); }
    this.emit('explode', { x: b.x, y: b.y, r: b.r });
  }
  throwBomb(e, tx, ty, delay = 0, rain = false) {
    const d0 = Math.max(0.5, Math.hypot(tx - e.x, ty - e.y));
    this.projectiles.push({ id: this.nextId++, kind: 'bomb', lob: true, arc: 1.4, x: e.x, y: e.y, h: 0.9, h0: 0.9, sx: e.x, sy: e.y, d0, target: null, tx, ty, speed: 4.2, dmg: 0, level: 1, dx: 0, dy: 0, delay, rain });
    this.emit('throw', { enemy: e });
  }
  // Bomb Expert barrage: 3 bombs thrown one after another at RANDOM machines / shelves anywhere in the shop
  barrage(e, n = 3) {
    const items = [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves];
    if (!items.length) return;
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    for (let i = 0; i < n; i++) {
      const it = items[i % items.length];
      this.throwBomb(e, it.x + (this.rng() - 0.5) * 0.5, it.y + (this.rng() - 0.5) * 0.5, i * 0.3, true);
    }
    this.emit('barrage', { enemy: e, n });
  }
  bombTarget(e) {
    const near = o => Math.hypot(o.x - e.x, o.y - e.y), ok = o => near(o) > 1.1 && near(o) < 4.3;
    const ts = this.towers.filter(t => t.kind === 'tower' && ok(t)), sh = this.shelves.filter(ok);
    const pool = (ts.length && (!sh.length || this.rng() < 0.6) ? ts : sh).sort((a, b) => near(a) - near(b)).slice(0, 3);
    return pool.length ? pool[Math.floor(this.rng() * pool.length)] : null;
  }
  // ---------- Molotov: fire patches that burn shelves and machines (not burglars) ----------
  throwMolotov(e, tx, ty) {
    const d0 = Math.max(0.5, Math.hypot(tx - e.x, ty - e.y));
    this.projectiles.push({ id: this.nextId++, kind: 'molo', lob: true, arc: 1.4, x: e.x, y: e.y, h: 0.9, h0: 0.9, sx: e.x, sy: e.y, d0, target: null, tx, ty, speed: 4.2, dmg: 0, level: 1, dx: 0, dy: 0 });
    this.emit('throw', { enemy: e, kind: 'molo' });
  }
  // shelves / machines whose cells sit inside a square patch centred on (cx, cy)
  fireItems(cx, cy, half) {
    const out = [];
    for (const t of this.towers) if (t.kind === 'tower' && !t.broken && Math.abs(t.x - cx) < half && Math.abs(t.y - cy) < half) out.push(t);
    for (const s of this.shelves) if (this.cellsOf(s).some(([x, y]) => Math.abs(x - cx) < half && Math.abs(y - cy) < half)) out.push(s);
    return out;
  }
  // size = patch width in cells (2 = 2x2, 3 = 3x3). If it lands on an item it feeds on it: one size bigger, hotter and longer.
  molotovFire(x, y, size, fixed = false, quiet = false) {   // fixed: stay exactly this size (the burst when a Molotov robber dies). quiet: no explosion effect (flames creeping over to a neighbour)
    const snap = sz => sz % 2 === 1 ? [Math.round(x), Math.round(y)] : [Math.floor(x) + 0.5, Math.floor(y) + 0.5];
    let [cx, cy] = snap(size), items = this.fireItems(cx, cy, size / 2);
    const fueled = items.length > 0;
    if (fueled && size < 3 && !fixed) { size += 1; [cx, cy] = snap(size); items = this.fireItems(cx, cy, size / 2); }
    if (this.fires.filter(f => f.foe).length < FIRE_MAX) {
      this.fires.push({ id: this.nextId++, x: cx, y: cy, r: size / 2, half: size / 2, size, foe: true, fueled, t: MOLO_TIME * (fueled ? 1.2 : 1), max: MOLO_TIME * (fueled ? 1.2 : 1), dps: 0, tick: 0 });
    }
    for (const it of items) this.igniteItem(it, fueled ? 1.3 : 1);
    if (!quiet) this.emit('molotovSplash', { x: cx, y: cy, r: size / 2, size, fueled });
  }
  igniteItem(it, mul) { it.burning = 1.5; it.burnMul = Math.max(it.burnMul || 1, mul); }
  burnItem(it) {
    const dmg = FIRE_ITEM_DPS * 0.5 * (it.burnMul || 1);
    if (it.kind === 'tower') {
      if (it.broken) return;
      it.hp -= dmg; it.hit = 0.25;
      if (it.hp <= 0) { it.hp = 0; this.breakTower(it, 'destroyed'); }
    } else { it.hp -= dmg; it.hit = 0.2; if (it.hp <= 0) this.breakShelf(it); }
  }
  stepFoeFires(dt) {
    for (const f of this.fires) {   // a patch keeps lighting whatever stands in it
      if (!f.foe) continue;
      f.tick += dt;
      if (f.tick >= 0.5) { f.tick -= 0.5; for (const it of this.fireItems(f.x, f.y, f.half)) this.igniteItem(it, f.mul || (f.fueled ? 1.3 : 1)); }
    }
    for (const it of [...this.towers.filter(t => t.kind === 'tower'), ...this.shelves]) {   // burning items take damage and the flames creep to a neighbour
      if (!(it.burning > 0)) continue;
      it.burning -= dt; it.bt = (it.bt || 0) + dt;
      if (it.burning <= 0) { it.burnMul = 1; continue; }
      if (it.bt < 0.5) continue;
      it.bt -= 0.5; this.burnItem(it);
      if (this.rng() < 0.07 * (it.burnMul || 1)) {
        const [ox, oy] = NB[Math.floor(this.rng() * 4)], nx = it.x + ox, ny = it.y + oy;
        if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !this.reserved(nx, ny)) this.molotovFire(nx, ny, 2, true, true);   // creeping fire: always 2x2, never grows, no explosion
      }
    }
  }

  // ---------- Bat: swats away shots that are about to hit it, smashes the closest item ----------
  tryDeflect(p) {
    const e = p.target;
    if (!e || e.dead || e.type !== 'bat' || p.lob || p.kind === 'bomb' || p.kind === 'molo') return false;
    if (e.stun > 0 || e.wind > 0 || e.dash || this.rng() > DEFLECT_CHANCE) return false;
    e.swing = 0.3; e.angle = Math.atan2(-(p.dx || 0), -(p.dy || 0)) + Math.PI;
    this.emit('deflect', { enemy: e, x: e.x, y: e.y, dx: -(p.dx || 0), dy: -(p.dy || 0), kind: p.kind });
    return true;
  }
  smashTarget(e) {
    let best = null, bd = 1.7;
    for (const t of this.towers) if (t.kind === 'tower' && !t.broken) { const d = Math.hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; best = t; } }
    for (const s of this.shelves) { const d = this.shelfNear(s, e.x, e.y); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  smash(e, tgt) {
    e.swing = 0.3;
    const alive = tgt.kind === 'tower' ? this.towers.includes(tgt) && !tgt.broken : this.shelves.includes(tgt);
    if (!alive) return;
    const dmg = SMASH_DMG * (e.dashMul || 1);
    if (tgt.kind === 'tower') this.hurtTower(tgt, dmg); else { tgt.hp -= dmg; tgt.hit = 0.25; if (tgt.hp <= 0) this.breakShelf(tgt); }
    this.emit('smash', { enemy: e, x: tgt.x, y: tgt.y, kind: tgt.kind === 'tower' ? 2 : 3 });
    e.stun = Math.max(e.stun, 0.25);
  }

  // ---------- Motor bandit: rides in from outside, smashes through the door, crashes into the first item, riders jump off ----------
  onDoorWall(x, y) { const s = this.doorSide; return (s === 'left' && x === 0) || (s === 'right' && x === COLS - 1) || (s === 'top' && y === 0) || (s === 'bottom' && y === ROWS - 1); }
  motoStep(e, dt) {
    if (e.moto === 'crash') { e.crashT -= dt; if (e.crashT <= 0) { this.motoRiders(e); e.dead = true; } return; }
    let move = 11 * dt;
    while (move > 0 && e.moto === 'ride') {
      const st = Math.min(0.25, move); move -= st;
      const nx = e.x + e.mdx * st, ny = e.y + e.mdy * st, cx = Math.round(nx), cy = Math.round(ny);
      if (!e.crossed && (nx - e.door.x) * e.mdx + (ny - e.door.y) * e.mdy >= 0) { e.crossed = true; this.emit('doorCrash', { x: e.door.x, y: e.door.y, side: e.door.side }); }
      const inside = cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS;
      const wall = inside && this.reserved(cx, cy) && !this.onDoorWall(cx, cy);
      const item = inside && !this.reserved(cx, cy) && this.blocked[idx(cx, cy)] !== 0;
      const out = !inside && e.crossed;
      if (wall || item || out) {
        const px = Math.min(COLS - 1, Math.max(0, Math.round(e.x))), py = Math.min(ROWS - 1, Math.max(0, Math.round(e.y)));
        e.x = e.tx = px; e.y = e.ty = py;
        let kind = 0, crit = false, wrecked = 0;
        const ix = item || wall ? cx : px, iy = item || wall ? cy : py;
        if (this.rng() < MOTO_CRIT) crit = true;
        if (item) { const t0 = this.towerAt(cx, cy); kind = t0 && t0.kind === 'tower' ? 2 : 3; if (this.motoHitItem(cx, cy, crit)) wrecked++; }
        // the bandit only wrecks what it actually hit: a crit just finishes a tough item in one hit (no more area wrecking)
        if (crit) kind = Math.max(kind, 2);
        e.moto = 'crash'; e.crashT = 0.9;
        this.emit('motoCrash', { x: ix, y: iy, ex: px, ey: py, kind, crit, wrecked });
        return;
      }
      e.x = nx; e.y = ny;
    }
  }
  // one motor-bandit hit on whatever stands in cell (cx,cy). It takes motoHitsNeeded() hits to wreck an item (3 early on, fewer later, tough items +1); a crit counts as 2.
  // The damage comes off the item's HP, so a statue repairing it also "heals" the cracks.
  motoHitItem(cx, cy, crit) {
    const t0 = this.towerAt(cx, cy), tw = t0 && t0.kind === 'tower' ? t0 : null, sh = tw ? null : this.shelfAt(cx, cy), it = tw || sh;
    if (!it) return false;
    const need = motoHitsNeeded(it.type || 'shelf', this.wave + 1), dmg = it.maxhp / need * (crit ? 2 : 1);
    if (it.hp - dmg > it.maxhp * 0.01) {   // cracked, still standing
      it.hp -= dmg; it.hit = 0.3;
      if (tw) this.emit('towerHit', { tower: tw });
      return false;
    }
    if (tw) { tw.hp = 0; tw.broken = null; this.breakTower(tw, 'destroyed'); }
    else { sh.hp = 0; this.breakShelf(sh); }
    return true;
  }
  // crit crash: wreck up to MOTO_CRIT_MAX items around the impact point
  motoWreckAround(fx, fy) {
    const cells = [];
    const R = Math.ceil(MOTO_CRIT_R);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const x = Math.round(fx) + dx, y = Math.round(fy) + dy;
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS || this.reserved(x, y)) continue;
      const d = Math.hypot(x - fx, y - fy); if (d > MOTO_CRIT_R) continue;
      const b = this.blocked[idx(x, y)]; if (b !== 2 && b !== 3) continue;
      cells.push([d, x, y]);
    }
    cells.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [, x, y] of cells) { if (n >= MOTO_CRIT_MAX) break; if (this.motoHitItem(x, y, true)) n++; }
    return n;
  }
  motoRiders(e) {
    if (e.ridersOut) return; e.ridersOut = true;
    const cx = Math.min(COLS - 1, Math.max(0, Math.round(e.x))), cy = Math.min(ROWS - 1, Math.max(0, Math.round(e.y)));
    const ok = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !this.reserved(x, y) && this.blocked[idx(x, y)] === 0 && !this.isTill(x, y);
    const cand = [];
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (ok(cx + dx, cy + dy)) cand.push([cx + dx, cy + dy]);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    for (let i = 0; i < 2; i++) {
      const c = cand.length ? cand[i % cand.length] : [e.door.x, e.door.y];
      const rider = this.spawnEnemy(this.rng() < 0.6 ? 'sneak' : 'runner', e.door, { x: cx, y: cy, tx: c[0], ty: c[1], hop: true });
      if (e.raid) rider.raid = true;   // riders of the moto raid belong to the raid
    }
    this.emit('riders', { x: cx, y: cy });
  }
  dashDir(e) {
    const hits = [];
    for (const [dx, dy] of NB) {
      for (let k = 1; k <= 4; k++) {
        const x = e.tx + dx * k, y = e.ty + dy * k;
        if (x < 0 || y < 0 || y >= ROWS || x >= COLS || this.reserved(x, y)) break;
        const b = this.blocked[idx(x, y)];
        if (b === 1) break;
        if (b === 2 || b === 3) { hits.push([dx, dy]); break; }
      }
    }
    const pool = hits.length && this.rng() < 0.55 ? hits : NB;
    return pool[Math.floor(this.rng() * pool.length)];
  }
  // called when a burglar arrives on a cell and its trick timer is up
  startTrick(e) {
    const n = this.wave + 1, def = ENEMIES[e.type];
    if (e.bk === 'doorrobber') {   // floor slam: marks a 3x3 and brings the door down on it
      e.abCd = def.cd * (0.8 + this.rng() * 0.5) * Math.pow(0.92, this.tierOf(n)) * (e.shield > 0 ? 1 : 0.7);
      if (e.shield > 0 && !e.doorOut && this.rng() < 0.45) {   // throw the door like a boomerang along the lane with the most items
        const dir = this.doorLane(e);
        if (dir) { e.pending = { kind: 'doorThrow', dx: dir[0], dy: dir[1] }; e.angle = Math.atan2(dir[0], dir[1]); e.wind = 0.8; this.emit('windup', { enemy: e, kind: 'doorThrow' }); return true; }
      }
      const c = this.slamTarget(e); if (!c) { e.abCd = 1.2; return false; }
      e.pending = { kind: 'slam', cx: c.x, cy: c.y }; e.angle = Math.atan2(c.x - e.x, c.y - e.y); e.wind = 0.95;
      this.emit('slamWarn', { x: c.x, y: c.y, t: e.wind, enemy: e });
      this.emit('windup', { enemy: e, kind: 'slam' }); return true;
    }
    // bombers are rare early on and get more common every night (none before night 4)
    const bombMul = n < 4 ? 0 : Math.min(2.2, 0.2 + (n - 4) * 0.22);
    const wb = (def.abil.bomb || 0) * bombMul, wd = def.abil.dash || 0, wm = def.abil.molo || 0, ws = def.abil.smash || 0, tot = wb + wd + wm + ws;
    e.abCd = def.cd * Math.max(0.5, 1.15 - 0.015 * n) * (1 + Math.max(0, 5 - n) * 0.2) * (0.7 + this.rng() * 0.7) * Math.pow(0.92, this.tierOf(n));   // tricks come 8% sooner per tier
    if (e.type === 'bombexpert' && this.rng() < 0.5) {   // the big move: 3 bombs at random items (common now, but still only 3 bombs)
      e.abCd *= 1.6; e.pending = { kind: 'barrage', n: 3 }; e.wind = 1.2;
      this.emit('windup', { enemy: e, kind: 'barrage' }); return true;
    }
    if (tot <= 0 || this.rng() > 0.75) return false;
    let r = this.rng() * tot;
    if (r < wb) {
      const tgt = this.bombTarget(e);
      if (!tgt) { e.abCd = 1.5; return false; }
      e.pending = { kind: 'bomb', tx: tgt.x + (this.rng() - 0.5) * 0.7, ty: tgt.y + (this.rng() - 0.5) * 0.7 };
      e.angle = Math.atan2(tgt.x - e.x, tgt.y - e.y); e.wind = 0.55;
    } else if ((r -= wb) < wm) {                       // molotov
      const tgt = this.bombTarget(e);
      if (!tgt) { e.abCd = 1.5; return false; }
      e.pending = { kind: 'molo', tx: tgt.x + (this.rng() - 0.5) * 0.7, ty: tgt.y + (this.rng() - 0.5) * 0.7 };
      e.angle = Math.atan2(tgt.x - e.x, tgt.y - e.y); e.wind = 0.6;
    } else if ((r -= wm) < ws) {                       // bat swing at the closest item
      const tgt = this.smashTarget(e);
      if (!tgt) { e.abCd = 0.8; return false; }
      e.pending = { kind: 'smash', tgt };
      e.angle = Math.atan2(tgt.x - e.x, tgt.y - e.y); e.wind = 0.5;
    } else {
      const [dx, dy] = this.dashDir(e);
      e.pending = { kind: 'dash', dx, dy, n: 2 + Math.floor(this.rng() * 3) };
      e.angle = Math.atan2(dx, dy); e.wind = 0.45;
    }
    this.emit('windup', { enemy: e, kind: e.pending.kind });
    return true;
  }
  doTrick(e) {
    const p = e.pending; e.pending = null; if (!p) return;
    if (p.kind === 'bomb') this.throwBomb(e, p.tx, p.ty);
    else if (p.kind === 'molo') this.throwMolotov(e, p.tx, p.ty);
    else if (p.kind === 'smash') this.smash(e, p.tgt);
    else if (p.kind === 'slam') this.slam(e, p.cx, p.cy);
    else if (p.kind === 'barrage') this.barrage(e, p.n);
    else if (p.kind === 'doorThrow') this.throwDoor(e, p.dx, p.dy);
    else if (p.kind === 'summon') this.summonGunners(e, p.n);
    else if (p.kind === 'raidfire') this.startRaidFire(e);
    else { e.dash = { dx: p.dx, dy: p.dy, left: p.n, speed: 8.5 }; this.emit('dash', { enemy: e }); }
  }
  endDash(e, stun = 0.35) { e.dash = null; e.stun = Math.max(e.stun, stun); }
  dashStep(e, dt) {
    const D = e.dash; let move = D.speed * dt, guard = 0;
    while (move > 0 && guard++ < 4 && e.dash) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
      if (d > move) { e.x += dx / d * move; e.y += dy / d * move; e.angle = Math.atan2(dx, dy); return; }
      e.x = e.tx; e.y = e.ty; move -= d;
      if (D.left <= 0) { this.endDash(e); return; }
      const nx = e.tx + D.dx, ny = e.ty + D.dy;
      if (nx < 0 || ny < 0 || ny >= ROWS || nx >= COLS || this.reserved(nx, ny)) { this.emit('dashHit', { enemy: e, x: e.tx, y: e.ty, kind: 0 }); this.endDash(e, 0.5); return; }
      const b = this.blocked[idx(nx, ny)];
      if (b) { this.dashHit(e, nx, ny, b); return; }
      D.left--; e.tx = nx; e.ty = ny; e.angle = Math.atan2(D.dx, D.dy);
    }
  }
  dashHit(e, nx, ny, b) {
    const dmg = DASH_DMG * e.dashMul;
    if (b === 2) { const t = this.towerAt(nx, ny); if (t) this.hurtTower(t, dmg); }
    else if (b === 3) { const sh = this.shelfAt(nx, ny); if (sh) { sh.hp -= dmg; sh.hit = 0.25; if (sh.hp <= 0) this.breakShelf(sh); } }
    this.emit('dashHit', { enemy: e, x: nx, y: ny, kind: b });
    this.endDash(e, 0.8);
  }


  // ================= BOSSES =================
  // returns true when the boss is busy (the normal walk is skipped this frame)
  bossAct(e, dt) {
    switch (e.bk) {
      case 'gunner': return this.gunnerAct(e, dt);
      case 'gunslinger': {
        if (e.wind > 0) return false;
        e.sumCd -= dt * (e.enraged ? RAGE_RATE : 1);
        if (e.sumCd <= 0) {
          const alive = this.enemies.filter(o => !o.dead && o.owner === e.id).length, n = Math.min(3, 6 - alive);
          e.sumCd = n > 0 ? 18 : 3;
          if (n > 0) { e.pending = { kind: 'summon', n }; e.wind = 0.8; e.angle = Math.PI; this.emit('windup', { enemy: e, kind: 'summon' }); return true; }
        }
        return this.gunslingerHunt(e, dt);
      }
      case 'motoduo': this.motoBoss(e, dt); return true;
    }
    return false;
  }
  freeCellsAround(cx, cy) {
    const ok = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !this.reserved(x, y) && this.blocked[idx(x, y)] === 0 && !this.isTill(x, y);
    const cand = [];
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (ok(cx + dx, cy + dy)) cand.push([cx + dx, cy + dy]);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    return cand;
  }
  // ---------- Boss entrances ----------
  // Bomb Expert: 7 bombs at random items. Gunslinger: a smoke bomb that fills the 3 rows by the door (turrets can't see in).
  // Door Robber: he falls from the sky onto the entrance and slams the 3x3 there. All of it happens outside / at the door, before the boss walks in.
  startEntrance(e, s) {
    let E = null;
    if (e.type === 'bombexpert') E = { k: 'bombs', end: 0.9 + ENT_BOMBS * 0.22 + 0.9 };
    else if (e.bk === 'gunslinger') E = { k: 'smoke', end: 2.1 };
    else if (e.bk === 'doorrobber') E = { k: 'door', end: DROP_TIME + 0.7 };
    if (!E) return;
    E.age = 0; E.s = s; E.began = false; E.did = false;
    e.ent = E;
  }
  entranceStep(e, dt) {
    const E = e.ent, s = E.s;
    E.age += dt; if (e.wind > 0) e.wind -= dt;
    if (!E.began) {
      E.began = true;
      const face = Math.atan2(-s.ox, -s.oy);
      if (E.k === 'bombs' || E.k === 'smoke') {   // winds up with a bomb raised over his head
        e.pending = { kind: E.k === 'bombs' ? 'barrage' : 'bomb' }; e.wind = 0.9; e.angle = face;
        this.emit('windup', { enemy: e, kind: e.pending.kind });
      }
      if (E.k === 'door') {   // the Door Robber himself drops out of the sky onto the entrance
        e.angle = face;
        E.cx = Math.max(1, Math.min(COLS - 2, s.x - s.ox)); E.cy = Math.max(1, Math.min(ROWS - 2, s.y - s.oy));   // 3x3 just inside the entrance, door row included
        e.x = e.tx = E.cx; e.y = e.ty = E.cy; e.apr = null; e.fall = DROP_H;   // he starts high above the landing spot, no walking in from the sidewalk any more
        this.emit('slamWarn', { x: E.cx, y: E.cy, t: DROP_TIME, enemy: e });
        this.emit('doorFall', { x: E.cx, y: E.cy });
      }
    }
    if (E.k === 'door' && !E.did) {
      const k = Math.max(0, 1 - E.age / DROP_TIME); e.fall = DROP_H * k * k;
      if (E.age >= DROP_TIME) { E.did = true; e.fall = 0; this.slam(e, E.cx, E.cy); this.emit('doorLand', { x: E.cx, y: E.cy }); }
    }
    if (!E.did && E.k !== 'door' && E.age >= 0.9) {
      E.did = true; e.pending = null; e.wind = 0;
      if (E.k === 'bombs') this.entranceBombs(e); else this.throwSmoke(e);
    }
    if (E.age >= E.end) { e.ent = null; e.pending = null; e.wind = 0; }
  }
  entranceBombs(e) {
    const items = [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves];
    if (!items.length) return;
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    for (let i = 0; i < ENT_BOMBS; i++) {
      const it = items[i % items.length];
      this.throwBomb(e, it.x + (this.rng() - 0.5) * 0.6, it.y + (this.rng() - 0.5) * 0.6, i * 0.22, true);
    }
    this.emit('barrage', { enemy: e, n: ENT_BOMBS });
  }
  // the 3 rows of floor nearest the door, across the whole shop
  smokeRect() {
    const R = SMOKE_ROWS;
    switch (this.doorSide) {
      case 'top': return { x0: 0, x1: COLS - 1, y0: 0, y1: R - 1 };
      case 'bottom': return { x0: 0, x1: COLS - 1, y0: ROWS - R, y1: ROWS - 1 };
      case 'left': return { x0: 0, x1: R - 1, y0: 0, y1: ROWS - 1 };
      default: return { x0: COLS - R, x1: COLS - 1, y0: 0, y1: ROWS - 1 };
    }
  }
  throwSmoke(e) {
    const r = this.smokeRect(), tx = (r.x0 + r.x1) / 2, ty = (r.y0 + r.y1) / 2;
    const d0 = Math.max(0.5, Math.hypot(tx - e.x, ty - e.y));
    this.projectiles.push({ id: this.nextId++, kind: 'smoke', lob: true, arc: 2.4, x: e.x, y: e.y, h: 0.9, h0: 0.9, sx: e.x, sy: e.y, d0, target: null, tx, ty, speed: 6.5, dmg: 0, level: 1, dx: 0, dy: 0, delay: 0 });
    this.emit('throw', { enemy: e });
  }
  addSmoke() {
    const r = this.smokeRect(), ex = this.smokes[0];
    if (ex) ex.t = ex.max = SMOKE_TIME; else this.smokes.push({ id: this.nextId++, ...r, t: SMOKE_TIME, max: SMOKE_TIME });
    this.emit('smokeLand', { x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2 });
  }
  inSmoke(x, y) { return this.smokes.some(m => x >= m.x0 - 0.5 && x <= m.x1 + 0.5 && y >= m.y0 - 0.5 && y <= m.y1 + 0.5); }
  // ---------- Gunslinger ----------
  // whatever blocks his way (a shelf, a cereal box, a fence...) is shot: one shotgun blast, guaranteed destroyed
  gunslingerBlast(e, sh, dt) {
    if (e.gunFor !== sh) { e.gunFor = sh; e.gunT = 0.45; this.emit('aim', { enemy: e, x: sh.x, y: sh.y }); }
    e.pushing = sh; e.angle = Math.atan2(sh.x - e.x, sh.y - e.y);
    e.gunT -= dt;
    if (e.gunT > 0) return;
    this.emit('shotgun', { enemy: e, x: e.x, y: e.y, tx: sh.x, ty: sh.y });
    if (this.shelves.includes(sh)) { sh.hp = 0; this.breakShelf(sh); }
    e.gunFor = null; e.pushing = null; e.stun = Math.max(e.stun, 0.3);
  }
  // he doesn't just march to the register: any machine or shelf near him gets stopped, aimed at and shotgunned (2 blasts)
  gunslingerHunt(e, dt) {
    if (e.stun > 0) return false;
    const rg = e.enraged ? RAGE_RATE : 1;
    e.shotCd = (e.shotCd || 0) - dt * rg;
    if (e.aimTgt) {
      const t = e.aimTgt, alive = t.kind === 'tower' ? this.towers.includes(t) && !t.broken : this.shelves.includes(t);
      if (!alive) { e.aimTgt = null; return false; }
      e.angle = Math.atan2(t.x - e.x, t.y - e.y); e.pushing = t; e.aimT -= dt * rg;
      if (e.aimT > 0) return true;
      this.emit('shotgun', { enemy: e, x: e.x, y: e.y, tx: t.x, ty: t.y });
      if (t.kind === 'tower') this.hurtTower(t, t.maxhp * 0.55);
      else { t.hp -= t.maxhp * 0.55; t.hit = 0.3; if (t.hp <= 0) this.breakShelf(t); }
      e.aimTgt = null; e.pushing = null; e.shotCd = 1.5; e.stun = Math.max(e.stun, 0.25);
      return true;
    }
    if (e.shotCd > 0) return false;
    let best = null, bd = 3.4;
    for (const it of [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves]) {
      const d = it.kind === 'tower' ? Math.hypot(it.x - e.x, it.y - e.y) : this.shelfNear(it, e.x, e.y);
      if (d < bd) { bd = d; best = it; }
    }
    if (!best) { e.shotCd = 0.25; return false; }
    e.aimTgt = best; e.aimT = 0.5; e.gunFor = null; this.emit('aim', { enemy: e, x: best.x, y: best.y });
    return true;
  }
  summonGunners(e, n) {
    const cells = this.freeCellsAround(Math.round(e.x), Math.round(e.y));
    for (let i = 0; i < n; i++) {
      const c = cells.length ? cells[i % cells.length] : [e.tx, e.ty];
      const g = this.spawnEnemy('gunner', this.activeSpawns[0] || this.spawns[0], { x: e.x, y: e.y, tx: c[0], ty: c[1], hop: true });
      g.owner = e.id;
    }
    this.emit('summon', { enemy: e, x: e.x, y: e.y, label: 'GUNNERS!' });
  }
  // gunners run fast and shoot any machine close to them
  gunnerAct(e, dt) {
    e.gunCd -= dt;
    if (e.gunCd > 0 || e.hop || e.stun > 0) return false;
    let best = null, bd = GUNNER_RANGE;
    for (const t of this.towers) { if (t.kind !== 'tower' || t.broken) continue; const d = Math.hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; best = t; } }
    if (!best) { e.gunCd = 0.2; return false; }
    e.gunCd = 1.0 + this.rng() * 0.4;
    this.emit('gunShot', { enemy: e, x: e.x, y: e.y, tx: best.x, ty: best.y });
    this.hurtTower(best, GUNNER_DMG);
    return false;   // and keeps running
  }
  // ---------- Door Robber ----------
  // the 3x3 that covers the most machines / shelves near him (center cell)
  slamTarget(e) {
    const items = [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves];
    let best = null, bs = 0;
    for (const it of items) {
      if (this.shelfNear(it, e.x, e.y) > 3.2 && Math.hypot(it.x - e.x, it.y - e.y) > 3.2) continue;
      const cx = Math.max(1, Math.min(COLS - 2, it.x)), cy = Math.max(1, Math.min(ROWS - 2, it.y));
      let n = 0;
      for (const o of items) if (this.cellsOf(o).some(([x, y]) => Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1)) n++;
      const sc = n * 10 - Math.hypot(cx - e.x, cy - e.y);
      if (sc > bs || !best) { bs = sc; best = { x: cx, y: cy }; }
    }
    return best;
  }
  slam(e, cx, cy) {
    const inBox = (x, y) => Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1;
    for (const t of [...this.towers]) if (t.kind === 'tower' && !t.broken && inBox(t.x, t.y)) this.hurtTower(t, SLAM_DMG);
    for (const s of [...this.shelves]) if (this.cellsOf(s).some(([x, y]) => inBox(x, y))) { s.hp -= SLAM_DMG; s.hit = 0.3; if (s.hp <= 0) this.breakShelf(s); }
    for (const tr of [...this.traps]) if (inBox(tr.x, tr.y)) { this.traps = this.traps.filter(x => x !== tr); this.emit('trapGone', { trap: tr }); }
    this.refreshPaths();
    this.emit('slam', { enemy: e, x: cx, y: cy });
    e.stun = Math.max(e.stun, 0.6);
  }
  // ---------- Door Robber: boomerang door ----------
  // picks the straight lane (up / down / left / right) that crosses the most machines and shelves
  doorLane(e) {
    const items = [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves];
    let best = null, bn = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let n = 0;
      for (const it of items) for (const [cx, cy] of this.cellsOf(it)) {
        const al = (cx - e.x) * dx + (cy - e.y) * dy, off = Math.abs((cx - e.x) * dy) + Math.abs((cy - e.y) * dx);
        if (al > 0.4 && al < DOOR_RANGE && off < 0.7) { n++; break; }
      }
      if (n > bn || (n === bn && n > 0 && this.rng() < 0.5)) { bn = n; best = [dx, dy]; }
    }
    return bn > 0 ? best : null;
  }
  throwDoor(e, dx, dy) {
    if (e.dead || e.doorOut) return;
    e.doorOut = true;   // while the door is away the Door Robber has no shield: he can be hurt
    this.flyDoors.push({ id: this.nextId++, owner: e, x: e.x, y: e.y, sx: e.x, sy: e.y, dx, dy, leg: 'out', hit: new Set(), spin: 0 });
    this.emit('doorThrow', { enemy: e, x: e.x, y: e.y });
    e.stun = Math.max(e.stun, 0.25);
  }
  stepFlyDoors(dt) {
    for (const d of this.flyDoors) {
      const o = d.owner;
      if (o.dead) { d.done = true; continue; }
      d.spin += dt;
      let mx, my;
      if (d.leg === 'out') {
        mx = d.dx; my = d.dy;
        const travelled = Math.hypot(d.x - d.sx, d.y - d.sy);
        if (travelled >= DOOR_RANGE || d.x < -0.5 || d.y < -0.5 || d.x > COLS - 0.5 || d.y > ROWS - 0.5) { d.leg = 'back'; d.hit.clear(); this.emit('doorTurn', { x: d.x, y: d.y }); }
      } else {
        const bx = o.x - d.x, by = o.y - d.y, bd = Math.hypot(bx, by);
        if (bd < 0.5) { d.done = true; o.doorOut = false; this.emit('doorCatch', { enemy: o, x: o.x, y: o.y }); continue; }
        mx = bx / bd; my = by / bd;
      }
      d.x += mx * DOOR_SPEED * dt; d.y += my * DOOR_SPEED * dt;
      for (const t of [...this.towers]) {   // anything in its way takes a huge hit (once per pass)
        if (t.kind !== 'tower' || t.broken || d.hit.has(t.id) || Math.hypot(t.x - d.x, t.y - d.y) > 0.75) continue;
        d.hit.add(t.id); this.hurtTower(t, DOOR_DMG); this.emit('doorHit', { x: t.x, y: t.y });
      }
      for (const s of [...this.shelves]) {
        if (d.hit.has(s.id) || !this.cellsOf(s).some(([x, y]) => Math.hypot(x - d.x, y - d.y) <= 0.75)) continue;
        d.hit.add(s.id); s.hp -= DOOR_DMG; s.hit = 0.3; this.emit('doorHit', { x: s.x, y: s.y });
        if (s.hp <= 0) this.breakShelf(s);
      }
      for (const tr of [...this.traps]) if (Math.hypot(tr.x - d.x, tr.y - d.y) <= 0.6) { this.traps = this.traps.filter(x => x !== tr); this.emit('trapGone', { trap: tr }); }
    }
    for (const d of this.flyDoors) if (d.done && d.owner) d.owner.doorOut = false;
    this.flyDoors = this.flyDoors.filter(d => !d.done);
  }
  // ---------- Riding in Tandem ----------
  roamBounds() {
    const B = { x0: 0, y0: 0, x1: COLS - 1, y1: ROWS - 1 };
    for (const sd of [this.counterSide, this.doorSide]) { if (sd === 'left') B.x0 = 1; else if (sd === 'right') B.x1 = COLS - 2; else if (sd === 'top') B.y0 = 1; else B.y1 = ROWS - 2; }
    return B;
  }
  motoSteer(e, tx, ty, dt, turn, sp) {
    let d = Math.atan2(tx - e.x, ty - e.y) - e.mh; d = Math.atan2(Math.sin(d), Math.cos(d));
    e.mh += Math.max(-turn * dt, Math.min(turn * dt, d));
    e.x += Math.sin(e.mh) * sp * dt; e.y += Math.cos(e.mh) * sp * dt; e.angle = e.mh;
  }
  // everything the bike touches is destroyed: machines, shelves, cereal boxes, mops
  motoSmash(e) {
    const enter = e.ms === 'enter';   // the first drive through the door destroys EVERYTHING it touches, no limit
    const pts = [[e.x, e.y], [e.x + Math.sin(e.mh) * 0.55, e.y + Math.cos(e.mh) * 0.55]];
    if (enter) pts.push([e.x + Math.cos(e.mh) * 0.7, e.y - Math.sin(e.mh) * 0.7], [e.x - Math.cos(e.mh) * 0.7, e.y + Math.sin(e.mh) * 0.7]);
    if (!e.smashMem) e.smashMem = {};
    for (const [px, py] of pts) {
      if (!enter && (e.smashCnt || 0) >= MOTODUO_MAX_SMASH) break;   // already wrecked its quota
      const cx = Math.round(px), cy = Math.round(py);
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS || this.reserved(cx, cy)) continue;
      const b = this.blocked[idx(cx, cy)];
      if (b !== 2 && b !== 3) continue;
      const key = cx + ',' + cy;
      if (e.smashMem[key] !== undefined && e.life - e.smashMem[key] < 4) continue;   // already rolled for this tile: roll again only after a few seconds
      e.smashMem[key] = e.life;
            if (b === 2) { const t = this.towerAt(cx, cy); if (t) { t.hp = 0; t.broken = null; this.breakTower(t, 'destroyed'); } }
      else { const sh = this.shelfAt(cx, cy); if (sh) this.breakShelf(sh); }
      e.smashCnt = (e.smashCnt || 0) + 1; this.emit('bossSmash', { enemy: e, x: cx, y: cy }); if (!enter) e.hitSlow = 0.3;
    }
    for (const tr of [...this.traps]) if (Math.hypot(tr.x - e.x, tr.y - e.y) < 0.6) { this.traps = this.traps.filter(x => x !== tr); this.emit('trapGone', { trap: tr }); }
  }
  motoWaypoint(e, B, itemBias = 0.15) {
    const items = [...this.towers.filter(t => t.kind === 'tower'), ...this.shelves];
    if (items.length && this.rng() < itemBias) { const it = items[Math.floor(this.rng() * items.length)]; e.wp = { x: it.x, y: it.y }; }
    else e.wp = { x: B.x0 + this.rng() * (B.x1 - B.x0), y: B.y0 + this.rng() * (B.y1 - B.y0) };
    e.wpT = 3.5;
  }
  // normal driving: city-block style. Only straight lines and 90 degree turns at tile centres, steering round anything in the way (no wrecking)
  motoGrid(e, B, dt, sp) {
    if (!e.gd) { const ax = Math.abs(Math.sin(e.mh)) > Math.abs(Math.cos(e.mh)); e.gd = ax ? { x: Math.sign(Math.sin(e.mh)) || 1, y: 0 } : { x: 0, y: Math.sign(Math.cos(e.mh)) || 1 }; e.gLast = null; }
    const d = e.gd;
    if (d.x) e.y += (Math.round(e.y) - e.y) * Math.min(1, dt * 9); else e.x += (Math.round(e.x) - e.x) * Math.min(1, dt * 9);
    e.x += d.x * sp * dt; e.y += d.y * sp * dt;
    const a = d.x ? e.x : e.y, c = Math.round(a), key = d.x ? c + 'x' : c + 'y';
    if (e.gLast !== key && (a - c) * (d.x || d.y) >= 0) {   // passed the centre of a tile: choose where to go next
      e.gLast = key;
      if (d.x) e.x = c; else e.y = c;
      const cx = Math.round(e.x), cy = Math.round(e.y);
      if (!e.wp || e.wpT <= 0 || Math.hypot(e.wp.x - e.x, e.wp.y - e.y) < 0.8) this.motoWaypoint(e, B, 0);
      const free = (x, y) => x >= B.x0 && x <= B.x1 && y >= B.y0 && y <= B.y1 && this.blocked[idx(x, y)] === 0 && !this.isTill(x, y);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => free(cx + dx, cy + dy));
      const fwd = dirs.filter(([dx, dy]) => dx !== -d.x || dy !== -d.y);
      const pool = fwd.length ? fwd : dirs;
      if (pool.length) {
        let pick;
        if (this.rng() < 0.2) pick = pool[Math.floor(this.rng() * pool.length)];
        else { let bs = 1e9; for (const p of pool) { const s = Math.hypot(cx + p[0] - e.wp.x, cy + p[1] - e.wp.y) + (p[0] === d.x && p[1] === d.y ? -0.3 : 0); if (s < bs) { bs = s; pick = p; } } }
        e.gd = { x: pick[0], y: pick[1] };
      } else { e.gd = { x: -d.x, y: -d.y }; }
      e.gLast = (e.gd.x ? cx + 'x' : cy + 'y');   // this tile's centre is already handled on the new axis
    }
    // ease the visible heading toward the axis we're on (quick, so it reads as a sharp turn)
    const want = Math.atan2(e.gd.x, e.gd.y); let dh = want - e.mh; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    e.mh += Math.max(-9 * dt, Math.min(9 * dt, dh)); e.angle = e.mh;
  }
  summonMotos(e, n) {
    const alive = this.enemies.filter(o => !o.dead && o.type === 'moto').length;
    n = Math.min(n, 6 - alive);
    for (let i = 0; i < n; i++) this.spawnEnemy('moto', this.activeSpawns[Math.floor(this.rng() * this.activeSpawns.length)]);
    if (n > 0) this.emit('summon', { enemy: e, x: e.x, y: e.y, label: 'MOTOR ROBBERS!' });
  }
  spawnTornado(x, y) {
    if (this.tornados.length >= TORNADO_MAX) this.tornados.shift();
    this.tornados.push({ id: this.nextId++, x, y, t: TORNADO_TIME, max: TORNADO_TIME, r: TORNADO_R, tick: 0, wt: 0, dx: 0, dy: 0 });
    this.emit('tornado', { x, y });
  }
  // state machine: enter -> goPark -> parked (calls 2 motor robbers) -> grid driving -> rev (engine charge + smoke) -> ROAM DRIVE (wrecks everything) -> spin (dust tornado) -> grid / park ... -> rush the register
  motoToGrid(e) { e.ms = 'grid'; e.mt = MOTODUO_GRID_TIME; e.gd = null; e.wp = null; }
  motoAfterSkill(e, B) {   // after a roam drive / spin: every 2nd time go park and call motor robbers, otherwise back to normal driving
    e.cycle++;
    if (e.cycle % 2 === 0) { e.ms = 'goPark'; const c = this.freeCellsAround(Math.round(B.x0 + this.rng() * (B.x1 - B.x0)), Math.round(B.y0 + this.rng() * (B.y1 - B.y0)))[0]; e.pk = c ? { x: c[0], y: c[1] } : { x: e.x, y: e.y }; }
    else this.motoToGrid(e);
  }
  motoBoss(e, dt) {
    e.life += dt; e.mt -= dt * (e.enraged ? RAGE_RATE : 1); e.wpT -= dt;
    if (e.hitSlow > 0) e.hitSlow -= dt;
    const B = this.roamBounds(), sp = e.speed * (e.hitSlow > 0 ? 0.45 : 1);
    e.spin = false; e.parked = false; e.rev = false;
    const inside = e.x >= B.x0 && e.x <= B.x1 && e.y >= B.y0 && e.y <= B.y1;
    if (e.ms !== 'enter' && e.ms !== 'rush') { e.x = Math.max(B.x0, Math.min(B.x1, e.x)); e.y = Math.max(B.y0, Math.min(B.y1, e.y)); }
    if (e.ms === 'enter') {   // straight through the door
      if (!e.crossed && (e.x - e.door.x) * -e.door.ox + (e.y - e.door.y) * -e.door.oy >= 0) { e.crossed = true; this.emit('doorCrash', { x: e.door.x, y: e.door.y, side: e.door.side }); }
      const es = e.speed * MOTODUO_ENTER_MUL, steps = Math.max(1, Math.ceil(es * dt / 0.25));   // fast, in small steps so it can't skip over an item
      for (let i = 0; i < steps; i++) { e.x += Math.sin(e.mh) * es * dt / steps; e.y += Math.cos(e.mh) * es * dt / steps; this.motoSmash(e); }
      if (inside) { e.enterD = (e.enterD || 0) + es * dt; e.wasIn = true; }   // distance driven INSIDE the store
      if ((inside && e.enterD >= Math.max(3, (B.x1 - B.x0) * 0.7)) || (e.wasIn && !inside)) { e.ms = 'goPark'; const c = this.freeCellsAround(Math.round(B.x0 + this.rng() * (B.x1 - B.x0)), Math.round(B.y0 + this.rng() * (B.y1 - B.y0)))[0]; e.pk = c ? { x: c[0], y: c[1] } : { x: e.x, y: e.y }; }
    } else if (e.ms === 'goPark') {
      this.motoSteer(e, e.pk.x, e.pk.y, dt, 4, sp);
      if (Math.hypot(e.pk.x - e.x, e.pk.y - e.y) < 0.3) { e.ms = 'parked'; e.mt = 2.6; this.emit('park', { enemy: e, x: e.x, y: e.y }); this.summonMotos(e, 2); }
    } else if (e.ms === 'parked') {
      e.parked = true;
      if (e.mt <= 0) this.motoToGrid(e);
    } else if (e.ms === 'grid') {   // normal driving: grid style, harmless to the furniture
      this.motoGrid(e, B, dt, sp * 0.8);
      if (e.mt <= 0) { e.ms = 'rev'; e.mt = 1.7; this.emit('revStart', { enemy: e, x: e.x, y: e.y }); }
    } else if (e.ms === 'rev') {    // skill, step 1: stands still and charges the engine, smoke pouring out
      e.rev = true; e.angle = e.mh;
      if (e.mt <= 0) { e.rev = false; e.ms = 'roam'; e.mt = 7; e.smashMem = {}; e.smashCnt = 0; this.motoWaypoint(e, B, 0.5); this.emit('roamStart', { enemy: e, x: e.x, y: e.y }); }
    } else if (e.ms === 'roam') {   // skill, step 2: ROAM DRIVE: free driving, wrecks everything it touches
      if (!e.wp || e.wpT <= 0 || Math.hypot(e.wp.x - e.x, e.wp.y - e.y) < 0.6) this.motoWaypoint(e, B, 0.5);
      this.motoSteer(e, e.wp.x, e.wp.y, dt, 3.6, e.speed * 1.35 * (e.hitSlow > 0 ? 0.6 : 1));
      if (e.mt <= 0) { if (this.rng() < TORNADO_CHANCE) { e.ms = 'spin'; e.mt = 1.7; e.tornDone = false; this.emit('spinStart', { enemy: e, x: e.x, y: e.y }); } else this.motoAfterSkill(e, B); }
    } else if (e.ms === 'spin') {   // rotate attack: the bike whirls on the spot and kicks up a dust tornado
      e.spin = true; e.mh += 13 * dt; e.angle = e.mh;
      if (!e.tornDone && e.mt <= 1.0) { e.tornDone = true; this.spawnTornado(e.x, e.y); }
      if (e.mt <= 0) { e.spin = false; this.motoAfterSkill(e, B); }
    } else if (e.ms === 'rush') {
      let till = this.tills[0], bd = 1e9;
      for (const t of this.tills) { const d = Math.hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; till = t; } }
      this.motoSteer(e, till.x, till.y, dt, 5, sp * 1.5);
      if (bd < 0.7) { e.dead = true; this.lives -= e.steal; this.emit('leak', { enemy: e }); return; }
    }
    if (e.ms !== 'rush' && e.ms !== 'enter' && e.life > MOTODUO_RUSH + 8 && e.ms !== 'rev') { e.ms = 'rush'; this.emit('summon', { enemy: e, x: e.x, y: e.y, label: 'GOING FOR THE TILL!' }); }
    if (e.ms === 'roam' || e.ms === 'enter') {   // only the crash-in and the roam drive destroy things: 3 items max each, then it stops and goes back to normal driving
      this.motoSmash(e);
      if (e.ms === 'roam' && (e.smashCnt || 0) >= MOTODUO_MAX_SMASH) { e.ms = 'parked'; e.mt = 1.4; e.smashCnt = 0; e.rev = false; this.emit('park', { enemy: e, x: e.x, y: e.y }); }
    }
    e.tx = Math.max(0, Math.min(COLS - 1, Math.round(e.x))); e.ty = Math.max(0, Math.min(ROWS - 1, Math.round(e.y)));
  }
  stepTornados(dt) {
    for (const tn of this.tornados) {
      tn.t -= dt; tn.wt -= dt;
      if (tn.wt <= 0) {   // drifts towards the nearest machine or shelf
        tn.wt = 1.2; let best = null, bd = 6;
        for (const it of [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves]) { const d = Math.hypot(it.x - tn.x, it.y - tn.y); if (d < bd && d > 0.3) { bd = d; best = it; } }
        const a = best ? Math.atan2(best.y - tn.y, best.x - tn.x) + (this.rng() - 0.5) * 0.8 : this.rng() * Math.PI * 2;
        tn.dx = Math.cos(a) * 1.3; tn.dy = Math.sin(a) * 1.3;
      }
      tn.x = Math.max(1, Math.min(COLS - 2, tn.x + tn.dx * dt)); tn.y = Math.max(1, Math.min(ROWS - 2, tn.y + tn.dy * dt));
      tn.tick += dt;
      if (tn.tick >= 0.4) {
        tn.tick -= 0.4; const dmg = TORNADO_ITEM_DPS * 0.4;
        for (const t of [...this.towers]) if (t.kind === 'tower' && !t.broken && Math.hypot(t.x - tn.x, t.y - tn.y) <= tn.r + 0.3) this.hurtTower(t, dmg);
        for (const s of [...this.shelves]) if (this.shelfNear(s, tn.x, tn.y) <= tn.r + 0.3) { s.hp -= dmg; s.hit = 0.3; if (s.hp <= 0) this.breakShelf(s); }
      }
    }
    this.tornados = this.tornados.filter(t => t.t > 0);
  }

  // ---------- Main update ----------
  update(dt) {
    while (dt > 0) { const s = Math.min(dt, 0.04); this.step(s); dt -= s; }
  }

  // ---------- daytime sidewalk: passers-by stroll past the doors, fade in / out at the ends, and some walk in ----------
  // purely cosmetic unless one decides to enter: then it turns into a real customer (a few extra sales per day)
  stepWalkers(dt) {
    const ph = this.phase, day = ph === 'prep' || ph === 'morning' || ph === 'evening';
    if (!this.walkers) this.walkers = [];
    if (!day || !this.spawns || !this.spawns.length) { this.walkers.length = 0; return; }
    const s0 = this.spawns[0], horiz = s0.side === 'bottom', LEN = horiz ? COLS : ROWS, A0 = -0.8, A1 = LEN + 0.2, FADE = 1.1;
    const at = (w, along) => {   // grid position of a walker on its lane
      if (horiz) { w.x = along; w.y = s0.y + w.lane; }
      else { w.x = s0.x + s0.ox * w.lane; w.y = along; }
    };
    if (ph !== 'evening' && this.walkers.length < 7) {
      this.walkT -= dt;
      if (this.walkT <= 0) {
        this.walkT = 1.2 + Math.random() * 2.4;
        const dir = Math.random() < 0.5 ? 1 : -1;
        const w = { id: this.nextId++, kind: 'walker', state: 'walk', bags: [], dir, along: dir > 0 ? A0 : A1, lane: 2.2 + (Math.random() - 0.5) * 0.5,
          speed: 1.2 + Math.random() * 0.9, look: Math.floor(Math.random() * 100000), a: 0, rolled: [], angle: 0, x: 0, y: 0 };
        w.angle = horiz ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI);
        at(w, w.along); this.walkers.push(w);
      }
    }
    for (const w of this.walkers) {
      const prev = w.along; w.along += w.dir * w.speed * dt;
      w.a = Math.max(0, Math.min(1, Math.min(w.along - A0, A1 - w.along) / FADE));
      at(w, w.along);
      if (ph === 'morning' && this.dayWalk < 8) {
        const sp = this.activeSpawns;
        for (let i = 0; i < sp.length; i++) {
          const s = sp[i], dp = horiz ? s.x : s.y;
          if (w.rolled.includes(i) || (prev - dp) * (w.along - dp) > 0) continue;
          w.rolled.push(i);
          if (Math.random() < 0.3) {   // this one walks in
            this.spawnCustomer(s);
            const c = this.customers[this.customers.length - 1]; c.x = w.x; c.y = w.y; c.angle = w.angle;
            w.gone = true; this.dayWalk++;
            break;
          }
        }
      }
      if ((w.dir > 0 && w.along >= A1) || (w.dir < 0 && w.along <= A0)) w.gone = true;
    }
    this.walkers = this.walkers.filter(w => !w.gone);
  }

  step(dt) {
    this.stepWalkers(dt);
    if (this.phase === 'lost') return;
    this.time += dt;
    this._skT = (this._skT || 0) - dt; if (this._skT <= 0) { this._skT = 0.3; this.checkSkillUnlocks(); }
    if (this.phase === 'morning') {
      this.dayTime += dt;
      while (this.dayQueue.length && this.dayQueue[0].t <= this.dayTime) this.spawnCustomer(this.dayQueue.shift().spawn);
      for (const c of this.customers) if (!c.dead) this.moveCustomer(c, dt);
      this.customers = this.customers.filter(c => !c.dead);
      if (!this.dayQueue.length && !this.customers.length) {
        this.phase = 'evening'; this.nightIn = NIGHT_DELAY;
        this.emit('evening', { sales: this.daySales, served: this.dayServed });
      }
    }
    if (this.phase === 'evening') { this.nightIn -= dt; if (this.nightIn <= 0) this.startWave(); }   // the night starts on its own
    if (this.phase === 'wave') {
      if (this.raid) this.stepRaid(dt);   // the raid goes first: the night's normal burglars wait until it is over
      else {
        this.waveTime += dt;
        while (this.spawnQueue.length && this.spawnQueue[0].t <= this.waveTime) {
          const q = this.spawnQueue.shift(); this.spawnEnemy(q.type, q.spawn);
        }
      }
    }
    for (const sh of this.shelves) if (sh.hit > 0) sh.hit -= dt;
    if (this.fruits.length) this.stepFruits(dt);
    if (this.phase !== 'lost') this.stepStatues(dt);
    this.goldBuff = this.skills.some(k => k.type === 'goldapple' && k.t > 0) ? ITEMS.goldapple : null;   // Golden Apple: every machine is powered up while one is ticking
    const gbRate = this.goldBuff ? this.goldBuff.boostRate : 1;
    // towers (they only shoot when burglars are around)
    for (const t of this.towers) {
      if (t.kind !== 'tower') continue;
      if (t.hit > 0) t.hit -= dt;
      if (t.broken) {                                          // broken turrets do nothing until replaced... and blow up if left alone
        if (t.fuse != null) {
          t.fuse -= dt;
          if (Math.ceil(t.fuse) < t.fuseSec && t.fuse > 0) { t.fuseSec = Math.ceil(t.fuse); this.emit('towerFuse', { tower: t, left: t.fuseSec }); }
          if (t.fuse <= 0) this.blastTower(t);
        }
        continue;
      }
      if (t.fanT > 0) t.fanT -= dt; if (t.blowT > 0) t.blowT -= dt; if (t.blowCd > 0) t.blowCd -= dt;
      if (t.type === 'fan') continue;                      // Electric Fan Bundle: support only, it blows on its neighbours (see fanBlow)
      const fm = t.fanT > 0 ? (t.fanMul || 1) : 1;         // blown on by a fan: this machine runs faster
      if (t.type === 'soda') {   // Soda Fizz: random rapid-fire frenzy, then it overheats and has to cool down
        if (t.heat > 0) { t.heat -= dt; if (t.heat <= 0) { t.heat = 0; this.emit('cooled', { tower: t }); } continue; }
        if (t.rapid > 0) { t.rapid -= dt; if (t.rapid <= 0) { t.rapid = 0; t.heat = SODA_HEAT_TIME; this.emit('overheat', { tower: t }); continue; } }
      }
      if (t.type === 'bread') { this.stepBread(t, dt * gbRate * fm); continue; }      // orbiting loaves: no cooldown, they just keep spinning while someone is in the area
      if (t.type === 'glasses') { this.stepGlasses(t, dt * gbRate * fm); continue; }  // charge -> laser -> rest
      if (t.coffeeT > 0) t.coffeeT = Math.max(0, t.coffeeT - dt);
      t.cd -= dt * gbRate * fm * (t.coffeeT > 0 ? ITEMS.coffee.buffRate : 1);
      if (t.cd <= 0) { if (this.towerFire(t)) { this.fanBlow(t); t.cd = 1 / this.stat(t, 'rate') / (t.rapid > 0 ? SODA_RAPID_MUL : 1); if (!this.goldBuff) this.wearTower(t, t.rapid > 0 ? 0.45 : 1); } else t.cd = 0.1; }
    }
    // projectiles
    for (const p of this.projectiles) {
      const e = p.target;
      if (!p.lob && e && !e.dead) { p.tx = e.x; p.ty = e.y; }
      if (p.delay > 0) { p.delay -= dt; p.x = p.sx; p.y = p.sy; p.h = p.h0; continue; }   // queued gumballs wait inside the machine
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), mv = p.speed * dt;
      if (d > 0.001) { p.dx = dx / d; p.dy = dy / d; }
      if (d <= mv + 0.05) { p.done = true; if (!this.tryDeflect(p)) this.hitProjectile(p); continue; }
      p.x += dx / d * mv; p.y += dy / d * mv;
      const prog = 1 - Math.min(1, d / p.d0);
      if (p.kind === 'cereal' || p.kind === 'water') p.h = p.h0 + ((p.kind === 'cereal' ? 0.5 : 0.1) - p.h0) * prog + Math.sin(prog * Math.PI) * p.arc;   // lands on the floor
      else if (p.lob) p.h = p.h0 + Math.sin(prog * Math.PI) * p.arc;                      // lobbed: high arc, lands on the floor
      else if (p.kind === 'cans') p.h = p.h0 + (0.5 - p.h0) * prog + Math.sin(prog * Math.PI) * 0.55;
      else if (p.kind === 'gum') p.h = p.h0 + (0.45 - p.h0) * prog + Math.sin(prog * Math.PI) * 0.4;
      else if (p.kind === 'cola') p.h = p.h0 + (0.5 - p.h0) * prog + Math.sin(prog * Math.PI) * 0.1;
      else if (p.kind === 'atm') p.h = p.h0 + (0.6 - p.h0) * prog + Math.sin(prog * Math.PI) * 0.3;
      else p.h = 0.8 + Math.sin(prog * Math.PI) * (p.kind === 'soda' ? 0.18 : 0.6);
    }
    this.projectiles = this.projectiles.filter(p => !p.done);
    this.stepDonuts(dt); this.stepFlyDoors(dt); this.stepRolls(dt); this.stepSpikes(dt); this.stepEggs(dt); this.stepNoodleCups(dt); this.stepBoxes(dt);
    // sauce puddles keep burglars burning; bombs on the floor count down
    this.stepFoeFires(dt); this.stepTornados(dt); this.stepRobTornados(dt); this.stepFlood(dt);
    for (const f of this.fires) {
      f.t -= dt;
      if (f.foe) continue;   // molotov fire hurts the store, not the burglars
      for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - f.x, e.y - f.y) <= f.r && e.burn < 1.2) this.ignite(e, f.dps, 1.2);
    }
    this.fires = this.fires.filter(f => f.t > 0);
    // scattered ice cubes freeze every burglar that steps on them (once per patch)
    for (const p of this.ice) {
      p.t -= dt;
      for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) <= p.r) this.freeze(e, p);
    }
    this.ice = this.ice.filter(p => p.t > 0);
    // sticky cola puddles and frost patches keep slowing everyone inside while they last
    for (const z of this.zones || []) {
      z.t -= dt;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (z.kind === 'frost' || z.kind === 'water' ? (Math.abs(e.x - z.x) > z.half || Math.abs(e.y - z.y) > z.half) : Math.hypot(e.x - z.x, e.y - z.y) > z.r) continue;
        this.chill(e, z.slow, 0.3);
        if (z.kind === 'cola' || z.kind === 'gold') this.drench(e, z.soak, 0.5);
      }
    }
    this.zones = (this.zones || []).filter(z => z.t > 0);
    // ATM receipt whirlwinds: burglars inside take continuous AoE damage, no slow / pull (armor doesn't help)
    for (const s of this.swirls) {
      s.t -= dt;
      if (s.follow) { if (s.follow.dead || s.follow.hp <= 0) s.follow = null; else { s.x = s.follow.x; s.y = s.follow.y; } }   // the receipts stick to the burglar they hit
      for (const e of this.enemies) {
        const dx = s.x - e.x, dy = s.y - e.y, d = Math.hypot(dx, dy);
        if (e.dead || d > s.r) continue;
        e.hp -= s.dps * dt; e.flash = Math.max(e.flash || 0, 0.04);
        if (e.hp <= 0) this.kill(e);
      }
    }
    this.swirls = this.swirls.filter(s => s.t > 0);
    for (const b of this.bombs) { b.t -= dt; if (b.t <= 0) { b.done = true; this.explode(b); } }
    for (const sk of this.skills) this.stepSkill(sk, dt);
    this.skills = this.skills.filter(sk => !sk.done);
    this.bombs = this.bombs.filter(b => !b.done);
    for (const sm of this.smokes) sm.t -= dt;
    this.smokes = this.smokes.filter(sm => sm.t > 0);
    // burglars
    for (const e of this.enemies) { if (!e.dead) this.moveEnemy(e, dt); }
    this.enemies = this.enemies.filter(e => !e.dead);
    if (this.lives <= 0 && this.phase !== 'lost') { this.lives = 0; this.phase = 'lost'; this.emit('lost', {}); return; }
    // night end
    if (this.phase === 'wave' && this.gapT > 0) {      // calm before the next wave of the same night
      this.gapT -= dt;
      if (this.gapT <= 0) {
        this.gapT = 0; this.subWave++; this.waveTime = 0;
        this.spawnQueue = this.makeWave(this.wave + 1, this.subScale(this.subWave), this.subWave === this.subWaves);
        this.waveTotal = this.spawnQueue.length;
        this.emit('subWave', { n: this.wave + 1, sub: this.subWave, subs: this.subWaves, count: this.spawnQueue.length });
      }
    }
    if (this.phase === 'wave' && !this.spawnQueue.length && !this.enemies.length && this.gapT <= 0 && this.subWave < this.subWaves) {
      this.gapT = SUB_GAP; this.emit('subClear', { sub: this.subWave, subs: this.subWaves, gap: SUB_GAP });
    }
    if (this.flood && this.flood.phase === 'stay' && this.phase === 'wave' && !this.spawnQueue.length && !this.enemies.length && this.gapT <= 0 && !this.raid && !this.robTornados.length && this.subWave >= this.subWaves) this.flood.phase = 'drain';   // the night is done: now the water drains away
    if (this.phase === 'wave' && !this.spawnQueue.length && !this.enemies.length && this.gapT <= 0 && !this.raid && !this.robTornados.length && !this.flood) {
      if (this.custom) { this.phase = 'won'; this.emit('customWin', { boss: this.custom }); return; }   // custom battle: one night, one try: the fight is over
      if (this.sandbox) { this.phase = 'prep'; this.emit('newDay', { n: this.wave + 1 }); return; }   // dev sandbox: the night just ends, the day counter stays put
      this.wave++;
      const bonus = Math.round((20 + this.wave * 4) * 1.05) * (this.perma.includes('p_nightshift') ? 2 : 1);
      let pay = bonus;
      if (this.perma.includes('p_killpay')) pay += (this.nightKills || 0) * KILL_SWELDO_PESO / PESO;   // Kill Sweldo
      this.cash += pay;
      this.emit('waveClear', { bonus: pay });
      this.phase = 'restock'; this.rollChoices(); this.emit('restock', {});
    }
  }

  // ---------- Akyat Bahay ----------
  // a free spot inside the store (not next to the register) for the rope to drop him on; if everything is built over, any tile will do (he climbs)
  akyatDrop() {
    const free = [], any = [];
    for (let x = 1; x < COLS - 1; x++) for (let y = 1; y < ROWS - 1; y++) {
      if (this.reserved(x, y) || this.isTill(x, y) || this.blocked[idx(x, y)] === 1) continue;
      (this.blocked[idx(x, y)] === 0 ? free : any).push([x, y]);
    }
    let pool = free.length ? free : any;
    const far = pool.filter(([x, y]) => this.tills.every(t => Math.hypot(t.x - x, t.y - y) >= 3)); if (far.length) pool = far;
    return pool.length ? pool[Math.floor(this.rng() * pool.length)] : [Math.floor(COLS / 2), Math.floor(ROWS / 2)];
  }
  // next tile on the way to the register. Shelves and machines do NOT block him (only hard walls do): he walks right over them
  akNext(cx, cy) {
    const B = this.blocked, D = new Int16Array(COLS * ROWS).fill(-1), q = [];
    for (const t of this.tills) { D[idx(t.x, t.y)] = 0; q.push([t.x, t.y]); }
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h], d = D[idx(x, y)];
      for (const [ox, oy] of NB) { const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue; const j = idx(nx, ny); if (D[j] >= 0 || B[j] === 1) continue; D[j] = d + 1; q.push([nx, ny]); }
    }
    let best = null, bd = D[idx(cx, cy)] >= 0 ? D[idx(cx, cy)] : 1e9;
    for (const [ox, oy] of NB) { const nx = cx + ox, ny = cy + oy; if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue; const d = D[idx(nx, ny)]; if (d >= 0 && d < bd) { bd = d; best = [nx, ny]; } }
    return best;
  }
  akyatStep(e, dt) {
    const A = e.ak || (e.ak = { st: 'walk', t: 0 });
    if (A.st === 'rope') {   // sliding down the rope: nobody can shoot him until his boots touch the floor (towers skip anything with fall > 0)
      A.t += dt; const k = Math.min(1, A.t / AK_DROP);
      e.fall = AK_H * (1 - k) * (1 - k);
      if (k >= 1) { e.fall = 0; A.st = 'walk'; e.tx = e.x; e.ty = e.y; this.emit('akyatLand', { x: e.x, y: e.y, enemy: e }); }
      return;
    }
    const B = this.blocked, here = idx(Math.max(0, Math.min(COLS - 1, Math.round(e.x))), Math.max(0, Math.min(ROWS - 1, Math.round(e.y))));
    const hh = B[here] === 3 ? 1.1 : B[here] === 2 ? 0.8 : 0;   // standing on a shelf / a machine: lifted onto its top
    e.lift = (e.lift || 0) + (hh - (e.lift || 0)) * Math.min(1, dt * 9);
    e.flee = 0;   // nothing scares him off
    let move = e.speed * (e.slow > 0 ? 1 - e.slowF : 1) * dt, guard = 0;
    while (move > 0 && guard++ < 4) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
      if (d > move) { e.x += dx / d * move; e.y += dy / d * move; e.angle = Math.atan2(dx, dy); return; }
      e.x = e.tx; e.y = e.ty; move -= d;
      if (this.isTill(e.tx, e.ty)) { e.dead = true; this.lives -= e.steal; this.emit('leak', { enemy: e }); return; }   // reached the register
      const nx = this.akNext(e.tx, e.ty);
      if (!nx) return;
      e.tx = nx[0]; e.ty = nx[1];
    }
  }

  moveEnemy(e, dt) {
    // status
    e.flooded = this.flood ? this.inFlood(e) : false;   // standing in the flood water: pushed along by the current
    if (e.flash > 0) e.flash -= dt;
    if (e.burn > 0) { e.burn -= dt; e.hp -= e.burnDps * dt; if (e.hp <= 0) { this.kill(e); return; } }
    if (e.soak > 0) { e.soak -= dt; e.hp -= e.soakDps * dt; if (e.hp <= 0) { this.kill(e); return; } }   // cola keeps soaking
    this.applyKnock(e, dt);
    if (e.slow > 0) e.slow -= dt;
    if (e.flee > 0) e.flee -= dt;
    if (e.boss && !e.enraged && e.hp > 0 && e.hp <= e.maxhp * RAGE_HP) { e.enraged = true; e.speed *= RAGE_SPEED; e.abCd = Math.min(e.abCd, 1); this.emit('rage', { enemy: e }); }
    const rg = e.enraged ? RAGE_RATE : 1;   // phase 2: attacks and wind-ups run faster
    if (e.abCd > 0) e.abCd -= dt * rg;
    if (e.swing > 0) e.swing -= dt;
    if (e.hop) {   // a rider jumping off the motorbike
      const H = e.hop; H.t -= dt; const k = 1 - Math.max(0, H.t) / H.max;
      e.x = H.sx + (e.tx - H.sx) * k; e.y = H.sy + (e.ty - H.sy) * k; e.air = Math.sin(k * Math.PI);
      if (H.t <= 0) { e.hop = null; e.air = 0; e.x = e.tx; e.y = e.ty; }
      return;
    }
    if (e.ent) { this.entranceStep(e, dt); return; }   // boss entrance move: nothing else happens until it is over
    if (e.moto) { this.motoStep(e, dt); return; }
    if (e.rampage) { this.rampageStep(e, dt); return; }   // robber incident: nothing stops him (stun, slow, blocked tiles)
    if (e.bk === 'akyat' && e.ak && e.ak.st === 'rope') { this.akyatStep(e, dt); return; }   // still sliding down the rope
    if (e.stun > 0) { e.stun -= dt; return; }
    // traps
    for (const tr of this.traps) {
      if (e.bk !== 'motoduo' && tr.uses > 0 && !(e.lift > 0.3) && !e.slipped.has(tr.id) && Math.hypot(e.x - tr.x, e.y - tr.y) < 0.5) {
        e.slipped.add(tr.id); tr.uses--; e.stun = 0.8 + this.mods.mopStun;
        e.dash = null; e.wind = 0; e.pending = null;
        this.emit('slip', { enemy: e, trap: tr });
        this.damage(e, 5 * this.mods.globalDmg, true);
        if (tr.uses <= 0) { this.traps = this.traps.filter(x => x !== tr); this.emit('trapGone', { trap: tr }); }
        return;
      }
    }
    if (e.bk === 'akyat') { this.akyatStep(e, dt); return; }
    if (e.bk && this.bossAct(e, dt)) return;
    if (e.wind > 0) { e.wind -= dt * rg; if (e.wind <= 0) this.doTrick(e); return; }   // winding up a bomb throw / dash
    if (e.dash) { this.dashStep(e, dt); return; }
    const wasPush = e.pushing; e.pushing = null; if (!wasPush) e.gunFor = null;
    const fleeing = e.flee > 0;
    let move = e.speed * (e.slow > 0 ? 1 - e.slowF : 1) * (fleeing ? 1.45 : 1) * (e.flooded && !fleeing ? 1 + FLOOD_BOOST : 1) * dt;
    if (e.apr && e.apr.length) {   // still on the sidewalk: walk to the spot in front of the door, then straight in
      const a = e.apr[0], ax = a.x - e.x, ay = a.y - e.y, ad = Math.hypot(ax, ay);
      if (ad > move) { e.x += ax / ad * move; e.y += ay / ad * move; e.angle = Math.atan2(ax, ay); return; }
      e.x = a.x; e.y = a.y; e.apr.shift(); return;
    }
    let guard = 0;
    while (move > 0 && guard++ < 4) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
      if (d > move) { e.x += dx / d * move; e.y += dy / d * move; e.angle = Math.atan2(dx, dy); return; }
      e.x = e.tx; e.y = e.ty; move -= d;
      const cx = e.tx, cy = e.ty;
      if (this.isTill(cx, cy)) { // reached the register
        e.dead = true; this.lives -= e.steal;
        this.emit('leak', { enemy: e }); return;
      }
      if (!fleeing && e.abCd <= 0 && !this.reserved(cx, cy) && this.startTrick(e)) return;
      let best = null, bd = fleeing ? -1 : 1e9;
      const fld = fleeing || !this.flows ? this.dist : (this.flows[e.route] || this.dist);
      const here = fld[idx(cx, cy)];
      for (const [ox, oy] of NB) {
        const nx = cx + ox, ny = cy + oy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const j = idx(nx, ny), dd = fld[j];
        if (dd < 0 || this.blocked[j] === 1 || this.blocked[j] === 2) continue;
        if (fleeing) { if (this.blocked[j] === 0 && dd > here && dd > bd) { bd = dd; best = [nx, ny]; } }   // panic: run AWAY from the register
        else if (dd < bd) { bd = dd; best = [nx, ny]; }
      }
      if (!best) {   // cornered panic -> calm down; no way to the register at all -> go for the nearest item
        if (fleeing) { e.flee = 0; continue; }
        if (this.noPathAct(e, cx, cy, dt) === 'move') continue;
        return;
      }
      const sh = this.blocked[idx(best[0], best[1])] === 3 ? this.shelfAt(best[0], best[1]) : null;
      if (sh && e.bk === 'gunslinger') { this.gunslingerBlast(e, sh, dt); return; }   // he doesn't shove: he shoots it
      if (sh) {   // nowhere else to go: shove the shelf until it breaks
        e.pushing = sh; e.angle = Math.atan2(best[0] - cx, best[1] - cy);
        sh.hp -= e.push * dt; sh.hit = 0.12;
        e.pushT += dt; if (e.pushT > 0.3) { e.pushT = 0; this.emit('push', { shelf: sh, enemy: e }); }
        if (sh.hp <= 0) this.breakShelf(sh);
        return;
      }
      e.tx = best[0]; e.ty = best[1];
    }
  }

  // No route to the register (machines wall it off, or the burglar got shoved into a pocket): walk to the nearest
  // shelf / machine over free floor and wreck it. Returns 'move' (next tile chosen), 'attack' or 'none'.
  noPathAct(e, cx, cy, dt) {
    const B = this.blocked;
    const itemAt = (x, y) => (x >= 0 && y >= 0 && x < COLS && y < ROWS && (B[idx(x, y)] === 2 || B[idx(x, y)] === 3)) ? [x, y] : null;
    let tgt = e.np && itemAt(e.np[0], e.np[1]) && Math.abs(e.np[0] - cx) + Math.abs(e.np[1] - cy) === 1 ? e.np : null;
    if (!tgt) {
      e.np = null;
      const prev = new Int16Array(COLS * ROWS).fill(-2), s0 = idx(cx, cy); prev[s0] = -1;
      const q = [s0];
      for (let h = 0; h < q.length && !tgt; h++) {
        const i = q[h], x = i % COLS, y = (i / COLS) | 0;
        for (const [dx, dy] of NB) { const it = itemAt(x + dx, y + dy); if (it) { tgt = it; e.npStand = i; break; } }
        if (tgt) break;
        for (const [dx, dy] of NB) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
          const j = idx(nx, ny); if (prev[j] !== -2 || B[j] !== 0) continue;
          prev[j] = i; q.push(j);
        }
      }
      if (!tgt) return 'none';
      if (e.npStand !== s0) {   // walk toward the stand-by tile first
        let k = e.npStand; while (prev[k] !== s0 && prev[k] >= 0) k = prev[k];
        e.tx = k % COLS; e.ty = (k / COLS) | 0; return 'move';
      }
      e.np = tgt;
    }
    e.angle = Math.atan2(tgt[0] - cx, tgt[1] - cy);
    const sh = B[idx(tgt[0], tgt[1])] === 3 ? this.shelfAt(tgt[0], tgt[1]) : null;
    if (sh) {
      if (e.bk === 'gunslinger') { this.gunslingerBlast(e, sh, dt); return 'attack'; }
      e.pushing = sh; sh.hp -= e.push * dt; sh.hit = 0.12;
      e.pushT += dt; if (e.pushT > 0.3) { e.pushT = 0; this.emit('push', { shelf: sh, enemy: e }); }
      if (sh.hp <= 0) { this.breakShelf(sh); e.np = null; }
    } else {
      const t = this.towerAt(tgt[0], tgt[1]);
      if (!t || t.kind !== 'tower') { e.np = null; return 'none'; }
      e.npAcc = (e.npAcc || 0) + dt;
      if (e.npAcc >= 0.4) { e.npAcc = 0; this.hurtTower(t, Math.max(3, e.push * 0.4 * 0.8)); }
      if (t.broken === 'destroyed') e.np = null;
    }
    return 'attack';
  }

  // ================= RAIDS =================
  // A raid runs before the night's normal burglars (this.raid). Everything it spawns carries e.raid = true.
  //   moto      10 motor bandits ride in one after another
  //   fire      a molotov robber throws at the door, then a wave of fire sweeps over the whole store tile by tile
  //   tornado   a tornado of 20 robbers wanders around; after it hits 3-5 items it bursts and scatters the robbers
  //   incident  10 bat robbers each pick a direction and smash whatever is in the way until they die
  //   flood     a flash flood rolls in from the street; 24 robbers wade in and the current pushes them (1 + FLOOD_BOOST)x as fast, until they are all down
  startRaid(kind) {
    const sp = this.activeSpawns, door = () => sp[Math.floor(this.rng() * sp.length)];
    const R = this.raid = { kind, t: 0, age: 0, queue: [], fire: null, starter: null };
    if (kind === 'moto') for (let i = 0; i < RAID_MOTOS; i++) R.queue.push({ type: 'moto', t: 1 + i * RAID_MOTO_GAP, spawn: door() });
    else if (kind === 'incident') for (let i = 0; i < RAID_BATS; i++) R.queue.push({ type: 'bat', t: 1 + i * RAID_BAT_GAP, spawn: door(), rampage: true });
    else if (kind === 'fire') R.queue.push({ type: 'molotov', t: 1, spawn: door(), starter: true });
    else if (kind === 'flood') {
      for (let i = 0; i < RAID_FLOOD_ROBBERS; i++) R.queue.push({ type: this.floodRobber(), t: 2.5 + i * RAID_FLOOD_GAP, spawn: door() });
      const horiz = this.doorSide === 'bottom', lenAx = horiz ? ROWS : COLS, wid = horiz ? COLS : ROWS;
      this.flood = { phase: 'flow', t: 0, front: -4.2, end: lenAx + 0.8 + FLOOD_LAG * (wid / 2 + 1), level: 1, moving: true, entered: false };
    }
    else R.queue.push({ tornado: true, t: 1.2, spawn: door() });
    this.waveTotal += kind === 'moto' ? RAID_MOTOS : kind === 'flood' ? RAID_FLOOD_ROBBERS : kind === 'incident' ? RAID_BATS : kind === 'tornado' ? RAID_TORNADO_ROBBERS : 1;
    this.emit('raidStart', { kind, info: RAID_INFO[kind] });
    if (kind === 'flood') this.emit('floodStart', {});
  }
  stepRaid(dt) {
    const R = this.raid; R.t += dt; R.age += dt;
    while (R.queue.length && R.queue[0].t <= R.t) {
      const q = R.queue.shift();
      if (q.tornado) { this.spawnRobTornado(q.spawn); continue; }
      const e = this.spawnEnemy(q.type, q.spawn); e.raid = true;
      if (q.rampage) { e.rampage = { dx: 0, dy: 0, hitT: 0 }; e.noSlow = true; }
      if (q.starter) {   // stands on the sidewalk outside the door, winds up and throws; the fire wave starts from that door
        e.apr = []; e.raidDoor = q.spawn; e.angle = Math.atan2(q.spawn.x - e.x, q.spawn.y - e.y);
        e.pending = { kind: 'raidfire' }; e.wind = 1.4; R.starter = e;
      }
    }
    if (R.kind === 'fire' && !R.fire && R.starter && R.starter.dead) this.beginFireWave(R.starter.raidDoor);   // stopped before he could throw: it starts anyway
    if (R.fire) this.stepRaidFire(dt, R);
    const spawned = !R.queue.length, left = this.enemies.some(e => !e.dead && e.raid);
    const done = R.kind === 'moto' ? spawned && !left
      : R.kind === 'fire' ? !!(R.fire && R.fire.done)
      : R.kind === 'tornado' ? spawned && !this.robTornados.length && !left
      : R.kind === 'flood' ? spawned && !left
      : spawned;   // incident: the raid is "over" once all the bats are in; the night's burglars then join them
    if (done || R.age > RAID_HOLD_MAX) { this.raid = null; if (this.flood && this.flood.phase === 'flow') this.flood.phase = 'stay'; this.emit('raidEnd', { kind: R.kind }); }   // flood: the current stops with the raid, but the water STAYS until the night is done (then it drains, see step)
  }
  // ----- flood control: a flash flood from the street. Robbers standing in the water are pushed along by the current (see moveEnemy) -----
  floodRobber() {
    const day = this.wave + 1;
    for (let i = 0; i < 12; i++) { const t = this.pickRobber(day); if (t !== 'moto' && t !== 'akyat') return t; }
    return 'sneak';
  }
  inFlood(e) {
    const F = this.flood;
    if (!F || F.phase !== 'flow' || e.dead || e.moto || e.rampage || e.hop || e.ent || e.air > 0 || e.fall > 0 || e.lift > 0) return false;
    return floodDepth(this, e.x, e.y) <= F.front;
  }
  stepFlood(dt) {
    const F = this.flood; if (!F) return;
    F.t += dt;
    if (F.phase === 'drain') { F.moving = false; F.level -= dt / FLOOD_DRAIN; if (F.level <= 0) { this.flood = null; this.emit('floodEnd', {}); } return; }
    if (F.front < F.end) {
      F.front += FLOOD_FRONT_SPEED * dt; F.moving = true;
      if (!F.entered && F.front >= -0.6) { F.entered = true; const s = this.spawns[0]; this.emit('floodSurge', { x: s.x, y: s.y }); }
    } else F.moving = false;
  }
  // ----- fire incident -----
  startRaidFire(e) { const d = e.raidDoor; if (!d) return; this.throwMolotov(e, d.x, d.y); this.beginFireWave(d); }
  beginFireWave(door) {
    const R = this.raid; if (!R || R.fire) return;
    const cells = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { if (this.reserved(x, y)) continue; cells.push({ x, y, d: Math.abs(x - door.x) + Math.abs(y - door.y) + this.rng() * 0.8 }); }
    cells.sort((a, b) => a.d - b.d);
    R.fire = { t: -0.6, i: 0, cells, done: false };   // the first tiles catch fire when the bottle lands
    this.emit('summon', { x: door.x, y: door.y, label: '🔥 IGNITION!' });
  }
  stepRaidFire(dt, R) {
    const F = R.fire; F.t += dt;
    while (F.i < F.cells.length && F.cells[F.i].d * RAID_FIRE_STEP <= F.t) {   // ring after ring, away from the door
      const c = F.cells[F.i++];
      this.fires.push({ id: this.nextId++, x: c.x, y: c.y, r: 0.5, half: 0.5, size: 1, foe: true, fueled: false, raid: true, mul: RAID_FIRE_MUL, t: RAID_FIRE_TIME, max: RAID_FIRE_TIME, dps: 0, tick: 0 });
    }
    if (F.i >= F.cells.length) F.done = true;
  }
  // ----- robber incident: a rampaging bat walks in a straight line, picks a new random direction at a wall, and smashes everything in the way -----
  rampageCell(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || this.reserved(x, y)) return 'wall';
    const b = this.blocked[idx(x, y)];
    return b === 1 ? 'wall' : (b === 2 || b === 3) ? 'item' : 'free';
  }
  rampagePick(e) {
    const R = e.rampage, cx = e.tx, cy = e.ty;
    const all = NB.filter(([dx, dy]) => this.rampageCell(cx + dx, cy + dy) !== 'wall');
    const fwd = all.filter(([dx, dy]) => !((R.dx || R.dy) && dx === -R.dx && dy === -R.dy));   // not straight back where he came from
    const pool = fwd.length ? fwd : all;
    if (!pool.length) { R.dx = R.dy = 0; return; }
    const p = pool[Math.floor(this.rng() * pool.length)]; R.dx = p[0]; R.dy = p[1];
  }
  rampageStep(e, dt) {
    const R = e.rampage;
    e.stun = 0; e.slow = 0; e.wind = 0; e.pending = null; e.dash = null; e.flee = 0; e.pushing = null;   // immune to everything that would stop a normal robber
    if (e.apr && e.apr.length) {   // along the sidewalk to the door first
      const a = e.apr[0], ax = a.x - e.x, ay = a.y - e.y, ad = Math.hypot(ax, ay), mv = e.speed * dt;
      if (ad > mv) { e.x += ax / ad * mv; e.y += ay / ad * mv; e.angle = Math.atan2(ax, ay); return; }
      e.x = a.x; e.y = a.y; e.apr.shift(); return;
    }
    let move = e.speed * RAMPAGE_SPEED * dt, guard = 0;
    while (move > 0 && guard++ < 4) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
      if (d > move) { e.x += dx / d * move; e.y += dy / d * move; e.angle = Math.atan2(dx, dy); return; }
      e.x = e.tx; e.y = e.ty; move -= d;
      if (!R.dx && !R.dy) this.rampagePick(e);
      let k = this.rampageCell(e.tx + R.dx, e.ty + R.dy);
      if (k === 'wall') { this.rampagePick(e); k = this.rampageCell(e.tx + R.dx, e.ty + R.dy); if (k === 'wall') return; }
      const nx = e.tx + R.dx, ny = e.ty + R.dy;
      if (k === 'free') { e.tx = nx; e.ty = ny; continue; }
      // an item stands in the way: he does not go round it, he smashes it
      e.angle = Math.atan2(R.dx, R.dy);
      R.hitT -= dt;
      if (R.hitT <= 0) {
        R.hitT = RAMPAGE_HIT; e.swing = 0.3;
        const dmg = RAMPAGE_DMG * (1 + 0.12 * (e.tier || 0)), t0 = this.towerAt(nx, ny), tw = t0 && t0.kind === 'tower' ? t0 : null, sh = tw ? null : this.shelfAt(nx, ny);
        if (tw) { if (tw.broken) { tw.hp = 0; tw.broken = null; this.breakTower(tw, 'destroyed'); } else this.hurtTower(tw, dmg); }
        else if (sh) { sh.hp -= dmg; sh.hit = 0.25; if (sh.hp <= 0) this.breakShelf(sh); }
        else { e.tx = nx; e.ty = ny; return; }   // nothing there after all
        this.emit('smash', { enemy: e, x: nx, y: ny, kind: tw ? 2 : 3 });
      }
      return;
    }
  }
  // ----- robber tornado -----
  pickRobber(n) {
    const pool = []; for (const [t, d] of Object.entries(ROBBER_INTRO)) if (n >= d) pool.push([t, t === 'sneak' ? 1 : Math.min(1, 0.25 + 0.15 * (n - d))]);
    let r = this.rng() * pool.reduce((a, p) => a + p[1], 0); for (const [t, w] of pool) { r -= w; if (r <= 0) return t; }
    return 'sneak';
  }
  spawnRobTornado(s) {
    const tn = { id: this.nextId++, x: s.x, y: s.y, t: RTORN_TIME, max: RTORN_TIME, r: 1.0, hits: 0, need: this.rint(RTORN_HITS_MIN, RTORN_HITS_MAX), dx: -s.ox, dy: -s.oy, wt: 1.1, cd: new Map(), door: s, n: RAID_TORNADO_ROBBERS, inside: false, gone: false };
    this.robTornados.push(tn);
    this.emit('summon', { x: s.x, y: s.y, label: '🌪️ ROBBER TORNADO!' });
  }
  stepRobTornados(dt) {
    if (!this.robTornados.length) return;
    const B = this.roamBounds();
    for (const tn of this.robTornados) {
      tn.t -= dt; tn.wt -= dt;
      for (const [k, v] of tn.cd) { if (v - dt <= 0) tn.cd.delete(k); else tn.cd.set(k, v - dt); }
      const items = [...this.towers.filter(t => t.kind === 'tower' && !t.broken), ...this.shelves];
      if (tn.wt <= 0) {   // omni-directional: a fresh heading at ANY angle every second or so, often aimed at some item
        tn.wt = 0.7 + this.rng() * 0.9;
        let a = this.rng() * Math.PI * 2;
        if (items.length && this.rng() < 0.6) { const it = items[Math.floor(this.rng() * items.length)]; a = Math.atan2(it.y - tn.y, it.x - tn.x) + (this.rng() - 0.5) * 0.5; }
        tn.dx = Math.cos(a); tn.dy = Math.sin(a);
      }
      let nx = tn.x + tn.dx * RTORN_SPEED * dt, ny = tn.y + tn.dy * RTORN_SPEED * dt;
      if (!tn.inside) { if (nx >= B.x0 && nx <= B.x1 && ny >= B.y0 && ny <= B.y1) tn.inside = true; }   // it comes in through the door first
      else {
        if (nx < B.x0 || nx > B.x1) { tn.dx = -tn.dx; nx = Math.max(B.x0, Math.min(B.x1, nx)); }
        if (ny < B.y0 || ny > B.y1) { tn.dy = -tn.dy; ny = Math.max(B.y0, Math.min(B.y1, ny)); }
      }
      tn.x = nx; tn.y = ny;
      if (tn.inside) for (const it of items) {
        if (tn.hits >= tn.need) break;
        const d = it.kind === 'tower' ? Math.hypot(it.x - tn.x, it.y - tn.y) : this.shelfNear(it, tn.x, tn.y);
        if (d > tn.r || tn.cd.has(it.id)) continue;
        tn.cd.set(it.id, 1.5); tn.hits++;
        const dmg = RTORN_DMG * (1 + 0.1 * this.tier);
        if (it.kind === 'tower') this.hurtTower(it, dmg); else { it.hp -= dmg; it.hit = 0.3; if (it.hp <= 0) this.breakShelf(it); }
        this.emit('robTornadoHit', { x: tn.x, y: tn.y, hits: tn.hits, need: tn.need });
      }
      if (tn.hits >= tn.need || tn.t <= 0) this.burstRobTornado(tn);
    }
    this.robTornados = this.robTornados.filter(t => !t.gone);
  }
  burstRobTornado(tn) {   // the tornado breaks up: its robbers are thrown all over the room
    tn.gone = true;
    const ok = (x, y) => !this.reserved(x, y) && this.blocked[idx(x, y)] === 0 && !this.isTill(x, y);
    const near = [], far = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (ok(x, y)) (Math.hypot(x - tn.x, y - tn.y) <= 5 ? near : far).push([x, y]);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const cand = shuffle(near).concat(shuffle(far)), day = this.wave + 1;
    for (let i = 0; i < tn.n; i++) {
      const c = cand.length ? cand[i % cand.length] : [Math.round(tn.x), Math.round(tn.y)];
      const e = this.spawnEnemy(this.pickRobber(day), tn.door, { x: tn.x, y: tn.y, tx: c[0], ty: c[1], hop: true });
      e.raid = true;
    }
    this.emit('robTornadoBurst', { x: tn.x, y: tn.y });
  }

  // ---------- Restock (upgrade pick after each night) ----------
  rollChoices() {
    const n = 3 + (this.meta.choice || 0) + (this.mods.choiceBonus || 0);
    const permaDay = isPermaDay(this.wave);   // this.wave = the night that was just cleared: if it had a boss, the boss is down and a permanent card is on offer
    const day = this.wave + 1;
    const permaPool = PERMA.filter(u => !this.perma.includes(u.id));
    const out = [];
    if (permaDay && permaPool.length) {
      while (out.length < n && permaPool.length) out.push(permaPool.splice(Math.floor(this.rng() * permaPool.length), 1)[0]);
    } else {
      const pool = UPGRADES.filter(u => (u.from || 1) <= day && (!u.avail || u.avail(this)));
      const W = rarityWeights(day), tot = RARITIES.reduce((a, r) => a + W[r], 0);
      const rollRarity = () => { let r = this.rng() * tot; for (const k of RARITIES) { r -= W[k]; if (r <= 0) return k; } return 'common'; };
      while (out.length < n && pool.length) out.push(makeCard(pool.splice(Math.floor(this.rng() * pool.length), 1)[0], rollRarity()));
    }
    this.choices = out;
  }
  // ---------- Bonus cards (bought with cash before opening the store) ----------
  canOpenBonus(kind) {
    const B = BONUS_CARDS[kind]; if (!B) return { ok: false, reason: '' };
    if (this.phase !== 'prep') return { ok: false, reason: 'Only before you open the store' };
    if (!this.sandbox && this.cash * PESO < B.peso) return { ok: false, reason: 'Not enough cash' };
    if (kind === 'kinsenas' && !PERMA.some(u => !this.perma.includes(u.id))) return { ok: false, reason: 'You already own every Kinsenas card' };
    return { ok: true, reason: '' };
  }
  openBonus(kind) {
    if (!this.canOpenBonus(kind).ok) return null;
    const B = BONUS_CARDS[kind], got = [];
    if (kind === 'kinsenas') {
      const pool = PERMA.filter(u => !this.perma.includes(u.id));
      while (got.length < B.n && pool.length) { const u = pool.splice(Math.floor(this.rng() * pool.length), 1)[0]; u.apply(this); this.perma.push(u.id); got.push(u); }
    } else {
      const day = this.wave + 1, W = rarityWeights(day), tot = RARITIES.reduce((a, r) => a + W[r], 0);
      const rollRarity = () => { let r = this.rng() * tot; for (const k of RARITIES) { r -= W[k]; if (r <= 0) return k; } return 'common'; };
      const pool = UPGRADES.filter(u => (u.from || 1) <= day && (!u.avail || u.avail(this)));
      if (!pool.length) return null;
      let bag = [];
      for (let i = 0; i < B.n; i++) {
        if (!bag.length) bag = [...pool];   // no repeats until every card has been drawn once
        const card = makeCard(bag.splice(Math.floor(this.rng() * bag.length), 1)[0], rollRarity());
        card.apply(this); got.push(card);
      }
    }
    if (!this.sandbox) this.cash -= B.peso / PESO;
    this.emit('bonusCards', { kind, cards: got });
    return got;
  }
  // sandbox: open the card draw on demand. kind = 'random' | a rarity | 'all' (one of each rarity) | 'perma'
  testChoices(kind) {
    const n = 3 + (this.meta.choice || 0) + (this.mods.choiceBonus || 0);
    const take = (arr, k) => { arr = [...arr]; const o = []; while (o.length < k && arr.length) o.push(arr.splice(Math.floor(this.rng() * arr.length), 1)[0]); return o; };
    if (kind === 'perma') this.choices = take(PERMA, n);
    else if (kind === 'all') this.choices = take(UPGRADES, RARITIES.length).map((d, i) => makeCard(d, RARITIES[i]));
    else if (RARITIES.includes(kind)) this.choices = take(UPGRADES, n).map(d => makeCard(d, kind));
    else this.rollChoices();
    this.phase = 'restock'; return true;
  }
  // permanent cards that act when a new day begins
  permaDayStart() {
    if (this.perma.includes('p_13th')) { const c = 1500 / PESO; this.cash += c; this.emit('perma', { id: 'p_13th', cash: c }); }
    if (this.perma.includes('p_greed')) { const c = 10 * nShelves(this); if (c > 0) { this.cash += c; this.emit('perma', { id: 'p_greed', cash: c }); } }
    if (this.perma.includes('p_inspect')) {
      for (const t of this.towers) if (t.kind === 'tower') { t.wear = 0; t.hp = t.maxhp; t.warned = false; t.broken = null; }
      for (const sh of this.shelves) sh.hp = sh.maxhp;
    }
  }
  reroll() { if (this.phase !== 'restock' || this.rerolls <= 0) return false; this.rerolls--; this.rollChoices(); return true; }
  pickUpgrade(id) {
    if (this.phase !== 'restock') return false;
    const u = this.choices.find(c => c.id === id); if (!u) return false;
    u.apply(this); this.phase = 'prep'; this.choices = [];
    if (u.perma) this.perma.push(u.id);
    this.permaDayStart();
    this.emit('newDay', { n: this.wave + 1 });
    return true;
  }

  // ---------- Save / restore ----------
  // A snapshot is the store between days: layout, machines, cash, upgrades. Customers and burglars are never part of it.
  snapshot() {
    const c = o => JSON.parse(JSON.stringify(o));
    return c({
      v: 3, seed: this.seed, rng: this.rng.get(), room: this.room, permit: this.permit, wave: this.wave, cash: this.cash, lives: this.lives, maxLives: this.maxLives,
      kills: this.kills, served: this.served, sales: this.sales, paidOut: this.paidOut, rerolls: this.rerolls, unlocked: [...this.unlocked],
      mods: this.mods, perma: this.perma, nextId: this.nextId, phase: this.phase === 'restock' ? 'restock' : 'prep', choices: this.choices.map(cardKey),
      counterSide: this.counterSide, doorSide: this.doorSide, counterPos: this.counterPos, tills: this.tills, spawns: this.spawns,
      shelves: this.shelves.filter(s => s.ttl === undefined), towers: this.towers, traps: this.traps,
    });
  }
  restore(s, o = {}) {
    if (s.v !== 3) throw new Error('old save');   // saves from older layouts can't be loaded
    const c = x => JSON.parse(JSON.stringify(x));
    this.room = s.room; setRoom(s.room);
    this.permit = s.permit ?? (s.room ? PERMIT_FOR_RENO[s.room - 1] : 1);   // older saves: just enough permit for the size they already have
    if (!o.retry) { this.seed = s.seed; this.rng = mulberry32(s.seed); this.rng.set(s.rng); this.paidOut = s.paidOut; }
    this.wave = s.wave; this.cash = s.cash; this.maxLives = 1; this.lives = Math.min(1, s.lives);   // older saves had a stack of Till: it is one life now
    this.kills = s.kills; this.served = s.served; this.sales = s.sales; this.rerolls = s.rerolls;
    this.unlocked = new Set(s.unlocked); this.mods = c(s.mods); this.perma = c(s.perma || []); this.nextId = Math.max(this.nextId, s.nextId);
    {   // saves made before the Bubblegum / Cola / ATM machines don't have their modifiers yet
      const m = this.mods, one = { cans: 1, sauce: 1, soda: 1, micro: 1, hotdog: 1, fridge: 1, gum: 1, cola: 1, atm: 1, water: 1, donut: 1, cereal: 1, tissue: 1, coffee: 1, noodle: 1, eggtray: 1, bread: 1, glasses: 1, choco: 1, fan: 1 };
      m.dmg = { ...one, ...m.dmg }; m.rate = { ...one, ...m.rate };
      for (const [k, v] of Object.entries({ gumExtra: 0, push: 1, soak: 1, swirlTime: 1, swirlDmg: 1, fruitDmg: 1, statueRate: 1, waterExtra: 0, waterR: 1, donutExtra: 0, boxLife: 0, boxHp: 1, projExtra: 0 })) if (m[k] === undefined) m[k] = v;
    }
    this.counterSide = s.counterSide; this.doorSide = s.doorSide; this.counterPos = s.counterPos; this.tills = c(s.tills); this.spawns = c(s.spawns);
    this.shelves = c(s.shelves); this.towers = c(s.towers); this.traps = c(s.traps);
    this.blocked = new Uint8Array(COLS * ROWS);
    for (const sh of this.shelves) for (const [cx, cy] of this.cellsOf(sh)) this.blocked[idx(cx, cy)] = 3;
    for (const t of this.towers) this.blocked[idx(t.x, t.y)] = 2;
    this.enemies = []; this.projectiles = []; this.fires = []; this.bombs = []; this.smokes = []; this.ice = []; this.zones = []; this.swirls = []; this.skills = []; this.fruits = []; this.donuts = []; this.flyDoors = []; this.rolls = []; this.spikes = []; this.eggs = []; this.noodleCups = []; this.tornados = []; this.customers = []; this.walkers = [];
    this.spawnQueue = []; this.gapT = 0; this.subWave = 1; this.subWaves = 1; this.dayQueue = []; this.waveTime = 0; this.dayTime = 0; this.waveTotal = 0; this.nightIn = 0; this.raid = null; this.flood = null; this.robTornados = [];
    this.phase = s.phase; this.daySnap = null;
    this.choices = (s.choices || []).map(k => { const [id, r] = String(k).split(':'); const p = PERMA.find(u => u.id === id); if (p) return p; const d = UPGRADES.find(u => u.id === id); return d ? makeCard(d, RARITY_MUL[r] ? r : 'uncommon') : null; }).filter(Boolean);
    this.refreshPaths();
  }

  // ---------- Losing: roll the day back ----------
  // The store goes back to exactly how it was when you opened that day: same layout, same machines, same cash
  // (money earned from customers and burglars that day is gone). Upgrades and the banked paycheck stay.
  retryDay() {
    if (this.phase !== 'lost') return false;
    if (this.daySnap) this.restore(this.daySnap, { retry: true });
    else {
      this.enemies = []; this.projectiles = []; this.fires = []; this.bombs = []; this.smokes = []; this.ice = []; this.zones = []; this.swirls = []; this.skills = []; this.fruits = []; this.donuts = []; this.flyDoors = []; this.rolls = []; this.spikes = []; this.eggs = []; this.noodleCups = []; this.tornados = []; this.customers = []; this.walkers = [];
      this.spawnQueue = []; this.gapT = 0; this.subWave = 1; this.subWaves = 1; this.dayQueue = []; this.waveTime = 0; this.dayTime = 0; this.phase = 'prep'; this.raid = null; this.flood = null; this.robTornados = [];
    }
    this.lives = this.maxLives;
    for (const t of this.towers) { t.broken = null; t.wear = 0; t.hp = t.maxhp; t.warned = false; t.cd = 0.5; }
    for (const s of this.shelves) s.hp = s.maxhp;
    this.emit('retry', { n: this.wave + 1 });
    return true;
  }

  // ---------- Results ----------
  paycheck() {
    return this.wave * 12 + Math.floor(this.kills / 5) + Math.floor(this.served / 6);   // only ever grows, so it can be banked night by night
  }
}
