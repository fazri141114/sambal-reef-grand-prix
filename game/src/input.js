// Keyboard and mouse input, edge-triggered where a press should fire once.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const state = { steer: 0, throttle: 0, drift: false, mouseDown: false, mouseX: 0, mouseY: 0 };

  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - r.left) / r.width * canvas.width;
    state.mouseY = (e.clientY - r.top) / r.height * canvas.height;
  });
  canvas.addEventListener('pointerdown', (e) => { state.mouseDown = true; pressed.add('mouse'); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { state.mouseDown = false; });
  canvas.addEventListener('pointercancel', () => { state.mouseDown = false; });

  function poll() {
    const left = keys.has('a') || keys.has('arrowleft');
    const right = keys.has('d') || keys.has('arrowright');
    const up = keys.has('w') || keys.has('arrowup');
    const down = keys.has('s') || keys.has('arrowdown');
    state.steer = (right ? 1 : 0) - (left ? 1 : 0);
    state.throttle = (up ? 1 : 0) - (down ? 0.75 : 0);
    state.drift = keys.has('shift') || keys.has('x');
    const once = new Set(pressed);
    pressed.clear();
    return { ...state, once };
  }
  return { poll };
}
export function wasPressed(input, ...names) {
  return names.some((n) => input.once.has(n));
}

// Mouse buttons on the HUD are hit-tested in main.js with these coordinates.
export function insideRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
