import { PetDefinition, PixelLayerSpec } from './types';

// 32x32 KuroNeko: Charcoal Black Cat with Neon Headphones
const CAT_BODY_STAND: readonly string[] = [
  '................................',
  '................................',
  '................................',
  '........KK............KK........',
  '.......KPKK..........KKPK.......',
  '......KKPKKK........KKKPKK......',
  '......KKPKKKK.HHHH.KKKKPKK......',
  '.....KKKKKKKKHHHHHHKKKKKKKK.....',
  '.....KKKKKKKKKKKKKKKKKKKKKK.....',
  '....KKKKKKKKKKKKKKKKKKKKKKKK....',
  '....KKKKKKKKKKKKKKKKKKKKKKKK....',
  '....KKKKKKKKKKKKKKKKKKKKKKKK....',
  '....KKKKKKKKKKKKKKKKKKKKKKKK....',
  '.....KKKKKKKKKKKKKKKKKKKKKK.....',
  '.....KKKKKKKKKKKKKKKKKKKKKK.....',
  '......KKKKKKKKKKKKKKKKKKKK......',
  '.......KKKKKKKKKKKKKKKKKK.......',
  '........KKKKKKKKKKKKKKKK........',
  '........KKKKKKGGGGKKKKKK........',
  '.......KKKKKKGGGGGGKKKKKK.......',
  '.......KKKKKKGGGGGGKKKKKK.......',
  '.......KKKKKKGGGGGGKKKKKK.......',
  '.......KKKKKKGGGGGGKKKKKK.......',
  '........KKKKKKGGGGKKKKKK........',
  '........KKKKKKKKKKKKKKKK........',
  '........KKKKKKKKKKKKKKKK........',
  '........KKKKK......KKKKK........',
  '........KKKK........KKKK........',
  '........GGG..........GGG........',
  '........GGG..........GGG........',
  '................................',
  '................................',
];

const CAT_WALK_A: readonly string[] = [
  ...CAT_BODY_STAND.slice(0, 26),
  '.......KKKK..........KKKK.......',
  '......KKKK............KKKK......',
  '.....GGG................GGG.....',
  '................................',
  '................................',
  '................................',
];

const CAT_WALK_B: readonly string[] = [
  ...CAT_BODY_STAND.slice(0, 26),
  '.........KKKK......KKKK.........',
  '..........KKKK....KKKK..........',
  '..........GGG......GGG..........',
  '..........GGG......GGG..........',
  '................................',
  '................................',
];

const CAT_GRABBED: readonly string[] = [
  ...CAT_BODY_STAND.slice(0, 20),
  '.....KKKKKKKKGGGGGGKKKKKKKK.....',
  '....GGGKKKKKKGGGGGGKKKKKKGGG....',
  '.......KKKKKKGGGGGGKKKKKK.......',
  '........KKKKKKGGGGKKKKKK........',
  '........KKKKKKKKKKKKKKKK........',
  '.......KKKK..........KKKK.......',
  '......KKKK............KKKK......',
  '.....GGG................GGG.....',
  '................................',
  '................................',
  '................................',
  '................................',
];

const CAT_CURLED_SLEEP: readonly string[] = [
  ...Array(14).fill('................................'),
  '..........KKK......KKK..........',
  '.........KPKKKKKKKKKPKK.........',
  '........KKKKKKKKKKKKKKKK........',
  '.......KKKKKKKKKKKKKKKKKK.......',
  '......KKKKKKKKGGGGKKKKKKKK......',
  '.....KKKKKKKKGGGGGGKKKKKKKK.....',
  '.....KKKKKKKKGGGGGGKKKKKKKK.....',
  '.....KKKKKKDDGGGGGGDDKKKKKK.....',
  '.....KKKKKKKGGGGGGGGKKKKKKK.....',
  '......KKKKKKKKGGGGKKKKKKKK......',
  '.......KKKKKKKKKKKKKKKKKK.......',
  '........KKKKKKKKKKKKKKKK........',
  '.........GGGGGGGGGGGGGG.........',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const HEADPHONES_FRONT: readonly string[] = [
  '................................',
  '................................',
  '................................',
  '................................',
  '...........HHHHHHHHHH...........',
  '.........HH..........HH.........',
  '........H..............H........',
  '.......H................H.......',
  '....CCCH................HCCC....',
  '...CCMMH................HMMCC...',
  '...CCMMH................HMMCC...',
  '...CCMMH................HMMCC...',
  '....CCCH................HCCC....',
  '................................',
  ...Array(18).fill('................................'),
];

const HEADPHONES_SLEEP: readonly string[] = [
  ...Array(16).fill('................................'),
  '......CCC..............CCC......',
  '.....CCMMH............HMMCC.....',
  '.....CCMMH............HMMCC.....',
  '......CCC..............CCC......',
  ...Array(12).fill('................................'),
];

const FACE_ALERT: readonly string[] = [
  ...Array(10).fill('................................'),
  '.........EEE........EEE.........',
  '........EEWE........EEWE........',
  '.........EEE........EEE.........',
  '..............PP................',
  '............KK..KK..............',
  ...Array(17).fill('................................'),
];

const FACE_BLINK: readonly string[] = [
  ...Array(11).fill('................................'),
  '........EEEE........EEEE........',
  '................................',
  '..............PP................',
  '............KK..KK..............',
  ...Array(17).fill('................................'),
];

const FACE_HAPPY: readonly string[] = [
  ...Array(10).fill('................................'),
  '.........EE..........EE.........',
  '........E..E........E..E........',
  '................................',
  '..............PP................',
  '...........KK.KK.KK.............',
  ...Array(17).fill('................................'),
];

const FACE_POUNCE: readonly string[] = [
  ...Array(10).fill('................................'),
  '........EEEE........EEEE........',
  '........EWWEE......EEWWE........',
  '........EEEE........EEEE........',
  '..............PP................',
  '...........KKKKKKKK.............',
  ...Array(17).fill('................................'),
];

function makeCatLayers(
  body: readonly string[],
  face: readonly string[],
  headphones: readonly string[] = HEADPHONES_FRONT,
): PixelLayerSpec[] {
  return [
    { grid: body, depth: 3, rimLight: true },
    { grid: headphones, depth: 2, parallax: 0.65, rimLight: true },
    { grid: face, depth: 0, parallax: 0.5, rimLight: false },
  ];
}

export const kuroNeko: PetDefinition = {
  id: 'kuroneko',
  name: 'KuroNeko',
  subtitle: 'Mèo Đen Đeo Tai Nghe',
  theme: 'classic',
  badgeColor: '#e879f9',
  gridSize: 32,
  proceduralAccent: 'kuroneko',
  activityNames: ['Chớp mắt thư giãn', 'Nghe nhạc Lo-fi', 'Cuộn tròn ngủ'],
  palette: {
    K: '#27272a',
    G: '#3f3f46',
    D: '#18181b',
    P: '#f472b6',
    E: '#fde047',
    W: '#fef9c3',
    H: '#475569',
    C: '#22d3ee',
    M: '#e879f9',
  },
  idleBehaviors: {
    canPatrol: true,
    patrolSpeed: 48,
    sleepAfterSec: 26,
    pounceCursorAfterSec: 5.0,
    pounceRadiusPx: 290,
  },
  particleProfile: {
    colors: ['#e879f9', '#22d3ee', '#fde047'],
    style: 'note',
    idleRate: 0.45,
  },
  animations: {
    idle: [
      { durationMs: 900, layers: makeCatLayers(CAT_BODY_STAND, FACE_ALERT), bobY: 0 },
      { durationMs: 170, layers: makeCatLayers(CAT_BODY_STAND, FACE_BLINK), bobY: 0.15 },
      { durationMs: 850, layers: makeCatLayers(CAT_BODY_STAND, FACE_ALERT), bobY: 0 },
    ],
    focus: [
      { durationMs: 420, layers: makeCatLayers(CAT_BODY_STAND, FACE_HAPPY), bobY: 0.25, scaleX: 1.02, scaleY: 0.98 },
      { durationMs: 420, layers: makeCatLayers(CAT_BODY_STAND, FACE_HAPPY), bobY: -0.2, scaleX: 0.99, scaleY: 1.01 },
    ],
    interact: [
      { durationMs: 220, layers: makeCatLayers(CAT_BODY_STAND, FACE_HAPPY), bobY: -0.5, scaleX: 1.04, scaleY: 0.96 },
      { durationMs: 220, layers: makeCatLayers(CAT_BODY_STAND, FACE_ALERT), bobY: 0, scaleX: 0.98, scaleY: 1.02 },
    ],
    walk: [
      { durationMs: 160, layers: makeCatLayers(CAT_WALK_A, FACE_ALERT), bobY: -0.45, scaleX: 0.98, scaleY: 1.03 },
      { durationMs: 160, layers: makeCatLayers(CAT_WALK_B, FACE_ALERT), bobY: 0.25, scaleX: 1.03, scaleY: 0.97 },
    ],
    grabbed: [
      { durationMs: 140, layers: makeCatLayers(CAT_GRABBED, FACE_POUNCE), bobY: -0.5, scaleX: 0.92, scaleY: 1.09 },
      { durationMs: 140, layers: makeCatLayers(CAT_BODY_STAND, FACE_POUNCE), bobY: 0.3, scaleX: 1.01, scaleY: 0.99 },
    ],
    happy: [
      { durationMs: 170, layers: makeCatLayers(CAT_WALK_A, FACE_HAPPY), bobY: -1.1, scaleX: 0.96, scaleY: 1.06 },
      { durationMs: 170, layers: makeCatLayers(CAT_BODY_STAND, FACE_HAPPY), bobY: 0.2, scaleX: 1.05, scaleY: 0.95 },
    ],
    sleep: [
      { durationMs: 950, layers: makeCatLayers(CAT_CURLED_SLEEP, FACE_BLINK, HEADPHONES_SLEEP), bobY: 0.4, scaleX: 1.03, scaleY: 0.96 },
      { durationMs: 950, layers: makeCatLayers(CAT_CURLED_SLEEP, FACE_BLINK, HEADPHONES_SLEEP), bobY: 0.7, scaleX: 1.05, scaleY: 0.94 },
    ],
    pounce: [
      { durationMs: 180, layers: makeCatLayers(CAT_WALK_A, FACE_POUNCE), bobY: -1.5, scaleX: 1.08, scaleY: 0.92 },
      { durationMs: 180, layers: makeCatLayers(CAT_BODY_STAND, FACE_HAPPY), bobY: 0, scaleX: 0.96, scaleY: 1.04 },
    ],
  },
  voiceLines: [
    'Meow~ Nghỉ tay vuốt đầu đi!',
    'Nhạc lo-fi đang hay quá!',
    'Đừng code tới khuya nhé~',
    'Purr... Tai nghe bass căng đét!',
    'Mèo giám sát PR của bạn đây!',
  ],
  pokeLines: [
    'Meow! Đừng kéo tai nghe tui!',
    'Purr~ Vuốt tiếp đi sen!',
    'Này! Lông đang mượt lắm đó!',
  ],
  pounceLines: [
    'Bắt được con trỏ rồi! Meow!',
    'Chuột đứng yên là bị vồ đó!',
    'Gotcha! Con trỏ này của tui!',
  ],
};
