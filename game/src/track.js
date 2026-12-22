// Track geometry: a closed Catmull-Rom spline sampled once, then queried every frame.
import { TRACK_POINTS, RACE } from './config.js';

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}

export function buildTrack(samplesPerSpan = 36) {
  const pts = [];
  const n = TRACK_POINTS.length;
  for (let i = 0; i < n; i++) {
    const p0 = TRACK_POINTS[(i - 1 + n) % n], p1 = TRACK_POINTS[i];
    const p2 = TRACK_POINTS[(i + 1) % n], p3 = TRACK_POINTS[(i + 2) % n];
    for (let j = 0; j < samplesPerSpan; j++) {
      const [x, y] = catmull(p0, p1, p2, p3, j / samplesPerSpan);
      pts.push({ x, y, angle: 0, dist: 0 });
    }
  }
  let length = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    a.angle = Math.atan2(b.y - a.y, b.x - a.x);
    a.dist = length;
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return { points: pts, length, width: RACE.trackWidth };
}

export function pointAt(track, fraction, lateral = 0) {
  const count = track.points.length;
  const wrapped = ((fraction % 1) + 1) % 1;
  const idx = Math.floor(wrapped * count) % count;
  const p = track.points[idx];
  const nx = -Math.sin(p.angle), ny = Math.cos(p.angle);
  return { x: p.x + nx * lateral, y: p.y + ny * lateral, angle: p.angle, index: idx };
}

export function nearestOnTrack(track, x, y, hintIndex = 0) {
  const pts = track.points, count = pts.length;
  let best = hintIndex, bestD = Infinity;
  // Search a generous window around the last known sample: karts never teleport,
  // and the window keeps the parallel harbour straight from stealing progress.
  for (let off = -90; off <= 130; off++) {
    const i = ((hintIndex + off) % count + count) % count;
    const dx = x - pts[i].x, dy = y - pts[i].y, d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  const p = pts[best];
  const lateral = (x - p.x) * -Math.sin(p.angle) + (y - p.y) * Math.cos(p.angle);
  return { index: best, fraction: best / count, lateral, distance: Math.sqrt(bestD), angle: p.angle };
}

export function gridSlot(track, row, col) {
  return pointAt(track, 1 - 0.012 - row * 0.011, col === 0 ? -46 : 46);
}
export function formatRaceTime(seconds) {
  if (!seconds || seconds < 0) return '0:00.0';
  const m = Math.floor(seconds / 60), s = seconds - m * 60;
  return m + ':' + s.toFixed(1).padStart(4, '0');
}
