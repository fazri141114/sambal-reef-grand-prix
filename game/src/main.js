// Sambal Reef Grand Prix: race state, AI drivers, items, laps and the finish.
import { VIEW, RACE, ITEM_DEFS } from './config.js';
import { buildTrack, pointAt } from './track.js';
import { createKarts, driveKart, angleDelta } from './karts.js';
import { createItemField, updateItemField, rollItem, dropMine } from './items.js';
import { createInput, wasPressed } from './input.js';
import { createAudio } from './audio.js';
import { drawWorld, drawHud, drawOverlay } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const track = buildTrack();
const shot = new URLSearchParams(location.search).get('shot');

const game = {
  track, field: createItemField(track), karts: [], state: 'menu',
  time: 0, raceTime: 0, countdown: RACE.countdown, lastCount: 4,
  message: '', messageUntil: 0, muted: false, shot
};
function resetRace() {
  game.field = createItemField(track);
  game.karts = createKarts(track);
  game.raceTime = 0; game.countdown = RACE.countdown; game.lastCount = 4;
  game.message = ''; game.state = 'countdown';
  updatePlaces();
}
function player() { return game.karts[0]; }
function say(msg, secs = 2.2) { game.message = msg; game.messageUntil = game.time + secs; }
function updatePlaces() {
  const order = [...game.karts].sort((a, b) => b.progress - a.progress);
  order.forEach((k, i) => { k.place = i + 1; });
  return order;
}
function aiControl(kart, dt) {
  kart.aiWobble += dt * 0.7;
  const look = 0.016 + Math.min(0.02, Math.abs(kart.speed) / 26000);
  const target = pointAt(track, kart.fraction + look, kart.aiOffset + Math.sin(kart.aiWobble) * 26);
  const want = Math.atan2(target.y - kart.y, target.x - kart.x);
  const diff = angleDelta(want, kart.angle);
  const rubber = kart.progress < player().progress - 0.25 ? 1.05 : kart.progress > player().progress + 0.3 ? 0.94 : 1;
  return {
    steer: Math.max(-1, Math.min(1, diff * 2.4)),
    throttle: Math.abs(diff) > 1.15 ? 0.25 : kart.skill * rubber,
    drift: Math.abs(diff) > 0.62 && kart.speed > 260
  };
}
function useItem(kart) {
  if (!kart.item || kart.spin > 0 || kart.finished) return;
  const item = kart.item; kart.item = null;
  if (item === 'sambal') { kart.boost = Math.max(kart.boost, 1.7); if (kart.isPlayer) audio.boost(); }
  if (item === 'bubble') { kart.shield = 9; if (kart.isPlayer) audio.shield(); }
  if (item === 'starfruit') { kart.surge = 3.4; kart.boost = Math.max(kart.boost, 3.4); if (kart.isPlayer) audio.boost(); }
  if (item === 'coconut') dropMine(game.field, kart);
  if (kart.isPlayer) say(ITEM_DEFS[item].label + '!', 1.4);
}
function hitKart(kart, source) {
  if (kart.surge > 0 || kart.spin > 0 || kart.finished) return false;
  if (kart.shield > 0) {
    kart.shield = 0;
    if (kart.isPlayer) { say('SHIELD BLOCKED IT!', 1.6); audio.shield(); }
    return true;
  }
  kart.spin = 1.15; kart.boost = 0; kart.drift = 0;
  if (kart.isPlayer) { say(source + ' — SPUN OUT!', 1.8); audio.spin(); }
  return true;
}

function checkPickups(kart) {
  if (kart.finished) return;
  for (const box of game.field.boxes) {
    if (box.active && !kart.item && Math.hypot(box.x - kart.x, box.y - kart.y) < 48) {
      box.active = false; box.respawn = 6;
      kart.item = rollItem(kart.place, RACE.racers);
      kart.itemTimer = 1.2 + Math.random() * 2.4;
      if (kart.isPlayer) { say('GOT ' + ITEM_DEFS[kart.item].label + '!', 1.8); audio.pickup(); }
    }
  }
  for (const pad of game.field.pads) {
    if (Math.hypot(pad.x - kart.x, pad.y - kart.y) < 60 && Math.abs(kart.lateral) < 66 && kart.boost < 0.4) {
      kart.boost = 1.15;
      if (kart.isPlayer) { say('BOOST PAD!', 1.1); audio.boost(); }
    }
  }
  for (const mine of game.field.mines) {
    if (!mine.dead && mine.arm <= 0 && mine.owner !== kart.id && Math.hypot(mine.x - kart.x, mine.y - kart.y) < 42) {
      mine.dead = true;
      hitKart(kart, 'COCONUT MINE');
    }
  }
}
function checkKartContact() {
  for (let i = 0; i < game.karts.length; i++) for (let j = i + 1; j < game.karts.length; j++) {
    const a = game.karts[i], b = game.karts[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < 62) {
      const push = (62 - d) / 2, ux = dx / d, uy = dy / d;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      const surgeKart = a.surge > 0 ? a : b.surge > 0 ? b : null;
      const victim = surgeKart === a ? b : surgeKart === b ? a : null;
      if (victim) hitKart(victim, 'STARFRUIT SURGE');
    }
  }
}
function updateLaps(kart) {
  const lapNow = Math.floor(kart.progress) + 1;
  if (lapNow > kart.lap && kart.lap <= RACE.laps) {
    const lapTime = game.raceTime - kart.lapStart;
    if (kart.lapStart > 0 && (!kart.bestLap || lapTime < kart.bestLap)) kart.bestLap = lapTime;
    kart.lastLapTime = lapTime; kart.lapStart = game.raceTime;
    if (kart.isPlayer && lapNow <= RACE.laps) say(lapNow === RACE.laps ? 'FINAL LAP!' : 'LAP ' + lapNow + ' / ' + RACE.laps, 2);
  }
  kart.lap = Math.max(1, lapNow);
  if (!kart.finished && kart.progress >= RACE.laps) {
    kart.finished = true; kart.finishTime = game.raceTime;
    if (kart.isPlayer) {
      game.state = 'finished'; audio.finish();
    }
  }
}
function stepRace(dt, inputState) {
  game.raceTime += dt;
  updateItemField(game.field, dt);
  for (const kart of game.karts) {
    let control;
    if (kart.isPlayer) {
      control = { steer: inputState.steer, throttle: inputState.throttle, drift: inputState.drift };
      if (wasPressed(inputState, ' ', 'e', 'mouse')) useItem(kart);
    } else {
      control = aiControl(kart, dt);
      if (kart.item) {
        kart.itemTimer -= dt;
        if (kart.itemTimer <= 0) useItem(kart);
      }
    }
    if (kart.finished) control = { steer: control.steer, throttle: 0.45, drift: false };
    driveKart(kart, control, dt, track);
    checkPickups(kart);
    updateLaps(kart);
  }
  checkKartContact();
  updatePlaces();
}
function setupShot(name) {
  resetRace();
  const place = (kart, fraction, lateral, progress, speed) => {
    const p = pointAt(track, fraction, lateral);
    kart.x = p.x; kart.y = p.y; kart.angle = p.angle;
    kart.vx = Math.cos(p.angle) * speed; kart.vy = Math.sin(p.angle) * speed; kart.speed = speed;
    kart.fraction = ((fraction % 1) + 1) % 1; kart.progress = progress;
    kart.lap = Math.max(1, Math.min(RACE.laps, Math.floor(progress) + 1));
    kart.trackIndex = p.index; kart.lateral = lateral;
  };
  if (name === 'start') {
    game.state = 'countdown'; game.countdown = 2.4; game.raceTime = 0;
    game.message = ''; game.messageUntil = 0;
  } else if (name === 'play') {
    game.state = 'racing'; game.raceTime = 74;
    const spots = [[0.21, -18, 1.21, 470], [0.23, 42, 1.23, 430], [0.19, 52, 1.19, 410],
      [0.172, -58, 1.172, 390], [0.154, 18, 1.154, 370], [0.136, -40, 1.136, 350],
      [0.118, 48, 1.118, 330], [0.1, -12, 1.1, 310]];
    game.karts.forEach((k, i) => place(k, ...spots[i]));
    player().item = 'sambal'; player().boost = 1.4; player().drift = 1.1;
    game.karts[1].shield = 8; game.karts[2].item = 'coconut';
    const mineSpot = pointAt(track, 0.226, 46);
    game.field.mines.push({ x: mineSpot.x, y: mineSpot.y, owner: 2, arm: 0, dead: false, spin: 1 });
    say('LAP 2/3 · TURBO READY!', 999);
  } else if (name === 'finish') {
    game.state = 'racing'; game.raceTime = 168;
    const spots = [[0.992, -10, 2.992, 520], [0.968, 44, 2.968, 450], [0.946, -52, 2.946, 430],
      [0.924, 20, 2.924, 410], [0.902, -30, 2.902, 390], [0.88, 52, 2.88, 370],
      [0.858, -58, 2.858, 350], [0.836, 8, 2.836, 330]];
    game.karts.forEach((k, i) => place(k, ...spots[i]));
    player().item = 'starfruit'; player().surge = 2.5; player().boost = 2;
    say('FINAL LAP — FINISH LINE AHEAD!', 999);
  }
  updatePlaces();
}
function camera() {
  const me = player() || { x: 1300, y: 900, vx: 0, vy: 0 };
  const zoom = shot === 'start' || shot === 'finish' ? 0.66 : 0.78;
  return { x: me.x + me.vx * 0.22, y: me.y + me.vy * 0.22, zoom };
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
  last = now;
  game.time += dt;
  const inputState = input.poll();
  if (wasPressed(inputState, 'm')) { game.muted = audio.toggleMute(); say(game.muted ? 'SOUND OFF' : 'SOUND ON', 1.2); }
  if (game.state === 'menu') {
    if (!game.karts.length) { game.karts = createKarts(track); updatePlaces(); }
    if (wasPressed(inputState, 'enter', ' ', 'mouse')) { audio.unlock(); audio.click(); resetRace(); }
  } else if (game.state === 'countdown') {
    if (!shot) {
      game.countdown -= dt;
      const n = Math.ceil(game.countdown);
      if (n !== game.lastCount && n >= 0) { game.lastCount = n; audio.count(n === 0); }
      if (game.countdown <= 0) { game.state = 'racing'; say('GO!', 1); }
    }
  } else if (game.state === 'racing') {
    if (wasPressed(inputState, 'p', 'escape')) game.state = 'paused';
    else if (wasPressed(inputState, 'r')) resetRace();
    else if (!shot) stepRace(dt, inputState);
    else { updateItemField(game.field, dt * 0.25); updatePlaces(); }
  } else if (game.state === 'paused') {
    if (wasPressed(inputState, 'p', 'escape', 'mouse')) game.state = 'racing';
    if (wasPressed(inputState, 'r')) resetRace();
  } else if (game.state === 'finished') {
    if (wasPressed(inputState, 'r', 'enter', 'mouse')) resetRace();
    else stepRace(dt * 0.55, { steer: 0, throttle: 0.4, drift: false, once: new Set() });
  }
  const order = updatePlaces();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, game, camera());
  drawHud(ctx, game, order);
  drawOverlay(ctx, game, order);
  requestAnimationFrame(frame);
}
if (shot) setupShot(shot);
else { game.karts = createKarts(track); updatePlaces(); }
requestAnimationFrame(frame);
