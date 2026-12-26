// Aurelia Vale world data: one seamless 6400x4800 valley, five biomes,
// twelve named landmarks, a road network, villages, and a quest chain.
export const WORLD = { w: 6400, h: 4800, seed: 20261225 };

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const LANDMARKS = [
  { id:'village', name:'Lantern Village', x:1500, y:3300, kind:'village', icon:'⌂' },
  { id:'harbor', name:'Gull Harbor', x:900, y:4300, kind:'harbor', icon:'⚓' },
  { id:'lighthouse', name:'Dawn Lighthouse', x:520, y:3950, kind:'lighthouse', icon:'✦' },
  { id:'windmill', name:'Windmill Hill', x:2300, y:2700, kind:'windmill', icon:'✿' },
  { id:'castle', name:'Aurelia Castle', x:3300, y:1500, kind:'castle', icon:'♜' },
  { id:'shrine', name:'Moon Shrine', x:4700, y:1100, kind:'shrine', icon:'☾' },
  { id:'falls', name:'Mirror Falls', x:4200, y:2400, kind:'falls', icon:'≈' },
  { id:'market', name:'Ember Market', x:3600, y:3500, kind:'market', icon:'◆' },
  { id:'ruins', name:'Sunken Ruins', x:5400, y:3000, kind:'ruins', icon:'♞' },
  { id:'peak', name:'Frostpeak', x:5600, y:700, kind:'peak', icon:'▲' },
  { id:'grove', name:'Whisper Grove', x:2000, y:1300, kind:'grove', icon:'♣' },
  { id:'bridge', name:'Willow Bridge', x:2750, y:3650, kind:'bridge', icon:'⌒' },
];

export const ROADS = [
  [[900,4300],[1500,3300],[2300,2700],[3300,1500],[4700,1100],[5600,700]],
  [[1500,3300],[2750,3650],[3600,3500],[5400,3000]],
  [[2300,2700],[2000,1300],[3300,1500]],
  [[3600,3500],[4200,2400],[4700,1100]],
  [[900,4300],[520,3950]],
];

export const QUESTS = [
  { title:'The Last Lit Flame', text:'Speak with Mira in Lantern Village', target:'village', reward:'85 coins' },
  { title:'Road of Lanterns', text:'Light the beacon at Windmill Hill', target:'windmill', reward:'Swift tonic' },
  { title:'The Castle Bell', text:'Ring the bell of Aurelia Castle', target:'castle', reward:'Royal seal' },
  { title:'Moonwater', text:'Fill the flask at Mirror Falls', target:'falls', reward:'Moon flask' },
  { title:'Shrine of Dawn', text:'Offer moonwater at the Moon Shrine', target:'shrine', reward:'Dawn blessing' },
  { title:'Frostpeak Crown', text:'Climb Frostpeak and claim the crown', target:'peak', reward:'Crown of Aurelia' },
];

export const NPCS = [
  { name:'Mira the Lantern-Keeper', x:1560, y:3220, color:'#b03a3a', line:'Follow the golden route, Wren.' },
  { name:'Sella the Herbalist', x:1700, y:3380, color:'#2e7d5b', line:'Herbs glow after rain.' },
  { name:'Ana the Stablehand', x:1400, y:3420, color:'#7a5a2e', line:'Briar is saddled for you.' },
  { name:'Old Tam the Ferryman', x:960, y:4240, color:'#33566e', line:'The tide remembers every name.' },
  { name:'Captain Yara', x:3380, y:1580, color:'#5b3a7d', line:'The castle bell has slept a year.' },
];

export const ENEMIES = [
  { id:'frost-wolf-1', kind:'wolf', name:'Frost Wolf', x:5480, y:930, hp:64, maxHp:64, dmg:9, speed:150 },
  { id:'frost-wolf-2', kind:'wolf', name:'Frost Wolf', x:5360, y:760, hp:64, maxHp:64, dmg:9, speed:142 },
  { id:'frost-wraith', kind:'wraith', name:'Frost Wraith', x:5660, y:820, hp:88, maxHp:88, dmg:13, speed:105 },
  { id:'ember-imp-1', kind:'imp', name:'Ember Imp', x:5250, y:2860, hp:52, maxHp:52, dmg:8, speed:165 },
  { id:'ember-imp-2', kind:'imp', name:'Ember Imp', x:5320, y:3040, hp:52, maxHp:52, dmg:8, speed:158 },
  { id:'ember-brute', kind:'brute', name:'Cinder Brute', x:5160, y:3080, hp:120, maxHp:120, dmg:16, speed:92 },
  { id:'grove-stag', kind:'wraith', name:'Thorn Wraith', x:2140, y:1420, hp:76, maxHp:76, dmg:11, speed:118 },
  { id:'coast-raider', kind:'imp', name:'Tide Raider', x:1040, y:4140, hp:58, maxHp:58, dmg:9, speed:150 },
];

export function biomeAt(x, y) {
  if (x < 1100 && y > 3600) return 'coast';
  if (y < 1100 && x > 4300) return 'frost';
  if (x > 4300 && y > 2600) return 'ember';
  if (x < 2600 && y < 1900) return 'grove';
  return 'vale';
}

export function buildScatter() {
  const rnd = seededRandom(WORLD.seed);
  const trees = [], rocks = [], flowers = [], houses = [];
  for (let i = 0; i < 900; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    trees.push({ x, y, s: 0.7 + rnd() * 0.9, hue: rnd() });
  }
  for (let i = 0; i < 260; i++) rocks.push({ x: rnd()*WORLD.w, y: rnd()*WORLD.h, s: 0.5+rnd() });
  for (let i = 0; i < 700; i++) flowers.push({ x: rnd()*WORLD.w, y: rnd()*WORLD.h, c: rnd() });
  const villages = [[1500,3300],[900,4300],[3600,3500],[3300,1500]];
  for (const [vx,vy] of villages)
    for (let i = 0; i < 9; i++)
      houses.push({ x: vx + (rnd()-0.5)*560, y: vy + (rnd()-0.5)*420, s: 0.8+rnd()*0.7, roof: rnd() });
  return { trees, rocks, flowers, houses };
}

export function routeTo(from, targetId) {
  const t = LANDMARKS.find(l => l.id === targetId);
  const mid = { x: (from.x + t.x)/2 + 180, y: (from.y + t.y)/2 - 140 };
  return [{x:from.x,y:from.y}, mid, {x:t.x,y:t.y}];
}
export function distanceMeters(a, b) { return Math.round(Math.hypot(a.x-b.x, a.y-b.y) / 10); }
