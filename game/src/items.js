// Item boxes, boost pads and dropped coconut mines.
import { ITEM_BOX_FRACTIONS, BOOST_PAD_FRACTIONS } from './config.js';
import { pointAt } from './track.js';

export function createItemField(track) {
  const boxes = [];
  for (const f of ITEM_BOX_FRACTIONS) {
    for (const lateral of [-58, 0, 58]) {
      const p = pointAt(track, f, lateral);
      boxes.push({ x: p.x, y: p.y, angle: p.angle, active: true, respawn: 0, phase: Math.random() * 6.28 });
    }
  }
  const pads = BOOST_PAD_FRACTIONS.map((f) => ({ ...pointAt(track, f, 0), fraction: f }));
  return { boxes, pads, mines: [] };
}

export function rollItem(position, total) {
  // Comeback weighting: leaders mostly defend, trailers draw the big surge.
  const r = Math.random();
  const behind = total > 1 ? (position - 1) / (total - 1) : 0;
  if (r < 0.16 + behind * 0.34) return 'starfruit';
  if (r < 0.52) return 'sambal';
  if (r < 0.76) return 'bubble';
  return 'coconut';
}

export function updateItemField(field, dt) {
  for (const box of field.boxes) {
    box.phase += dt * 3;
    if (!box.active) {
      box.respawn -= dt;
      if (box.respawn <= 0) box.active = true;
    }
  }
  for (const mine of field.mines) mine.arm = Math.max(0, mine.arm - dt);
  field.mines = field.mines.filter((m) => !m.dead);
}

export function dropMine(field, kart) {
  field.mines.push({
    x: kart.x - Math.cos(kart.angle) * 44,
    y: kart.y - Math.sin(kart.angle) * 44,
    owner: kart.id, arm: 0.7, dead: false, spin: Math.random() * 6.28
  });
}

export function nearestBox(field, kart, radius = 46) {
  for (const box of field.boxes) {
    if (box.active && Math.hypot(box.x - kart.x, box.y - kart.y) < radius) return box;
  }
  return null;
}
export function onBoostPad(field, kart) {
  return field.pads.some((pad) => Math.hypot(pad.x - kart.x, pad.y - kart.y) < 58 && Math.abs(kart.lateral) < 62);
}
