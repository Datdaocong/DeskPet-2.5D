import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildChibiFace, buildStandardAnimations, createThemedPet } from './sharedChibi';

// 1. Shiba Inu
const shibaStand = createGrid((g) => {
  // Ears
  g.rect(8, 5, 3, 4, 'O');
  g.rect(21, 5, 3, 4, 'O');
  g.rect(9, 6, 1, 2, 'C');
  g.rect(22, 6, 1, 2, 'C');
  // Head + white cheeks
  g.roundedRect(8, 9, 16, 11, 'O');
  g.rect(9, 15, 14, 5, 'C');
  g.rect(12, 13, 8, 2, 'O');
  // Red bandana
  g.rect(10, 19, 12, 2, 'R');
  g.rect(14, 21, 4, 2, 'R');
  // Body + curled tail
  g.roundedRect(10, 21, 12, 6, 'O');
  g.rect(13, 22, 6, 5, 'C');
  g.rect(6, 20, 4, 4, 'O');
  g.rect(6, 20, 2, 2, 'C');
  // Paws
  g.rect(10, 27, 4, 3, 'C');
  g.rect(18, 27, 4, 3, 'C');
});

const shibaWalkA = shibaStand.slice();
const shibaWalkB = createGrid((g) => {
  g.stamp(0, 0, shibaStand);
  g.rect(10, 28, 4, 2, '.');
  g.rect(18, 28, 4, 2, '.');
  g.rect(11, 27, 3, 3, 'C');
  g.rect(17, 27, 3, 3, 'C');
});

const shibaSleep = createGrid((g) => {
  g.ellipse(16, 24, 9, 5, 'O');
  g.ellipse(16, 26, 6, 3, 'C');
  g.rect(9, 18, 3, 3, 'O');
  g.rect(20, 18, 3, 3, 'O');
  g.rect(12, 20, 8, 2, 'R');
});

const shibaInu = createThemedPet({
  id: 'shiba-inu',
  name: 'Shiba Inu',
  subtitle: 'Cún Shiba khăn đỏ',
  theme: 'animals',
  badgeColor: '#f59e0b',
  palette: {
    O: '#f59e0b',
    C: '#fef3c7',
    R: '#ef4444',
    E: '#1c1917',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: shibaStand,
    walkABody: shibaWalkA,
    walkBBody: shibaWalkB,
    grabBody: shibaStand,
    sleepBody: shibaSleep,
    faceNormal: buildChibiFace('normal', false),
    faceFocus: buildChibiFace('happy', false),
    faceSleep: createGrid((g) => {
      g.rect(11, 23, 3, 1, 'E');
      g.rect(18, 23, 3, 1, 'E');
    }),
  }),
  activityNames: ['Vẫy đuôi thư giãn', 'Ngồi canh bàn', 'Cuộn tròn ngủ'],
  particleProfile: { colors: ['#f472b6', '#fde047'], style: 'heart', idleRate: 0.4 },
  voiceLines: [
    'Gâu~ Hôm nay code nhẹ nhàng nhé!',
    'Cậu chủ nhớ uống nước nha!',
    'Mình ngồi ngoan cạnh bạn đây!',
  ],
  pokeLines: ['Gâu gâu! Đừng nựng má mãi thế!', 'Vẫy đuôi tít mù luôn nè!'],
});

// 2. Red Panda
const pandaStand = createGrid((g) => {
  g.rect(7, 6, 4, 4, 'C');
  g.rect(21, 6, 4, 4, 'C');
  g.rect(8, 7, 2, 2, 'W');
  g.rect(22, 7, 2, 2, 'W');
  g.roundedRect(8, 9, 16, 11, 'O');
  g.rect(10, 15, 12, 4, 'W');
  g.rect(11, 13, 3, 2, 'D');
  g.rect(18, 13, 3, 2, 'D');
  g.roundedRect(10, 20, 12, 7, 'D');
  g.rect(13, 20, 6, 5, 'O');
  // Striped tail
  g.rect(4, 21, 6, 4, 'O');
  g.rect(5, 21, 2, 4, 'D');
  g.rect(10, 27, 4, 3, 'D');
  g.rect(18, 27, 4, 3, 'D');
});

const pandaSleep = createGrid((g) => {
  g.ellipse(16, 24, 9, 5, 'O');
  g.rect(6, 22, 6, 3, 'D');
  g.rect(11, 20, 10, 3, 'W');
});

const redPanda = createThemedPet({
  id: 'red-panda',
  name: 'Gấu Trúc Đỏ',
  subtitle: 'Gấu trúc đỏ đuôi sọc',
  theme: 'animals',
  badgeColor: '#ea580c',
  palette: {
    O: '#ea580c',
    C: '#fed7aa',
    W: '#fff7ed',
    D: '#431407',
    E: '#1c1917',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: pandaStand,
    walkABody: pandaStand,
    walkBBody: pandaStand,
    grabBody: pandaStand,
    sleepBody: pandaSleep,
    faceSleep: createGrid((g) => {
      g.rect(11, 22, 3, 1, 'E');
      g.rect(18, 22, 3, 1, 'E');
    }),
  }),
  activityNames: ['Gặm lá trúc', 'Ôm đuôi sọc', 'Ngủ khò khò'],
  particleProfile: { colors: ['#86efac', '#f472b6'], style: 'heart', idleRate: 0.35 },
  voiceLines: [
    'Đuôi mình êm lắm đúng không?',
    'Cho mình xin thêm lá trúc nào!',
    'Ngồi yên chill hết buổi luôn~',
  ],
  pokeLines: ['Á! Đừng chọc vào cái bụng tròn!', 'Mình giơ hai tay đầu hàng nè!'],
});

// 3. Lotus Duck
const duckStand = createGrid((g) => {
  // Lotus leaf hat
  g.rect(11, 4, 10, 3, 'G');
  g.rect(15, 2, 2, 2, 'G');
  // Yellow head & body
  g.roundedRect(9, 7, 14, 11, 'Y');
  g.roundedRect(10, 18, 12, 9, 'Y');
  g.rect(8, 20, 2, 4, 'L');
  g.rect(22, 20, 2, 4, 'L');
  // Orange webbed feet
  g.rect(10, 27, 5, 3, 'O');
  g.rect(17, 27, 5, 3, 'O');
});

const duckFace = createGrid((g) => {
  g.rect(11, 11, 2, 2, 'E');
  g.rect(19, 11, 2, 2, 'E');
  g.set(11, 11, 'W');
  g.set(19, 11, 'W');
  g.rect(13, 14, 6, 2, 'O');
  g.rect(9, 14, 2, 1, 'R');
  g.rect(21, 14, 2, 1, 'R');
});

const duckSleep = createGrid((g) => {
  g.ellipse(16, 24, 8, 5, 'Y');
  g.rect(12, 17, 8, 2, 'G');
  g.rect(13, 23, 6, 2, 'O');
});

const lotusDuck = createThemedPet({
  id: 'lotus-duck',
  name: 'Vịt Lá Sen',
  subtitle: 'Vịt vàng đội lá sen',
  theme: 'animals',
  badgeColor: '#eab308',
  palette: {
    Y: '#facc15',
    L: '#fde047',
    O: '#f97316',
    G: '#22c55e',
    E: '#1c1917',
    W: '#ffffff',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: duckStand,
    walkABody: duckStand,
    walkBBody: duckStand,
    grabBody: duckStand,
    sleepBody: duckSleep,
    faceNormal: duckFace,
    faceFocus: duckFace,
    faceHappy: duckFace,
    faceGrabbed: duckFace,
    faceBlink: createGrid((g) => {
      g.rect(11, 12, 2, 1, 'E');
      g.rect(19, 12, 2, 1, 'E');
      g.rect(13, 14, 6, 2, 'O');
    }),
    faceSleep: createGrid((g) => {
      g.rect(11, 22, 2, 1, 'E');
      g.rect(19, 22, 2, 1, 'E');
    }),
  }),
  activityNames: ['Đội lá sen mát', 'Quạc nhẹ nhàng', 'Ngủ bên hồ'],
  particleProfile: { colors: ['#60a5fa', '#bae6fd'], style: 'droplet', idleRate: 0.35 },
  voiceLines: [
    'Quạc~ Lá sen che nắng tuyệt vời!',
    'Hôm nay tâm trạng mát mẻ ghê!',
    'Cứ từ từ mà làm, không vội đâu!',
  ],
  pokeLines: ['Quạc quạc! Rơi lá sen bây giờ!', 'Ủa sao lại bóp má vịt?'],
});

// 4. Frost Fox
const foxStand = createGrid((g) => {
  g.rect(8, 4, 3, 5, 'S');
  g.rect(21, 4, 3, 5, 'S');
  g.rect(9, 6, 1, 3, 'B');
  g.rect(22, 6, 1, 3, 'B');
  g.roundedRect(8, 9, 16, 10, 'S');
  g.roundedRect(10, 19, 12, 8, 'S');
  g.rect(13, 19, 6, 6, 'C');
  g.rect(4, 19, 6, 6, 'S');
  g.rect(4, 19, 3, 3, 'B');
  g.rect(10, 27, 4, 3, 'C');
  g.rect(18, 27, 4, 3, 'C');
});

const foxSleep = createGrid((g) => {
  g.ellipse(16, 24, 9, 5, 'S');
  g.ellipse(16, 25, 5, 3, 'C');
  g.rect(6, 23, 4, 3, 'B');
});

const frostFox = createThemedPet({
  id: 'frost-fox',
  name: 'Cáo Tuyết',
  subtitle: 'Cáo trắng mắt băng',
  theme: 'animals',
  badgeColor: '#bae6fd',
  palette: {
    S: '#f8fafc',
    C: '#e2e8f0',
    B: '#7dd3fc',
    E: '#0284c7',
    W: '#ffffff',
    R: '#f9a8d4',
  },
  animations: buildStandardAnimations({
    standBody: foxStand,
    walkABody: foxStand,
    walkBBody: foxStand,
    grabBody: foxStand,
    sleepBody: foxSleep,
    faceSleep: createGrid((g) => {
      g.rect(11, 23, 3, 1, 'E');
      g.rect(18, 23, 3, 1, 'E');
    }),
  }),
  activityNames: ['Ngắm bông tuyết', 'Đắp đuôi xù', 'Ngủ đông mini'],
  particleProfile: { colors: ['#e0f2fe', '#7dd3fc'], style: 'spark', idleRate: 0.45 },
  voiceLines: [
    'Mát lạnh như máy vừa vệ sinh quạt!',
    'Đuôi xù giữ ấm rất tốt đấy!',
    'Yên tĩnh tập trung nhé bạn!',
  ],
  pokeLines: ['Lạnh tay chưa nè? Haha!', 'Chạm nhẹ thôi không xù lông đấy!'],
});

// 5. Mochi Frog
const frogStand = createGrid((g) => {
  // Mini gold crown
  g.rect(13, 5, 6, 3, 'G');
  g.set(13, 4, 'G');
  g.set(16, 4, 'G');
  g.set(18, 4, 'G');
  // Bulging frog eyes
  g.ellipse(11, 10, 3, 3, 'L');
  g.ellipse(21, 10, 3, 3, 'L');
  // Round chubby body
  g.ellipse(16, 20, 9, 8, 'L');
  g.ellipse(16, 23, 6, 4, 'C');
  g.rect(9, 27, 5, 3, 'L');
  g.rect(18, 27, 5, 3, 'L');
});

const frogFace = createGrid((g) => {
  g.rect(10, 9, 2, 3, 'E');
  g.rect(20, 9, 2, 3, 'E');
  g.set(10, 9, 'W');
  g.set(20, 9, 'W');
  g.rect(8, 15, 3, 2, 'R');
  g.rect(21, 15, 3, 2, 'R');
  g.rect(13, 16, 6, 1, 'E');
});

const frogSleep = createGrid((g) => {
  g.ellipse(16, 23, 9, 6, 'L');
  g.ellipse(16, 25, 6, 3, 'C');
  g.rect(13, 15, 6, 2, 'G');
});

const mochiFrog = createThemedPet({
  id: 'mochi-frog',
  name: 'Ếch Mochi',
  subtitle: 'Hoàng tử ếch xanh',
  theme: 'animals',
  badgeColor: '#4ade80',
  palette: {
    L: '#4ade80',
    C: '#dcfce7',
    G: '#facc15',
    E: '#14532d',
    W: '#ffffff',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: frogStand,
    walkABody: frogStand,
    walkBBody: frogStand,
    grabBody: frogStand,
    sleepBody: frogSleep,
    faceNormal: frogFace,
    faceFocus: frogFace,
    faceHappy: frogFace,
    faceGrabbed: frogFace,
    faceBlink: createGrid((g) => {
      g.rect(10, 11, 2, 1, 'E');
      g.rect(20, 11, 2, 1, 'E');
      g.rect(13, 16, 6, 1, 'E');
    }),
    faceSleep: createGrid((g) => {
      g.rect(10, 21, 3, 1, 'E');
      g.rect(19, 21, 3, 1, 'E');
    }),
  }),
  activityNames: ['Thở phồng má', 'Đội vương miện chờ', 'Ngủ trên bèo'],
  particleProfile: { colors: ['#86efac', '#f472b6'], style: 'heart', idleRate: 0.35 },
  voiceLines: [
    'Ộp ộp~ Mềm như bánh mochi luôn!',
    'Không nhảy lung tung đâu, ngoan lắm!',
    'Chúc bạn fix bug trong 1 nốt nhạc!',
  ],
  pokeLines: ['Ộp! Má mình núng nính ghê chưa!', 'Vương miện lệch rồi kìa!'],
});

export const ANIMAL_PETS: readonly PetDefinition[] = [
  shibaInu,
  redPanda,
  lotusDuck,
  frostFox,
  mochiFrog,
];
