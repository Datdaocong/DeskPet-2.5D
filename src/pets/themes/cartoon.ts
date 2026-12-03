import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildChibiFace, buildStandardAnimations, createThemedPet, drawBaseChibiBody } from './sharedChibi';

// 1. Robo Cat
const roboCatBody = (pose: 'stand' | 'walkA' | 'walkB' | 'grab' | 'sit') =>
  createGrid((g) => {
    drawBaseChibiBody(g, {
      headColor: 'B',
      torsoColor: 'B',
      accentColor: 'W',
      pantsColor: 'B',
      shoeColor: 'W',
      pose,
    });
    // White face plate & chest pocket + gold bell
    g.roundedRect(10, 11, 12, 8, 'W');
    g.rect(12, 20, 8, 4, 'W');
    g.rect(11, 18, 10, 2, 'R');
    g.rect(15, 19, 2, 2, 'Y');
  });

const roboCat = createThemedPet({
  id: 'robo-cat',
  name: 'Mèo Máy Xanh',
  subtitle: 'Mèo robot túi thần kỳ',
  theme: 'cartoon',
  badgeColor: '#0ea5e9',
  palette: {
    B: '#0ea5e9',
    W: '#ffffff',
    R: '#ef4444',
    Y: '#facc15',
    E: '#0f172a',
  },
  animations: buildStandardAnimations({
    standBody: roboCatBody('stand'),
    walkABody: roboCatBody('walkA'),
    walkBBody: roboCatBody('walkB'),
    grabBody: roboCatBody('grab'),
    sleepBody: roboCatBody('sit'),
    faceNormal: buildChibiFace('normal', true),
  }),
  activityNames: ['Tìm bảo bối', 'Ăn bánh rán ảo', 'Ngủ trong tủ'],
  particleProfile: { colors: ['#38bdf8', '#fde047'], style: 'star', idleRate: 0.4 },
  voiceLines: [
    'Túi thần kỳ có đủ tool cho bạn nè!',
    'Ước gì có chong chóng tre bay đi chơi!',
    'Cánh cửa thần kỳ dẫn tới Friday!',
  ],
  pokeLines: ['Lục lọi túi thần kỳ nữa hả?', 'Chuông vàng kêu leng keng!'],
});

// 2. Pika Spark
const pikaProp = createGrid((g) => {
  // Pointy yellow ears with black tips
  g.rect(8, 3, 3, 5, 'Y');
  g.rect(8, 3, 3, 2, 'D');
  g.rect(21, 3, 3, 5, 'Y');
  g.rect(21, 3, 3, 2, 'D');
  // Lightning tail
  g.rect(4, 20, 4, 2, 'Y');
  g.rect(3, 17, 3, 3, 'Y');
  g.rect(5, 14, 3, 3, 'Y');
});

const pikaBody = (pose: 'stand' | 'walkA' | 'walkB' | 'grab' | 'sit') =>
  createGrid((g) => {
    drawBaseChibiBody(g, {
      headColor: 'Y',
      torsoColor: 'Y',
      accentColor: 'O',
      pantsColor: 'Y',
      shoeColor: 'O',
      pose,
    });
  });

const pikaSpark = createThemedPet({
  id: 'pika-spark',
  name: 'Sóc Điện Vàng',
  subtitle: 'Sóc điện má đỏ tia chớp',
  theme: 'cartoon',
  badgeColor: '#facc15',
  palette: {
    Y: '#facc15',
    D: '#18181b',
    O: '#ca8a04',
    R: '#ef4444',
    E: '#18181b',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: pikaBody('stand'),
    walkABody: pikaBody('walkA'),
    walkBBody: pikaBody('walkB'),
    grabBody: pikaBody('grab'),
    sleepBody: pikaBody('sit'),
    propNormal: pikaProp,
  }),
  activityNames: ['Nạp tĩnh điện nhẹ', 'Vẫy đuôi tia chớp', 'Ngủ sạc pin'],
  particleProfile: { colors: ['#fef08a', '#facc15'], style: 'spark', idleRate: 0.45 },
  voiceLines: [
    'Pika~ Năng lượng điện sạch 100%!',
    'Má đỏ đang tích điện cực êm!',
    'Cẩn thận giật nhẹ nhẹ dễ thương nha!',
  ],
  pokeLines: ['Pi-ka!! Tia chớp mini nè!', 'Đừng véo hai má đỏ mà!'],
});

// 3. Straw Pirate
const pirateHat = createGrid((g) => {
  g.rect(6, 7, 20, 2, 'Y');
  g.roundedRect(9, 3, 14, 5, 'Y');
  g.rect(9, 6, 14, 2, 'R');
});

const strawPirate = createThemedPet({
  id: 'straw-pirate',
  name: 'Thuyền Trưởng Mũ Rơm',
  subtitle: 'Hải tặc mũ rơm vui tính',
  theme: 'cartoon',
  badgeColor: '#f59e0b',
  palette: {
    F: '#fde68a',
    Y: '#fbbf24',
    R: '#ef4444',
    C: '#dc2626',
    A: '#fde68a',
    P: '#2563eb',
    D: '#78350f',
    E: '#1c1917',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: pirateHat,
  }),
  activityNames: ['Ngắm chân trời', 'Giữ chặt mũ rơm', 'Ngủ trưa trên boong'],
  particleProfile: { colors: ['#fde047', '#38bdf8'], style: 'star', idleRate: 0.35 },
  voiceLines: [
    'Ta sẽ trở thành Vua Code dạo!',
    'Chiếc mũ rơm này là báu vật đấy!',
    'Tìm kho báu 0 bug ở cuối đại dương!',
  ],
  pokeLines: ['Ấy đừng chạm vào mũ rơm!', 'Shishishi! Vui quá đi!'],
});

// 4. Leaf Ninja
const ninjaProp = createGrid((g) => {
  // Spiky blond hair + metal headband
  g.rect(9, 4, 3, 4, 'Y');
  g.rect(13, 3, 3, 5, 'Y');
  g.rect(17, 3, 3, 5, 'Y');
  g.rect(20, 5, 3, 3, 'Y');
  g.rect(9, 8, 14, 2, 'B');
  g.rect(13, 8, 6, 2, 'S');
});

const leafNinja = createThemedPet({
  id: 'leaf-ninja',
  name: 'Ninja Làng Lá',
  subtitle: 'Nhẫn giả băng trán & áo cam',
  theme: 'cartoon',
  badgeColor: '#f97316',
  palette: {
    F: '#fde68a',
    Y: '#facc15',
    B: '#1d4ed8',
    S: '#cbd5e1',
    C: '#f97316',
    A: '#1e293b',
    P: '#f97316',
    D: '#1e293b',
    E: '#0f172a',
    W: '#ffffff',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: ninjaProp,
  }),
  activityNames: ['Đứng gác cổng làng', 'Kết ấn phân thân', 'Nghỉ ăn mì'],
  particleProfile: { colors: ['#fb923c', '#e2e8f0'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Nhẫn đạo của mình là không bỏ dở commit!',
    'Thuật phân thân tối đa 3 bản sao!',
    'Dattebayo! Tập trung làm việc nào!',
  ],
  pokeLines: ['Biến thân!! Bùm~', 'Băng trán sáng bóng luôn nè!'],
});

// 5. Chibi Knight
const knightProp = createGrid((g) => {
  // Silver helmet with red plume + mini sword
  g.rect(14, 2, 4, 4, 'R');
  g.roundedRect(9, 6, 14, 5, 'S');
  g.rect(24, 15, 2, 9, 'W');
  g.rect(23, 22, 4, 1, 'Y');
  g.rect(24, 23, 2, 2, 'D');
});

const chibiKnight = createThemedPet({
  id: 'chibi-knight',
  name: 'Hiệp Sĩ Chibi',
  subtitle: 'Giáp bạc mào đỏ cầm kiếm',
  theme: 'cartoon',
  badgeColor: '#94a3b8',
  palette: {
    F: '#fde68a',
    S: '#cbd5e1',
    C: '#94a3b8',
    A: '#ef4444',
    R: '#ef4444',
    P: '#475569',
    D: '#334155',
    W: '#f8fafc',
    Y: '#facc15',
    E: '#1e293b',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: knightProp,
  }),
  activityNames: ['Canh gác lâu đài', 'Lau bóng thanh kiếm', 'Nghỉ trong giáp'],
  particleProfile: { colors: ['#e2e8f0', '#facc15'], style: 'star', idleRate: 0.35 },
  voiceLines: [
    'Bảo vệ workspace khỏi mọi regression!',
    'Danh dự hiệp sĩ: Luôn viết test đầy đủ!',
    'Giáp bạc sáng bóng sẵn sàng hộ tống!',
  ],
  pokeLines: ['Keng! Chạm trúng giáp sắt rồi!', 'Rút kiếm bảo vệ bạn đây!'],
});

export const CARTOON_PETS: readonly PetDefinition[] = [
  roboCat,
  pikaSpark,
  strawPirate,
  leafNinja,
  chibiKnight,
];
