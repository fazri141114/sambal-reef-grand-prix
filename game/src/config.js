// Sambal Reef Grand Prix: one original seaside cup, tuned for readable arcade racing.
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 2600, height: 1800 };
export const RACE = { laps: 3, racers: 8, countdown: 3.2, trackWidth: 204 };
export const COLORS = {
  water: '#087f96', deepWater: '#055a73', sand: '#f4d58d', grass: '#35a852',
  grassDark: '#278544', asphalt: '#3d4654', asphaltEdge: '#f7f3e8', coral: '#ff6b5e',
  ink: '#102a36', cream: '#fff7df', gold: '#ffc93c'
};
// A hand-shaped reef circuit: fast harbour straight, lighthouse hairpin, market esses,
// then a long coral sweep back to the chequered finish. Points are spline control points.
export const TRACK_POINTS = [
  [1160, 1410], [1510, 1300], [1830, 1350], [2150, 1210], [2240, 900],
  [2050, 650], [1710, 650], [1510, 430], [1180, 360], [900, 500],
  [650, 410], [390, 560], [330, 900], [430, 1130], [430, 1330], [760, 1420]
];
export const RACER_DEFS = [
  { name: 'YOU', driver: 'Rani', color: '#ffcf3f', trim: '#d7263d', skill: 1 },
  { name: 'BIMO', driver: 'Bimo', color: '#ef476f', trim: '#ffffff', skill: 0.985 },
  { name: 'SARI', driver: 'Sari', color: '#06d6a0', trim: '#073b4c', skill: 0.975 },
  { name: 'TEJO', driver: 'Tejo', color: '#118ab2', trim: '#ffd166', skill: 0.965 },
  { name: 'LALA', driver: 'Lala', color: '#9b5de5', trim: '#f1fa8c', skill: 0.955 },
  { name: 'OMAR', driver: 'Omar', color: '#f15bb5', trim: '#073b4c', skill: 0.945 },
  { name: 'NINA', driver: 'Nina', color: '#00bbf9', trim: '#ffffff', skill: 0.935 },
  { name: 'JOKO', driver: 'Joko', color: '#80ed99', trim: '#22577a', skill: 0.925 }
];
export const ITEM_DEFS = {
  sambal: { label: 'SAMBAL TURBO', short: 'TURBO', icon: '»', color: '#e63946' },
  bubble: { label: 'BUBBLE SHIELD', short: 'SHIELD', icon: '◯', color: '#48cae4' },
  coconut: { label: 'COCONUT MINE', short: 'MINE', icon: '●', color: '#7f5539' },
  starfruit: { label: 'STARFRUIT SURGE', short: 'SURGE', icon: '★', color: '#ffd60a' }
};
export const ITEM_BOX_FRACTIONS = [0.055, 0.19, 0.34, 0.5, 0.66, 0.82, 0.94];
export const BOOST_PAD_FRACTIONS = [0.13, 0.43, 0.74, 0.985];

export const CUP_NAME = 'Sambal Reef Grand Prix';
export const TRACK_NAME = 'Coral Market Circuit';
export const CONTROLS_LINE = 'WASD / Arrows drive · SHIFT drift · SPACE or CLICK item · P pause · R restart · M mute';
