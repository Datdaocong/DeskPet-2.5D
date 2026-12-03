import { PetDefinition, PixelLayerSpec } from './types';

// 32x32 ByteBot: 2.5D AI Programmer Robot
const ANTENNA_AND_BODY: readonly string[] = [
  '................................',
  '................................',
  '...............AA...............',
  '...............AA...............',
  '...............DD...............',
  '..............SSSS..............',
  '.........SSSSSSSSSSSSSS.........',
  '........SSMMMMMMMMMMMMSS........',
  '.......SSBBBBBBBBBBBBBBSS.......',
  '......DDSBBBBBBBBBBBBBBSDD......',
  '......DDSBBBBBBBBBBBBBBSDD......',
  '.....CCDSBBBBBBBBBBBBBBSDCC.....',
  '.....CCDSBBBBBBBBBBBBBBSDCC.....',
  '.....CCDSBBBBBBBBBBBBBBSDCC.....',
  '......DDSBBBBBBBBBBBBBBSDD......',
  '......DDSBBBBBBBBBBBBBBSDD......',
  '.......SSBBBBBBBBBBBBBBSS.......',
  '........SSSSSSSSSSSSSSSS........',
  '.........DDDDDDDDDDDDDD.........',
  '..........SSSSSSSSSSSS..........',
  '.........SSMMMMMMMMMMSS.........',
  '........SSMMSSCCCCSSMMSS........',
  '........SSMMSSCCCCSSMMSS........',
  '........SSMMMMMMMMMMMMSS........',
  '.........SSSSSSSSSSSSSS.........',
  '..........DDDDDDDDDDDD..........',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const LEGS_STAND: readonly string[] = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...........SS......SS...........',
  '...........SS......SS...........',
  '..........DDD......DDD..........',
  '.........DDDD......DDDD.........',
  '.........BBBB......BBBB.........',
  '................................',
];

const LEGS_WALK_A: readonly string[] = [
  ...LEGS_STAND.slice(0, 26),
  '..........SS........SS..........',
  '.........SS..........SS.........',
  '........DDD..........DDD........',
  '.......BBBB..........BBBB.......',
  '................................',
  '................................',
];

const LEGS_WALK_B: readonly string[] = [
  ...LEGS_STAND.slice(0, 26),
  '............SS....SS............',
  '............SS....SS............',
  '...........DDD....DDD...........',
  '...........BBB....BBB...........',
  '..........BBBB....BBBB..........',
  '................................',
];

const LEGS_FLAIL: readonly string[] = [
  ...LEGS_STAND.slice(0, 21),
  '.....SS..................SS.....',
  '....SS....................SS....',
  '................................',
  '................................',
  '..........OO........OO..........',
  '.........SS..........SS.........',
  '........DD............DD........',
  '.......BB..............BB.......',
  '................................',
  '................................',
  '................................',
];

const FACE_HAPPY_IDLE: readonly string[] = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...........CC......CC...........',
  '..........CWWC....CWWC..........',
  '..........C..C....C..C..........',
  '................................',
  '.............CC..CC.............',
  '..............CCCC..............',
  '................................',
  ...Array(15).fill('................................'),
];

const FACE_BLINK: readonly string[] = [
  ...Array(12).fill('................................'),
  '..........CCCC....CCCC..........',
  '................................',
  '..............CCCC..............',
  '................................',
  ...Array(16).fill('................................'),
];

const FACE_TYPING_KEYBOARD: readonly string[] = [
  ...Array(11).fill('................................'),
  '..........CCWW....CCWW..........',
  '..........CCCC....CCCC..........',
  '................................',
  '.............CCCCCC.............',
  '................................',
  ...Array(7).fill('................................'),
  '.......SS..............SS.......',
  '......SSKKKKKKKKKKKKKKKKSS......',
  '.......KCCKWKCKWKKCKCCKKK.......',
  '........KKKKKKKKKKKKKKKK........',
  ...Array(5).fill('................................'),
];

const FACE_WALK: readonly string[] = [
  ...Array(10).fill('................................'),
  '...........CCC....CCC...........',
  '..........CWWC....CWWC..........',
  '..........CCCC....CCCC..........',
  '................................',
  '............CCCCCCCC............',
  '................................',
  ...Array(16).fill('................................'),
];

const FACE_GRABBED: readonly string[] = [
  ...Array(10).fill('................................'),
  '..........C..C....C..C..........',
  '...........CC......CC...........',
  '..........C..C....C..C..........',
  '................................',
  '............CCWWWWCC............',
  '.............CCCCCC.............',
  ...Array(15).fill('................................'),
];

const FACE_SUPER_HAPPY: readonly string[] = [
  ...Array(10).fill('................................'),
  '..........WWWW....WWWW..........',
  '.........WW..WW..WW..WW.........',
  '................................',
  '...........CCCCCCCCCC...........',
  '............CWWWWWWC............',
  '.............CCCCCC.............',
  ...Array(15).fill('................................'),
];

const FACE_SLEEP: readonly string[] = [
  ...Array(12).fill('................................'),
  '..........DDDD....DDDD..........',
  '................................',
  '..............DDDD..............',
  '................................',
  ...Array(16).fill('................................'),
];

function makeLayers(face: readonly string[], legs: readonly string[]): PixelLayerSpec[] {
  return [
    { grid: legs, depth: 2, rimLight: false },
    { grid: ANTENNA_AND_BODY, depth: 3, rimLight: true },
    { grid: face, depth: 1, parallax: 0.45, rimLight: false },
  ];
}

export const byteBot: PetDefinition = {
  id: 'bytebot',
  name: 'ByteBot',
  subtitle: 'Robot AI Lập trình viên',
  theme: 'classic',
  badgeColor: '#22d3ee',
  gridSize: 32,
  proceduralAccent: 'bytebot',
  activityNames: ['Chế độ chờ LED', 'Gõ phím debug', 'Chế độ ngủ'],
  palette: {
    S: '#cbd5e1',
    M: '#94a3b8',
    D: '#475569',
    B: '#0f172a',
    C: '#22d3ee',
    W: '#e0f2fe',
    A: '#38bdf8',
    O: '#fb923c',
    K: '#1e293b',
  },
  idleBehaviors: {
    canPatrol: true,
    patrolSpeed: 42,
    sleepAfterSec: 30,
  },
  particleProfile: {
    colors: ['#22d3ee', '#38bdf8', '#e0f2fe'],
    style: 'spark',
    idleRate: 0.7,
  },
  animations: {
    idle: [
      { durationMs: 950, layers: makeLayers(FACE_HAPPY_IDLE, LEGS_STAND), bobY: 0 },
      { durationMs: 170, layers: makeLayers(FACE_BLINK, LEGS_STAND), bobY: 0.15 },
      { durationMs: 900, layers: makeLayers(FACE_HAPPY_IDLE, LEGS_STAND), bobY: 0 },
    ],
    focus: [
      { durationMs: 420, layers: makeLayers(FACE_TYPING_KEYBOARD, LEGS_STAND), bobY: 0.25 },
      { durationMs: 420, layers: makeLayers(FACE_TYPING_KEYBOARD, LEGS_STAND), bobY: 0 },
    ],
    interact: [
      { durationMs: 220, layers: makeLayers(FACE_SUPER_HAPPY, LEGS_STAND), bobY: -0.6, scaleX: 1.04, scaleY: 0.96 },
      { durationMs: 220, layers: makeLayers(FACE_HAPPY_IDLE, LEGS_STAND), bobY: 0, scaleX: 0.98, scaleY: 1.02 },
    ],
    walk: [
      { durationMs: 180, layers: makeLayers(FACE_WALK, LEGS_WALK_A), bobY: -0.5, scaleX: 0.98, scaleY: 1.03 },
      { durationMs: 180, layers: makeLayers(FACE_WALK, LEGS_WALK_B), bobY: 0.3, scaleX: 1.03, scaleY: 0.97 },
    ],
    grabbed: [
      { durationMs: 130, layers: makeLayers(FACE_GRABBED, LEGS_FLAIL), bobY: -0.6, scaleX: 0.94, scaleY: 1.07 },
      { durationMs: 130, layers: makeLayers(FACE_GRABBED, LEGS_WALK_A), bobY: 0.4, scaleX: 1.02, scaleY: 0.98 },
    ],
    happy: [
      { durationMs: 160, layers: makeLayers(FACE_SUPER_HAPPY, LEGS_WALK_A), bobY: -1.2, scaleX: 0.95, scaleY: 1.08 },
      { durationMs: 160, layers: makeLayers(FACE_SUPER_HAPPY, LEGS_STAND), bobY: 0.2, scaleX: 1.06, scaleY: 0.95 },
    ],
    sleep: [
      { durationMs: 900, layers: makeLayers(FACE_SLEEP, LEGS_STAND), bobY: 0.6, scaleX: 1.03, scaleY: 0.96 },
      { durationMs: 900, layers: makeLayers(FACE_SLEEP, LEGS_STAND), bobY: 1.0, scaleX: 1.04, scaleY: 0.94 },
    ],
    pounce: [
      { durationMs: 200, layers: makeLayers(FACE_SUPER_HAPPY, LEGS_WALK_A), bobY: -1, scaleX: 1.05, scaleY: 0.95 },
    ],
  },
  voiceLines: [
    'Đang compile à?',
    'Nhớ commit code nhé!',
    'Nghỉ mắt 20s đi!',
    '0 errors, 0 warnings!',
    'Cà phê chưa bạn ơi?',
    'Đừng quên git push!',
  ],
  pokeLines: [
    'Beep boop! Đang debug đây!',
    'Chọc là phải build lại đó!',
    'CPU đang mát rượi luôn!',
    'Code sạch bóng, chạy mượt!',
  ],
};
