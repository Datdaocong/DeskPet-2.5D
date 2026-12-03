import { PetDefinition, PixelLayerSpec } from './types';

// 32x32 EmberSlime: Translucent Amber Cube Slime with Molten Core
const SLIME_CUBE_NORMAL: readonly string[] = [
  ...Array(11).fill('................................'),
  '........RRRRRRRRRRRRRRRR........',
  '.......RHHHHHHHHHHHHHHHLR.......',
  '......RLHHHHHHHHLLLLLLLLOR......',
  '......RLHHLLLLLLLLLLLLLOOR......',
  '......RLLLOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......RLOOOOOOOOOOOOOOOOOR......',
  '......ROOOOOOOOOOOOOOOOOOR......',
  '......ROOOOOOOOOOOOOOOOOOR......',
  '......ROOOOOOOOOOOOOOOOORR......',
  '.......RRRRRRRRRRRRRRRRRR.......',
  '........RRRRRRRRRRRRRRRR........',
  ...Array(4).fill('................................'),
];

const SLIME_CUBE_SQUASH: readonly string[] = [
  ...Array(14).fill('................................'),
  '......RRRRRRRRRRRRRRRRRRRR......',
  '.....RHHHHHHHHHHHHHHHHHHHLR.....',
  '....RLHHHHHLLLLLLLLLLLLLLLOR....',
  '....RLHHLLLLLLLLLLLLLLLLLOOR....',
  '....RLLOOOOOOOOOOOOOOOOOOOOR....',
  '....RLOOOOOOOOOOOOOOOOOOOOOR....',
  '....RLOOOOOOOOOOOOOOOOOOOOOR....',
  '....RLOOOOOOOOOOOOOOOOOOOOOR....',
  '....RLOOOOOOOOOOOOOOOOOOOOOR....',
  '....ROOOOOOOOOOOOOOOOOOOOOOR....',
  '....ROOOOOOOOOOOOOOOOOOOOORR....',
  '.....RRRRRRRRRRRRRRRRRRRRRR.....',
  '......RRRRRRRRRRRRRRRRRRRR......',
  ...Array(4).fill('................................'),
];

const SLIME_CUBE_STRETCH: readonly string[] = [
  ...Array(8).fill('................................'),
  '.........RRRRRRRRRRRRRR.........',
  '........RHHHHHHHHHHHHHLR........',
  '.......RLHHHHLLLLLLLLLLOR.......',
  '.......RLHHLLLLLLLLLLLOOR.......',
  '.......RLLOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......RLOOOOOOOOOOOOOOOR.......',
  '.......ROOOOOOOOOOOOOOOOR.......',
  '.......ROOOOOOOOOOOOOOORR.......',
  '........RRRRRRRRRRRRRRRR........',
  '.........RRRRRRRRRRRRRR.........',
  ...Array(5).fill('................................'),
];

const SLIME_EYES_NORMAL: readonly string[] = [
  ...Array(17).fill('................................'),
  '..........EEE......EEE..........',
  '..........EWE......EWE..........',
  '..........EEE......EEE..........',
  '................................',
  '.............EE..EE.............',
  ...Array(10).fill('................................'),
];

const SLIME_EYES_SQUASH: readonly string[] = [
  ...Array(19).fill('................................'),
  '.........EEEE......EEEE.........',
  '.........EWWE......EWWE.........',
  '................................',
  '............EEEEEEEE............',
  ...Array(9).fill('................................'),
];

const SLIME_EYES_STRETCH: readonly string[] = [
  ...Array(15).fill('................................'),
  '..........EE........EE..........',
  '..........EW........EW..........',
  '..........EE........EE..........',
  '..........EE........EE..........',
  '................................',
  '..............EEEE..............',
  ...Array(11).fill('................................'),
];

const SLIME_EYES_HAPPY: readonly string[] = [
  ...Array(17).fill('................................'),
  '..........EE........EE..........',
  '.........E..E......E..E.........',
  '................................',
  '............EEEEEEEE............',
  '.............YYYYYY.............',
  ...Array(10).fill('................................'),
];

const SLIME_EYES_SLEEP: readonly string[] = [
  ...Array(19).fill('................................'),
  '..........EEE......EEE..........',
  '................................',
  '..............EEEE..............',
  ...Array(10).fill('................................'),
];

function makeSlimeLayers(cube: readonly string[], eyes: readonly string[]): PixelLayerSpec[] {
  return [
    { grid: cube, depth: 3, opacity: 0.84, rimLight: true },
    { grid: eyes, depth: 0, parallax: 0.65, opacity: 1, rimLight: false },
  ];
}

export const emberSlime: PetDefinition = {
  id: 'emberslime',
  name: 'EmberSlime',
  subtitle: 'Slime Lửa Khối Lập Phương',
  theme: 'classic',
  badgeColor: '#fb923c',
  gridSize: 32,
  proceduralAccent: 'emberslime',
  activityNames: ['Thở núng nính', 'Sưởi ấm lõi lửa', 'Ngủ gật'],
  palette: {
    O: 'rgba(249, 115, 22, 0.78)',
    L: 'rgba(251, 146, 60, 0.86)',
    R: 'rgba(234, 88, 12, 0.85)',
    H: 'rgba(254, 215, 170, 0.94)',
    E: '#1c1917',
    W: '#ffffff',
    Y: '#fde047',
  },
  depthPaletteOverrides: {
    O: 'rgba(194, 65, 12, 0.72)',
    L: 'rgba(234, 88, 12, 0.78)',
    R: 'rgba(154, 52, 18, 0.82)',
    H: 'rgba(251, 146, 60, 0.82)',
  },
  idleBehaviors: {
    canPatrol: true,
    patrolSpeed: 40,
    hopPatrol: true,
    sleepAfterSec: 28,
  },
  particleProfile: {
    colors: ['#fef08a', '#fb923c', '#f97316'],
    style: 'spark',
    idleRate: 1.7,
  },
  animations: {
    idle: [
      { durationMs: 560, layers: makeSlimeLayers(SLIME_CUBE_NORMAL, SLIME_EYES_NORMAL), bobY: 0, scaleX: 1, scaleY: 1 },
      { durationMs: 520, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_SQUASH), bobY: 0.4, scaleX: 1.05, scaleY: 0.94 },
    ],
    focus: [
      { durationMs: 420, layers: makeSlimeLayers(SLIME_CUBE_NORMAL, SLIME_EYES_HAPPY), bobY: 0, scaleX: 1.02, scaleY: 0.98 },
      { durationMs: 420, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_HAPPY), bobY: 0.3, scaleX: 1.07, scaleY: 0.92 },
    ],
    interact: [
      { durationMs: 220, layers: makeSlimeLayers(SLIME_CUBE_STRETCH, SLIME_EYES_HAPPY), bobY: -0.7, scaleX: 0.92, scaleY: 1.08 },
      { durationMs: 220, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_HAPPY), bobY: 0.3, scaleX: 1.08, scaleY: 0.92 },
    ],
    walk: [
      { durationMs: 170, layers: makeSlimeLayers(SLIME_CUBE_STRETCH, SLIME_EYES_STRETCH), bobY: -1.1, scaleX: 0.88, scaleY: 1.15 },
      { durationMs: 170, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_SQUASH), bobY: 0.6, scaleX: 1.14, scaleY: 0.86 },
    ],
    grabbed: [
      { durationMs: 130, layers: makeSlimeLayers(SLIME_CUBE_STRETCH, SLIME_EYES_STRETCH), bobY: -0.6, scaleX: 0.84, scaleY: 1.18 },
      { durationMs: 130, layers: makeSlimeLayers(SLIME_CUBE_NORMAL, SLIME_EYES_HAPPY), bobY: 0.3, scaleX: 0.95, scaleY: 1.05 },
    ],
    happy: [
      { durationMs: 160, layers: makeSlimeLayers(SLIME_CUBE_STRETCH, SLIME_EYES_HAPPY), bobY: -1.2, scaleX: 0.86, scaleY: 1.16 },
      { durationMs: 160, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_HAPPY), bobY: 0.5, scaleX: 1.15, scaleY: 0.85 },
    ],
    sleep: [
      { durationMs: 900, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_SLEEP), bobY: 0.5, scaleX: 1.08, scaleY: 0.91 },
      { durationMs: 900, layers: makeSlimeLayers(SLIME_CUBE_SQUASH, SLIME_EYES_SLEEP), bobY: 0.9, scaleX: 1.11, scaleY: 0.88 },
    ],
    pounce: [
      { durationMs: 180, layers: makeSlimeLayers(SLIME_CUBE_STRETCH, SLIME_EYES_HAPPY), bobY: -1, scaleX: 0.88, scaleY: 1.14 },
    ],
  },
  voiceLines: [
    'Nóng hổi như CPU đang build!',
    'Boing! Boing! Tập trung nào!',
    'Cháy hết mình với bug này nhé!',
    'Uống nước đi kẻo khô đấy!',
    'Mình dẻo lắm, đừng ném mạnh nha!',
  ],
  pokeLines: [
    'Boing!! Núng nính đã tay chưa?',
    'Ấm áp như ly trà nóng nè!',
    'Tàn lửa bay tung tóe luôn!',
  ],
};
