import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildStandardAnimations, createThemedPet } from './sharedChibi';

function foodFace(y = 21): string[] {
  return createGrid((g) => {
    g.rect(12, y, 2, 2, 'E');
    g.rect(18, y, 2, 2, 'E');
    g.set(12, y, 'W');
    g.set(18, y, 'W');
    g.rect(10, y + 2, 2, 1, 'R');
    g.rect(20, y + 2, 2, 1, 'R');
    g.rect(15, y + 2, 2, 1, 'E');
  });
}

function foodBlink(y = 21): string[] {
  return createGrid((g) => {
    g.rect(12, y + 1, 2, 1, 'E');
    g.rect(18, y + 1, 2, 1, 'E');
    g.rect(15, y + 2, 2, 1, 'E');
  });
}

// 1. Pho Bowl
const phoBody = createGrid((g) => {
  // Chopsticks
  g.line(18, 6, 26, 13, 'K');
  g.line(20, 5, 27, 11, 'K');
  // Soup, noodles, herbs, beef
  g.ellipse(16, 14, 10, 4, 'N');
  g.rect(10, 12, 4, 2, 'M');
  g.rect(17, 13, 5, 2, 'M');
  g.set(12, 14, 'G');
  g.set(16, 12, 'G');
  g.set(20, 14, 'G');
  // Porcelain bowl with blue rim
  g.ellipse(16, 21, 11, 7, 'W');
  g.rect(6, 15, 20, 2, 'B');
  g.rect(10, 28, 12, 2, 'B');
});

const phoBowl = createThemedPet({
  id: 'pho-bowl',
  name: 'Bát Phở Nóng',
  subtitle: 'Phở bò nghi ngút khói',
  theme: 'food',
  badgeColor: '#38bdf8',
  palette: {
    W: '#f8fafc',
    B: '#0284c7',
    N: '#fef3c7',
    M: '#92400e',
    G: '#22c55e',
    K: '#78350f',
    E: '#0f172a',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: phoBody,
    walkABody: phoBody,
    walkBBody: phoBody,
    grabBody: phoBody,
    sleepBody: phoBody,
    faceNormal: foodFace(21),
    faceFocus: foodFace(21),
    faceBlink: foodBlink(21),
    faceHappy: foodFace(21),
    faceGrabbed: foodFace(21),
    faceSleep: foodBlink(21),
  }),
  activityNames: ['Giữ nhiệt nước dùng', 'Tỏa hương thơm ngát', 'Ủ ấm trong bát'],
  particleProfile: { colors: ['#f8fafc', '#e2e8f0'], style: 'steam', idleRate: 0.7 },
  voiceLines: [
    'Thơm mùi quế hồi, nóng hổi luôn!',
    'Làm tô phở xong rồi code tiếp nhé!',
    'Nước dùng ngọt thanh quá trời!',
  ],
  pokeLines: ['Cẩn thận kẻo sánh nước dùng nha!', 'Nóng bỏng tay đấy!'],
});

// 2. Banh Mi
const banhMiBody = createGrid((g) => {
  g.ellipse(16, 20, 12, 7, 'C');
  g.ellipse(16, 18, 10, 4, 'L');
  // Slashes on crust
  g.line(9, 15, 11, 17, 'D');
  g.line(15, 14, 17, 17, 'D');
  g.line(21, 15, 23, 17, 'D');
  // Filling peek
  g.rect(7, 19, 18, 2, 'G');
  g.rect(9, 20, 5, 2, 'R');
  g.rect(18, 20, 5, 2, 'R');
});

const banhMi = createThemedPet({
  id: 'banh-mi',
  name: 'Bánh Mì Giòn',
  subtitle: 'Ổ bánh mì đầy ắp nhân',
  theme: 'food',
  badgeColor: '#d97706',
  palette: {
    C: '#d97706',
    L: '#fbbf24',
    D: '#92400e',
    G: '#22c55e',
    R: '#ef4444',
    E: '#1c1917',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: banhMiBody,
    walkABody: banhMiBody,
    walkBBody: banhMiBody,
    grabBody: banhMiBody,
    sleepBody: banhMiBody,
    faceNormal: foodFace(22),
    faceFocus: foodFace(22),
    faceBlink: foodBlink(22),
    faceHappy: foodFace(22),
    faceGrabbed: foodFace(22),
    faceSleep: foodBlink(22),
  }),
  activityNames: ['Giữ vỏ giòn rụm', 'Thơm bơ pate', 'Nằm nghỉ trên đĩa'],
  particleProfile: { colors: ['#fde68a', '#fbbf24'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Giòn rụm từng miếng luôn nha!',
    'Đầy đủ pate, chả, rau thơm luôn!',
    'Đói bụng thì nhớ ăn lót dạ nhé!',
  ],
  pokeLines: ['Rắc vụn bánh mì bây giờ!', 'Vỏ giòn lắm, bóp nhẹ thôi!'],
});

// 3. Boba Cup
const bobaBody = createGrid((g) => {
  // Straw
  g.line(17, 3, 14, 11, 'R');
  g.line(18, 3, 15, 11, 'R');
  // Dome lid
  g.ellipse(16, 12, 7, 3, 'W');
  // Cup body
  g.roundedRect(9, 13, 14, 16, 'T');
  g.rect(10, 13, 12, 2, 'W');
  // Pearls at bottom
  g.rect(10, 26, 2, 2, 'D');
  g.rect(13, 25, 2, 2, 'D');
  g.rect(16, 26, 2, 2, 'D');
  g.rect(19, 25, 2, 2, 'D');
});

const bobaCup = createThemedPet({
  id: 'boba-cup',
  name: 'Trà Sữa Trân Châu',
  subtitle: 'Ly full topping đường đen',
  theme: 'food',
  badgeColor: '#d4a373',
  palette: {
    T: '#e6ccb2',
    W: '#f8fafc',
    R: '#f43f5e',
    D: '#292524',
    E: '#1c1917',
  },
  animations: buildStandardAnimations({
    standBody: bobaBody,
    walkABody: bobaBody,
    walkBBody: bobaBody,
    grabBody: bobaBody,
    sleepBody: bobaBody,
    faceNormal: foodFace(18),
    faceFocus: foodFace(18),
    faceBlink: foodBlink(18),
    faceHappy: foodFace(18),
    faceGrabbed: foodFace(18),
    faceSleep: foodBlink(18),
  }),
  activityNames: ['Lắc nhẹ trân châu', 'Giữ lạnh vừa đủ', 'Lắng đường đen'],
  particleProfile: { colors: ['#fda4af', '#fde68a'], style: 'droplet', idleRate: 0.35 },
  voiceLines: [
    '50% đường, 50% đá, 100% vui vẻ!',
    'Có ly trà sữa là tinh thần lên ngay!',
    'Trân châu dẻo mềm sẵn sàng!',
  ],
  pokeLines: ['Đừng lắc mạnh quá tràn nắp nha!', 'Úi, trân châu nhảy tưng kìa!'],
});

// 4. Ramen Cup
const ramenBody = createGrid((g) => {
  g.ellipse(16, 14, 10, 4, 'N');
  // Egg & Narutomaki
  g.ellipse(12, 13, 2, 2, 'W');
  g.set(12, 13, 'Y');
  g.ellipse(20, 14, 2, 2, 'W');
  g.set(20, 14, 'R');
  // Red-black ramen bowl
  g.ellipse(16, 21, 11, 7, 'D');
  g.rect(6, 15, 20, 3, 'K');
  g.rect(10, 28, 12, 2, 'K');
});

const ramenCup = createThemedPet({
  id: 'ramen-cup',
  name: 'Tô Mì Ramen',
  subtitle: 'Mì Nhật trứng lòng đào',
  theme: 'food',
  badgeColor: '#dc2626',
  palette: {
    D: '#1e293b',
    K: '#dc2626',
    N: '#fde047',
    W: '#ffffff',
    Y: '#f97316',
    R: '#f472b6',
    E: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: ramenBody,
    walkABody: ramenBody,
    walkBBody: ramenBody,
    grabBody: ramenBody,
    sleepBody: ramenBody,
    faceNormal: foodFace(21),
    faceFocus: foodFace(21),
    faceBlink: foodBlink(21),
    faceHappy: foodFace(21),
    faceGrabbed: foodFace(21),
    faceSleep: foodBlink(21),
  }),
  activityNames: ['Giữ nóng nước súp', 'Tỏa hương mì Nhật', 'Nằm êm trên bàn'],
  particleProfile: { colors: ['#ffffff', '#fed7aa'], style: 'steam', idleRate: 0.65 },
  voiceLines: [
    'Mì đêm cho coder cày deadline nè!',
    'Có thêm trứng lòng đào béo ngậy!',
    'Húp sụp một hơi ấm cả bụng!',
  ],
  pokeLines: ['Nóng đó! Coi chừng bỏng tay!', 'Miếng naruto xoay tròn luôn!'],
});

// 5. Salmon Sushi
const sushiBody = createGrid((g) => {
  // Rice base
  g.roundedRect(7, 18, 18, 10, 'W');
  // Orange salmon slice with stripes
  g.roundedRect(6, 13, 20, 7, 'O');
  g.line(9, 14, 11, 18, 'L');
  g.line(15, 14, 17, 18, 'L');
  g.line(21, 14, 23, 18, 'L');
  // Nori seaweed belt
  g.rect(14, 13, 4, 15, 'D');
});

const salmonSushi = createThemedPet({
  id: 'salmon-sushi',
  name: 'Sushi Cá Hồi',
  subtitle: 'Nigiri cá hồi tươi rói',
  theme: 'food',
  badgeColor: '#fb923c',
  palette: {
    W: '#f8fafc',
    O: '#fb923c',
    L: '#fed7aa',
    D: '#18181b',
    E: '#0f172a',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: sushiBody,
    walkABody: sushiBody,
    walkBBody: sushiBody,
    grabBody: sushiBody,
    sleepBody: sushiBody,
    faceNormal: foodFace(22),
    faceFocus: foodFace(22),
    faceBlink: foodBlink(22),
    faceHappy: foodFace(22),
    faceGrabbed: foodFace(22),
    faceSleep: foodBlink(22),
  }),
  activityNames: ['Tươi rói trên khay', 'Giữ độ dẻo cơm', 'Thư giãn gọn gàng'],
  particleProfile: { colors: ['#fed7aa', '#ffffff'], style: 'star', idleRate: 0.3 },
  voiceLines: [
    'Tươi ngon chuẩn vị Nhật Bản!',
    'Chấm chút nước tương là hết sẩy!',
    'Nhỏ gọn nhưng cực kỳ chất lượng!',
  ],
  pokeLines: ['Tuột đai rong biển bây giờ!', 'Nắm cơm dẻo lắm đó!'],
});

export const FOOD_PETS: readonly PetDefinition[] = [
  phoBowl,
  banhMi,
  bobaCup,
  ramenCup,
  salmonSushi,
];
