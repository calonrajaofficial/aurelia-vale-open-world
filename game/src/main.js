// Aurelia Vale game loop: movement on foot or horseback, quests, map, shots.
import { WORLD, LANDMARKS, QUESTS, ENEMIES, buildScatter, routeTo, distanceMeters } from './world.js';
import { drawWorld, drawPerson, drawHorse, drawRoute, drawHud, drawTitle, drawMap, drawBanner, drawEnemy, drawCombatFx } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const scatter = buildScatter();

const state = { x:1500, y:3350, hp:120, coins:85, lit:1, quest:0, riding:false, map:false, vx:0, vy:0 };
const horse = { x:1360, y:3520 };
const enemies = ENEMIES.map(e => ({...e, flash:0, cooldown:0}));
let combatFx = null, attackCooldown = 0;
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'm') state.map = !state.map;
  if (e.key.toLowerCase() === 'e') toggleRideOrTalk();
  if (e.key.toLowerCase() === 'f') attack();
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('pointerdown', () => attack());

function toggleRideOrTalk() {
  if (Math.hypot(state.x-horse.x, state.y-horse.y) < 160) state.riding = !state.riding;
  checkQuest();
}
function attack() {
  if (attackCooldown > 0) return;
  attackCooldown = 0.42;
  const range = state.riding ? 230 : 190;
  let best = null, bestD = range;
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x-state.x, e.y-state.y);
    if (d < bestD) { best = e; bestD = d; }
  }
  const damage = best ? (state.riding ? 31 : 24) : 0;
  combatFx = { progress:0, damage, seed:best ? best.id.length*17+best.hp : 7 };
  if (best) {
    best.hp -= damage; best.flash = 0.18;
    const dx = best.x-state.x, dy = best.y-state.y, d = Math.hypot(dx,dy) || 1;
    best.x += dx/d*42; best.y += dy/d*42;
    if (best.hp <= 0) { state.coins += 18; state.lit = Math.min(12, state.lit+1); }
  }
}
function updateCombat(dt) {
  attackCooldown = Math.max(0, attackCooldown-dt);
  if (combatFx) { combatFx.progress += dt*3.2; if (combatFx.progress > 1) combatFx = null; }
  for (const e of enemies) {
    e.flash = Math.max(0, e.flash-dt); e.cooldown = Math.max(0, e.cooldown-dt);
    if (e.hp <= 0) continue;
    const dx = state.x-e.x, dy = state.y-e.y, d = Math.hypot(dx,dy) || 1;
    if (d < 520 && d > 92) { e.x += dx/d*e.speed*dt; e.y += dy/d*e.speed*dt; }
    else if (d <= 104 && e.cooldown <= 0) {
      e.cooldown = 1.15; state.hp = Math.max(1, state.hp-e.dmg);
    }
  }
}
function checkQuest() {
  const q = QUESTS[state.quest]; if (!q) return;
  const t = LANDMARKS.find(l => l.id === q.target);
  if (distanceMeters(state, t) < 18 && state.quest < QUESTS.length - 1) {
    state.quest++; state.lit++; state.coins += 25;
  }
}
// Deterministic screenshot scenes (?shot=1..4&seed=20261225): real renders.
const SHOTS = {
  1:{ x:1520, y:3320, quest:0, riding:false, map:false, title:true,
      banner:'Speak with Mira, then follow the golden route — M opens the parchment map' },
  2:{ x:5260, y:900, quest:5, riding:true, map:false, title:false, combat:'frost-wolf-1',
      banner:'Frostpeak — wolves guard the crown road · F attack from horseback' },
  3:{ x:1500, y:3350, quest:1, riding:false, map:true, title:false, banner:'' },
  4:{ x:5060, y:2940, quest:3, riding:false, map:false, title:false, combat:'ember-imp-1',
      banner:'Ember Ruins — imps ambush the moonwater road · F lantern slash' },
};
const shot = SHOTS[params.get('shot')];
if (shot) Object.assign(state, shot);
if (state.riding) { horse.x = state.x; horse.y = state.y; }
if (shot?.combat) {
  const e = enemies.find(v => v.id === shot.combat);
  if (e) { e.hp -= 24; e.flash = 1; combatFx = { progress:.48, damage:24, seed:91 }; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    const speed = (state.riding ? 620 : keys['shift'] ? 380 : 240);
    let dx = (keys['d']||keys['arrowright']?1:0) - (keys['a']||keys['arrowleft']?1:0);
    let dy = (keys['s']||keys['arrowdown']?1:0) - (keys['w']||keys['arrowup']?1:0);
    const len = Math.hypot(dx,dy) || 1;
    state.vx += (dx/len*speed - state.vx) * Math.min(1, dt*8);
    state.vy += (dy/len*speed - state.vy) * Math.min(1, dt*8);
    state.x = Math.max(60, Math.min(WORLD.w-60, state.x + state.vx*dt));
    state.y = Math.max(60, Math.min(WORLD.h-60, state.y + state.vy*dt));
    if (state.riding) { horse.x = state.x; horse.y = state.y; }
    checkQuest(); updateCombat(dt);
  }
  const cam = { x: Math.max(0, Math.min(WORLD.w-1280, state.x-640)),
                y: Math.max(0, Math.min(WORLD.h-720, state.y-360)) };
  const quest = QUESTS[state.quest];
  const target = LANDMARKS.find(l => l.id === quest.target);
  const t = shot ? 20261225 % 100000 : now; // deterministic screenshot time
  drawWorld(ctx, cam, scatter, t, state);
  drawRoute(ctx, cam, routeTo(state, quest.target), t);
  for (const e of [...enemies].sort((a,b)=>a.y-b.y)) {
    if (e.hp > 0 && e.x-cam.x > -140 && e.x-cam.x < 1420 && e.y-cam.y > -160 && e.y-cam.y < 880)
      drawEnemy(ctx, e.x-cam.x, e.y-cam.y, e, t);
  }
  ctx.save(); const hx=(state.riding?state.x:horse.x)-cam.x, hy=(state.riding?state.y:horse.y)-cam.y; ctx.translate(hx,hy+42); ctx.scale(1.12,1.12); ctx.translate(-hx,-(hy+42));
  if (!state.riding) drawHorse(ctx, horse.x-cam.x, horse.y-cam.y, t);
  else drawHorse(ctx, state.x-cam.x, state.y-cam.y+16, t, false);
  ctx.restore();
  ctx.save(); ctx.translate(state.x-cam.x,state.y-cam.y+38); ctx.scale(1.18,1.18); ctx.translate(-(state.x-cam.x),-(state.y-cam.y+38));
  drawPerson(ctx, state.x-cam.x, state.y-cam.y-(state.riding?34:0), '#2e6e8e', '', t, true);
  ctx.restore();
  drawCombatFx(ctx, state.x-cam.x, state.y-cam.y-(state.riding?28:0), t, combatFx);
  drawHud(ctx, state, quest, distanceMeters(state, target));
  if (shot?.title) drawTitle(ctx);
  if (shot?.banner) drawBanner(ctx, shot.banner);
  if (state.map) drawMap(ctx, state, quest);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
