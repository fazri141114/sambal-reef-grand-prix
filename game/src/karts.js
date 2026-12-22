// Kart state and arcade physics: drift to charge, release to boost, spin once per hit.
import { RACER_DEFS } from './config.js';
import { pointAt, nearestOnTrack } from './track.js';

export function createKarts(track) {
  return RACER_DEFS.map((def, i) => {
    const row = Math.floor(i / 2), col = i % 2;
    // Grid slots sit just behind the finish line, two abreast, staggered.
    const slot = pointAt(track, 1 - 0.014 - row * 0.02, col === 0 ? -48 : 48);
    const near = nearestOnTrack(track, slot.x, slot.y, slot.index);
    return {
      id: i, ...def, isPlayer: i === 0,
      x: slot.x, y: slot.y, angle: slot.angle, vx: 0, vy: 0, speed: 0,
      trackIndex: near.index, fraction: near.fraction, lateral: near.lateral,
      lap: 1, progress: -0.014 - row * 0.02, place: i + 1,
      item: null, itemTimer: 0, boost: 0, shield: 0, surge: 0, spin: 0,
      drift: 0, driftDir: 0, offroad: false, finished: false, finishTime: 0,
      aiOffset: (Math.random() * 2 - 1) * 52, aiWobble: Math.random() * 6.28,
      bestLap: 0, lapStart: 0, lastLapTime: 0
    };
  });
}

export function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function driveKart(kart, control, dt, track) {
  const fx = Math.cos(kart.angle), fy = Math.sin(kart.angle);
  const forwardSpeed = kart.vx * fx + kart.vy * fy;
  kart.speed = forwardSpeed;
  if (kart.spin > 0) {
    kart.spin -= dt;
    kart.angle += dt * 11;
    kart.vx *= Math.pow(0.12, dt); kart.vy *= Math.pow(0.12, dt);
  } else {
    const boosting = kart.boost > 0 || kart.surge > 0;
    const terrainCap = kart.deepOffroad && !boosting ? 95 : kart.offroad && !boosting ? 215 : 430;
    const maxSpeed = terrainCap * (boosting ? 1.38 : 1);
    const accel = control.throttle > 0 ? 340 : control.throttle < 0 ? -260 : 0;
    kart.vx += fx * accel * dt; kart.vy += fy * accel * dt;
    const steerAuthority = Math.min(1, Math.abs(forwardSpeed) / 150 + 0.12);
    const drifting = control.drift && Math.abs(control.steer) > 0 && forwardSpeed > 190;
    if (drifting) {
      if (kart.driftDir === 0) kart.driftDir = Math.sign(control.steer);
      kart.drift = Math.min(1.6, kart.drift + dt);
      kart.angle += kart.driftDir * 2.65 * steerAuthority * dt;
    } else {
      if (kart.drift > 0.55) kart.boost = Math.max(kart.boost, 0.55 + kart.drift * 0.55);
      kart.drift = 0; kart.driftDir = 0;
      kart.angle += control.steer * 2.35 * steerAuthority * dt * (forwardSpeed < 0 ? -1 : 1);
    }
    // Grip: kill sideways velocity, less of it while drifting so the kart slides wide.
    const nx = -fy, ny = fx;
    const side = kart.vx * nx + kart.vy * ny;
    const grip = drifting ? 2.1 : 8.5;
    kart.vx -= nx * side * Math.min(1, grip * dt);
    kart.vy -= ny * side * Math.min(1, grip * dt);
    const drag = control.throttle === 0 ? 0.55 : 0.16;
    kart.vx *= Math.pow(1 - drag, dt * 3); kart.vy *= Math.pow(1 - drag, dt * 3);
    const sp = Math.hypot(kart.vx, kart.vy);
    if (sp > maxSpeed) { kart.vx *= maxSpeed / sp; kart.vy *= maxSpeed / sp; }
  }
  kart.x += kart.vx * dt; kart.y += kart.vy * dt;
  kart.boost = Math.max(0, kart.boost - dt);
  kart.shield = Math.max(0, kart.shield - dt);
  kart.surge = Math.max(0, kart.surge - dt);
  const near = nearestOnTrack(track, kart.x, kart.y, kart.trackIndex);
  kart.trackIndex = near.index; kart.lateral = near.lateral;
  kart.offroad = Math.abs(near.lateral) > track.width / 2 - 6;
  kart.deepOffroad = Math.abs(near.lateral) > track.width / 2 + 95;
  kart.x = Math.max(40, Math.min(2560, kart.x));
  kart.y = Math.max(40, Math.min(1760, kart.y));
  let delta = near.fraction - kart.fraction;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  kart.fraction = near.fraction;
  kart.progress += delta;
  return kart;
}

export function placeKartAt(kart, track, fraction, lateral, progress) {
  const p = pointAt(track, fraction, lateral);
  const near = nearestOnTrack(track, p.x, p.y, p.index);
  kart.x = p.x; kart.y = p.y; kart.angle = p.angle;
  kart.trackIndex = near.index; kart.fraction = near.fraction; kart.lateral = near.lateral;
  kart.progress = progress;
  kart.lap = Math.max(1, Math.min(3, Math.floor(progress) + 1));
  return kart;
}
export function kartSpeedKmh(kart) {
  return Math.round(Math.abs(kart.speed) * 0.32);
}
