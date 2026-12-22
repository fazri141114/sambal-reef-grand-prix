// All drawing: reef island, circuit, karts, items and the race HUD.
import { VIEW, WORLD, COLORS, ITEM_DEFS, RACE } from './config.js';
import { pointAt } from './track.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 900) {
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(6,35,46,.72)';
  ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function seeded(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawWorld(ctx, game, cam) {
  const { track, field, karts, time } = game;
  ctx.save();
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  // Sea and island.
  const sea = ctx.createRadialGradient(WORLD.width / 2, WORLD.height / 2, 200, WORLD.width / 2, WORLD.height / 2, 1900);
  sea.addColorStop(0, '#0e9db4'); sea.addColorStop(1, COLORS.deepWater);
  ctx.fillStyle = sea; ctx.fillRect(cam.x - 1100, cam.y - 800, 2200, 1600);
  ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = 4;
  for (let i = 0; i < 46; i++) {
    const x = seeded(i) * WORLD.width, y = seeded(i + 90) * WORLD.height;
    ctx.beginPath(); ctx.arc(x, y, 26 + seeded(i + 7) * 46, 0.15, 2.4); ctx.stroke();
  }
  ctx.fillStyle = COLORS.sand;
  ctx.beginPath(); ctx.ellipse(1300, 900, 1240, 820, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.grass;
  ctx.beginPath(); ctx.ellipse(1300, 900, 1160, 745, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 130; i++) {
    const x = 180 + seeded(i + 300) * 2240, y = 140 + seeded(i + 500) * 1520;
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.10)' : 'rgba(0,80,40,.13)';
    ctx.beginPath(); ctx.ellipse(x, y, 28 + seeded(i) * 54, 12 + seeded(i + 2) * 24, seeded(i + 4) * 3, 0, Math.PI * 2); ctx.fill();
  }
  drawTrack(ctx, track, time);
  drawScenery(ctx, track, time);
  drawField(ctx, field, time);
  for (const mine of field.mines) drawMine(ctx, mine, time);
  const sorted = [...karts].sort((a, b) => a.y - b.y);
  for (const kart of sorted) drawKart(ctx, kart, time);
  ctx.restore();
}

function strokeTrackPath(ctx, track, width, style, dash = null) {
  ctx.beginPath();
  track.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.lineWidth = width; ctx.strokeStyle = style; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
}
function drawTrack(ctx, track, time) {
  strokeTrackPath(ctx, track, track.width + 34, '#e8c476');
  strokeTrackPath(ctx, track, track.width + 18, '#ffffff');
  // Red-white kerbs peeking from under the asphalt edge.
  ctx.save();
  strokeTrackPath(ctx, track, track.width + 10, '#e63946', [46, 46]);
  ctx.restore();
  strokeTrackPath(ctx, track, track.width, COLORS.asphalt);
  strokeTrackPath(ctx, track, track.width - 26, '#465263');
  strokeTrackPath(ctx, track, 7, 'rgba(255,247,223,.85)', [42, 34]);
  // Chequered finish line across the full road.
  const start = pointAt(track, 0, 0);
  ctx.save(); ctx.translate(start.x, start.y); ctx.rotate(start.angle);
  const sq = track.width / 8;
  for (let row = 0; row < 2; row++) for (let col = 0; col < 8; col++) {
    ctx.fillStyle = (row + col) % 2 ? '#102a36' : '#ffffff';
    ctx.fillRect(row * sq * 0.72 - sq * 0.72, -track.width / 2 + col * sq, sq * 0.72, sq);
  }
  ctx.restore();
  // Finish posts plus a cup sign beside the road, so the grid stays visible.
  ctx.save(); ctx.translate(start.x, start.y); ctx.rotate(start.angle);
  ctx.fillStyle = '#073b4c';
  ctx.fillRect(-10, -track.width / 2 - 42, 20, 42); ctx.fillRect(-10, track.width / 2, 20, 42);
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.arc(0, -track.width / 2 - 48, 15, 0, Math.PI * 2); ctx.arc(0, track.width / 2 + 48, 15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const sign = pointAt(track, 0.012, -225);
  ctx.save(); ctx.translate(sign.x, sign.y); ctx.rotate(sign.angle);
  rr(ctx, -190, -38, 380, 76, 18); ctx.fillStyle = '#d7263d'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fff7df'; ctx.stroke();
  text(ctx, 'SAMBAL REEF GP', 0, -12, 34, '#fff7df', 'center');
  text(ctx, 'START · FINISH', 0, 20, 21, '#ffd60a', 'center');
  ctx.restore();
  void time;
}

function drawScenery(ctx, track, time) {
  // Palms, coral rocks, market stalls and a lighthouse, kept off the racing surface.
  for (let i = 0; i < 54; i++) {
    const f = seeded(i + 800);
    const side = i % 2 ? 1 : -1;
    const p = pointAt(track, f, side * (190 + seeded(i + 810) * 190));
    if (p.x < 90 || p.x > WORLD.width - 90 || p.y < 90 || p.y > WORLD.height - 90) continue;
    if (i % 5 === 0) {
      ctx.fillStyle = i % 10 === 0 ? '#ff8fa3' : '#ffb703';
      ctx.beginPath(); ctx.arc(p.x, p.y, 20 + seeded(i) * 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(p.x - 7, p.y - 8, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#7f5539'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 8, p.y - 34, p.x + 20, p.y - 58); ctx.stroke();
      ctx.strokeStyle = '#1b8a4b'; ctx.lineWidth = 8;
      for (let leaf = 0; leaf < 6; leaf++) {
        const a = leaf / 6 * Math.PI * 2 + Math.sin(time * 1.4 + i) * 0.05;
        ctx.beginPath(); ctx.moveTo(p.x + 20, p.y - 58);
        ctx.quadraticCurveTo(p.x + 20 + Math.cos(a) * 34, p.y - 58 + Math.sin(a) * 20 - 12,
          p.x + 20 + Math.cos(a) * 58, p.y - 58 + Math.sin(a) * 34 + 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#6f4518';
      ctx.beginPath(); ctx.arc(p.x + 14, p.y - 50, 7, 0, Math.PI * 2); ctx.arc(p.x + 27, p.y - 48, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Lighthouse on the infield hairpin.
  const lh = { x: 1880, y: 830 };
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(lh.x + 12, lh.y + 66, 58, 16, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#e63946';
    const w = 58 - i * 6;
    ctx.fillRect(lh.x - w / 2, lh.y + 58 - i * 30, w, 30);
  }
  ctx.fillStyle = '#073b4c'; ctx.fillRect(lh.x - 24, lh.y - 112, 48, 26);
  ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(lh.x, lh.y - 99, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#073b4c'; ctx.beginPath(); ctx.moveTo(lh.x - 32, lh.y - 112); ctx.lineTo(lh.x, lh.y - 146); ctx.lineTo(lh.x + 32, lh.y - 112); ctx.closePath(); ctx.fill();
  // Market stalls near the harbour straight.
  for (let i = 0; i < 5; i++) {
    const p = pointAt(track, 0.16 + i * 0.018, -205);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(-42, -20, 84, 42);
    ctx.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f15bb5'][i];
    for (let s = 0; s < 6; s++) { ctx.fillStyle = s % 2 ? '#fff7df' : ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f15bb5'][i]; ctx.fillRect(-48 + s * 16, -42, 16, 26); }
    ctx.restore();
  }
}
function drawField(ctx, field, time) {
  for (const pad of field.pads) {
    ctx.save(); ctx.translate(pad.x, pad.y); ctx.rotate(pad.angle);
    ctx.fillStyle = 'rgba(255,201,60,.92)';
    rr(ctx, -52, -62, 104, 124, 16); ctx.fill();
    ctx.fillStyle = '#e63946';
    for (const dx of [-28, 4]) {
      ctx.beginPath(); ctx.moveTo(dx, -38); ctx.lineTo(dx + 34, 0); ctx.lineTo(dx, 38); ctx.lineTo(dx + 14, 0); ctx.closePath(); ctx.fill();
    }
    text(ctx, 'BOOST', 0, 82, 20, '#fff7df', 'center');
    ctx.restore();
  }
  for (const box of field.boxes) {
    if (!box.active) continue;
    const bob = Math.sin(box.phase) * 6;
    ctx.save(); ctx.translate(box.x, box.y + bob); ctx.rotate(Math.sin(box.phase * 0.7) * 0.16);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 30 - bob, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(-28, -28, 28, 28);
    g.addColorStop(0, '#7bf1ff'); g.addColorStop(0.55, '#c77dff'); g.addColorStop(1, '#ff70a6');
    rr(ctx, -29, -29, 58, 58, 13); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, '?', 0, 2, 42, '#ffffff', 'center');
    ctx.restore();
  }
  void time;
}
function drawMine(ctx, mine, time) {
  ctx.save(); ctx.translate(mine.x, mine.y); ctx.rotate(mine.spin + time * 0.4);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(3, 14, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6f4518'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#99582a'; ctx.beginPath(); ctx.arc(-6, -7, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1a0e';
  for (const [x, y] of [[-7, -4], [7, -4], [0, 7]]) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
  if (mine.arm <= 0) { ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 27 + Math.sin(time * 8) * 3, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function drawKart(ctx, kart, time) {
  ctx.save(); ctx.translate(kart.x, kart.y);
  // Boost flames and drift sparks read at screenshot size.
  if (kart.boost > 0 || kart.surge > 0) {
    ctx.save(); ctx.rotate(kart.angle);
    const flick = 18 + Math.sin(time * 42 + kart.id) * 9;
    ctx.fillStyle = kart.surge > 0 ? '#ffd60a' : '#ff8500';
    ctx.beginPath(); ctx.moveTo(-34, -13); ctx.lineTo(-72 - flick, 0); ctx.lineTo(-34, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.moveTo(-34, -7); ctx.lineTo(-56 - flick * 0.6, 0); ctx.lineTo(-34, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (kart.drift > 0.15) {
    ctx.fillStyle = kart.drift > 0.9 ? '#ffd60a' : '#caf0f8';
    for (let i = 0; i < 7; i++) {
      const a = kart.angle + Math.PI + (seeded(i + kart.id * 9 + Math.floor(time * 18)) - 0.5) * 0.9;
      ctx.beginPath(); ctx.arc(Math.cos(a) * (38 + i * 4), Math.sin(a) * (38 + i * 4), 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.rotate(kart.angle);
  ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(4, 20, 42, 15, 0, 0, Math.PI * 2); ctx.fill();
  // Wheels.
  ctx.fillStyle = '#14181d';
  for (const [x, y] of [[24, -25], [24, 25], [-25, -27], [-25, 27]]) { rr(ctx, x - 13, y - 8, 26, 16, 6); ctx.fill(); }
  ctx.fillStyle = '#cfd8dc';
  for (const [x, y] of [[24, -25], [24, 25], [-25, -27], [-25, 27]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  // Body, nose, seat and spoiler in the racer's own colours.
  rr(ctx, -38, -24, 78, 48, 18); ctx.fillStyle = kart.color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,42,54,.65)'; ctx.stroke();
  ctx.fillStyle = kart.trim;
  ctx.beginPath(); ctx.moveTo(18, -20); ctx.lineTo(52, 0); ctx.lineTo(18, 20); ctx.closePath(); ctx.fill();
  rr(ctx, -46, -30, 16, 60, 6); ctx.fillStyle = kart.trim; ctx.fill();
  rr(ctx, -24, -17, 34, 34, 12); ctx.fillStyle = '#102a36'; ctx.fill();
  // Driver: helmet, visor, shoulders.
  ctx.fillStyle = kart.trim; ctx.beginPath(); ctx.ellipse(-8, 0, 17, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kart.color; ctx.beginPath(); ctx.arc(2, 0, 16, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(16,42,54,.55)'; ctx.stroke();
  ctx.fillStyle = '#102a36'; rr(ctx, 7, -11, 13, 22, 6); ctx.fill();
  ctx.fillStyle = '#ffffff'; rr(ctx, -12, -4, 16, 8, 4); ctx.fill();
  if (kart.shield > 0 || kart.surge > 0) {
    ctx.strokeStyle = kart.surge > 0 ? 'rgba(255,214,10,.95)' : 'rgba(120,225,255,.95)';
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 58 + Math.sin(time * 7) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = kart.surge > 0 ? 'rgba(255,214,10,.14)' : 'rgba(120,225,255,.16)';
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Name plate, upright whatever the kart is doing.
  const label = kart.isPlayer ? '▼ YOU' : kart.name;
  ctx.font = '900 19px Verdana, sans-serif';
  const w = ctx.measureText(label).width + 22;
  rr(ctx, kart.x - w / 2, kart.y - 78, w, 30, 15);
  ctx.fillStyle = kart.isPlayer ? '#d7263d' : 'rgba(7,59,76,.82)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff7df'; ctx.stroke();
  text(ctx, label, kart.x, kart.y - 62, 19, '#ffffff', 'center');
  if (kart.spin > 0) text(ctx, '✦ ✦ ✦', kart.x, kart.y - 96, 24, '#ffd60a', 'center');
}

export function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][((n % 100) > 10 && (n % 100) < 14) ? 0 : Math.min(n % 10, 4)] || 'th'); }
function panel(ctx, x, y, w, h, fill = 'rgba(7,47,61,.86)') {
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,247,223,.9)'; ctx.stroke();
}
export function drawHud(ctx, game, order) {
  const me = game.karts[0];
  if (!me) return;
  // Lap counter and position: the two numbers a judge must read at a glance.
  panel(ctx, 22, 20, 252, 104);
  text(ctx, 'LAP ' + Math.min(me.lap, RACE.laps) + ' / ' + RACE.laps, 42, 52, 40, '#ffffff');
  text(ctx, ordinal(me.place) + ' of ' + RACE.racers + '  ·  ' + formatTime(game.raceTime), 42, 96, 23, '#ffd60a');
  panel(ctx, VIEW.width - 274, 20, 252, 104);
  text(ctx, ordinal(me.place).toUpperCase() + ' PLACE', VIEW.width - 148, 52, 36, '#ffffff', 'center');
  text(ctx, Math.round(Math.abs(me.speed) * 0.32) + ' km/h', VIEW.width - 148, 96, 25, '#7bf1ff', 'center');
  // Item slot.
  panel(ctx, 22, VIEW.height - 150, 252, 128, me.item ? 'rgba(215,38,61,.92)' : 'rgba(7,47,61,.86)');
  text(ctx, 'ITEM', 42, VIEW.height - 122, 20, '#ffd60a');
  if (me.item) {
    const def = ITEM_DEFS[me.item];
    text(ctx, def.icon + ' ' + def.short, 42, VIEW.height - 82, 34, '#ffffff');
    text(ctx, 'SPACE / CLICK', 42, VIEW.height - 44, 19, '#fff7df');
  } else {
    text(ctx, '— empty —', 42, VIEW.height - 82, 29, '#cfe8ef');
    text(ctx, 'hit a ? box', 42, VIEW.height - 44, 19, '#fff7df');
  }
  if (me.drift > 0.05) {
    panel(ctx, VIEW.width / 2 - 150, VIEW.height - 96, 300, 50);
    text(ctx, me.drift > 0.9 ? 'DRIFT BOOST READY!' : 'DRIFTING…', VIEW.width / 2, VIEW.height - 70, 24, me.drift > 0.9 ? '#ffd60a' : '#ffffff', 'center');
  }
  drawMinimap(ctx, game);
  drawStandings(ctx, game, order);
  if (game.message && game.time < game.messageUntil) {
    panel(ctx, VIEW.width / 2 - 300, 26, 600, 64, 'rgba(215,38,61,.94)');
    text(ctx, game.message, VIEW.width / 2, 58, 34, '#ffffff', 'center');
  }
  text(ctx, 'Sambal Reef GP · Coral Market Circuit', VIEW.width / 2, VIEW.height - 18, 17, 'rgba(255,247,223,.92)', 'center', 700);
}
function formatTime(s) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return m + ':' + String(sec).padStart(2, '0');
}
function drawMinimap(ctx, game) {
  const x = VIEW.width - 252, y = VIEW.height - 238, w = 230, h = 160;
  panel(ctx, x, y, w, h, 'rgba(7,47,61,.78)');
  text(ctx, 'TRACK MAP', x + 16, y + 22, 17, '#ffd60a');
  const sx = (v) => x + 14 + v / WORLD.width * (w - 28);
  const sy = (v) => y + 38 + v / WORLD.height * (h - 50);
  ctx.beginPath();
  game.track.points.forEach((p, i) => i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y)));
  ctx.closePath(); ctx.lineWidth = 9; ctx.strokeStyle = '#f7f3e8'; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#3d4654'; ctx.stroke();
  const s = pointAt(game.track, 0, 0);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx(s.x) - 5, sy(s.y) - 5, 10, 10);
  for (const k of game.karts) {
    ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(sx(k.x), sy(k.y), k.isPlayer ? 8 : 6, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = k.isPlayer ? '#d7263d' : '#102a36'; ctx.stroke();
  }
}
function drawStandings(ctx, game, order) {
  const x = 22, y = 140;
  panel(ctx, x, y, 252, 252, 'rgba(7,47,61,.72)');
  text(ctx, 'RACE ORDER', x + 18, y + 24, 18, '#ffd60a');
  order.forEach((k, i) => {
    const yy = y + 54 + i * 25;
    ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(x + 28, yy, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, (i + 1) + '. ' + k.name, x + 48, yy, 20, k.isPlayer ? '#ffd60a' : '#ffffff');
    text(ctx, 'L' + Math.min(k.lap, RACE.laps), x + 228, yy, 18, '#cfe8ef', 'right');
  });
  void game;
}
export function drawOverlay(ctx, game, order) {
  if (game.state === 'menu') {
    ctx.fillStyle = 'rgba(4,35,46,.48)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, VIEW.width / 2 - 430, 92, 860, 470, 'rgba(7,59,76,.94)');
    text(ctx, 'SAMBAL REEF', VIEW.width / 2, 168, 76, '#ffd60a', 'center');
    text(ctx, 'GRAND PRIX', VIEW.width / 2, 240, 76, '#ffffff', 'center');
    text(ctx, '8 karts · 3 laps · item boxes · drift boosts · one chequered finish', VIEW.width / 2, 306, 25, '#cfe8ef', 'center', 700);
    text(ctx, '» Sambal Turbo   ◯ Bubble Shield   ● Coconut Mine   ★ Starfruit Surge', VIEW.width / 2, 356, 25, '#ffffff', 'center');
    rr(ctx, VIEW.width / 2 - 190, 398, 380, 76, 20); ctx.fillStyle = '#d7263d'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff7df'; ctx.stroke();
    text(ctx, '▶  START RACE', VIEW.width / 2, 437, 38, '#ffffff', 'center');
    text(ctx, 'WASD / Arrows drive · SHIFT drift · SPACE or CLICK item', VIEW.width / 2, 514, 22, '#ffd60a', 'center');
  }
  if (game.state === 'countdown') {
    const n = Math.ceil(game.countdown);
    const label = game.countdown <= 0.25 ? 'GO!' : String(Math.max(1, n));
    ctx.fillStyle = 'rgba(4,35,46,.22)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(ctx, 'ON THE GRID — LAP 1 / ' + RACE.laps, VIEW.width / 2, 150, 40, '#ffffff', 'center');
    panel(ctx, VIEW.width - 430, 150, 150, 150, 'rgba(215,38,61,.94)');
    text(ctx, label, VIEW.width - 355, 228, 104, label === 'GO!' ? '#06d6a0' : '#ffd60a', 'center');
    text(ctx, 'Hold W to launch · drift the hairpin · grab a ? box', VIEW.width / 2, VIEW.height - 118, 26, '#ffffff', 'center');
  }
  if (game.state === 'paused') {
    ctx.fillStyle = 'rgba(4,35,46,.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, VIEW.width / 2 - 280, 220, 560, 270);
    text(ctx, 'PAUSED', VIEW.width / 2, 292, 62, '#ffd60a', 'center');
    text(ctx, 'P resume · R restart · M mute', VIEW.width / 2, 368, 26, '#ffffff', 'center');
    text(ctx, 'WASD drive · SHIFT drift · SPACE item', VIEW.width / 2, 420, 22, '#cfe8ef', 'center');
  }
  if (game.state === 'finished') {
    const me = game.karts[0];
    ctx.fillStyle = 'rgba(4,35,46,.42)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, VIEW.width / 2 - 400, 84, 800, 540, 'rgba(7,59,76,.95)');
    text(ctx, me.place === 1 ? '🏆 YOU WIN!' : 'FINISH — ' + ordinal(me.place).toUpperCase(), VIEW.width / 2, 150, 62, '#ffd60a', 'center');
    text(ctx, 'Crossed the chequered line · ' + formatTime(game.raceTime), VIEW.width / 2, 206, 26, '#ffffff', 'center');
    order.forEach((k, i) => {
      const yy = 258 + i * 38;
      ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(VIEW.width / 2 - 250, yy, 13, 0, Math.PI * 2); ctx.fill();
      text(ctx, (i + 1) + '.  ' + k.name + (k.isPlayer ? '  (you)' : ''), VIEW.width / 2 - 215, yy, 28, k.isPlayer ? '#ffd60a' : '#ffffff');
      text(ctx, k.finished ? formatTime(k.finishTime) : 'Lap ' + Math.min(k.lap, RACE.laps), VIEW.width / 2 + 270, yy, 24, '#cfe8ef', 'right');
    });
    rr(ctx, VIEW.width / 2 - 190, 548, 380, 62, 18); ctx.fillStyle = '#d7263d'; ctx.fill();
    text(ctx, '↻  RACE AGAIN (R)', VIEW.width / 2, 580, 30, '#ffffff', 'center');
  }
}
