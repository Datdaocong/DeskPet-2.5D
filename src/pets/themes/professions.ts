import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildStandardAnimations, createThemedPet, drawBaseChibiBody } from './sharedChibi';

// 1. Pixel Chef
const chefHat = createGrid((g) => {
  g.roundedRect(10, 2, 12, 6, 'W');
  g.rect(11, 7, 10, 2, 'S');
  // Ladle in hand
  g.rect(24, 15, 2, 10, 'S');
  g.rect(23, 14, 4, 2, 'S');
});

const chefStand = createGrid((g) => drawBaseChibiBody(g, { torsoColor: 'W', accentColor: 'R', pantsColor: 'D', pose: 'stand' }));
const chefWalkA = createGrid((g) => drawBaseChibiBody(g, { torsoColor: 'W', accentColor: 'R', pantsColor: 'D', pose: 'walkA' }));
const chefWalkB = createGrid((g) => drawBaseChibiBody(g, { torsoColor: 'W', accentColor: 'R', pantsColor: 'D', pose: 'walkB' }));
const chefGrab = createGrid((g) => drawBaseChibiBody(g, { torsoColor: 'W', accentColor: 'R', pantsColor: 'D', pose: 'grab' }));
const chefSleep = createGrid((g) => drawBaseChibiBody(g, { torsoColor: 'W', accentColor: 'R', pantsColor: 'D', pose: 'sit' }));

const pixelChef = createThemedPet({
  id: 'pixel-chef',
  name: 'Đầu Bếp Pixel',
  subtitle: 'Bếp trưởng mũ trắng',
  theme: 'professions',
  badgeColor: '#f8fafc',
  palette: {
    F: '#fde68a',
    W: '#ffffff',
    S: '#cbd5e1',
    R: '#ef4444',
    D: '#334155',
    E: '#1e293b',
  },
  animations: buildStandardAnimations({
    standBody: chefStand,
    walkABody: chefWalkA,
    walkBBody: chefWalkB,
    grabBody: chefGrab,
    sleepBody: chefSleep,
    propNormal: chefHat,
  }),
  activityNames: ['Nghĩ thực đơn mới', 'Nêm nếm món code', 'Ngồi nghỉ ca bếp'],
  particleProfile: { colors: ['#fef08a', '#fb923c'], style: 'star', idleRate: 0.35 },
  voiceLines: [
    'Món code hôm nay nêm gia vị vừa khéo!',
    'Đừng quên ăn tối đúng giờ nha!',
    'Bếp trưởng đang giữ nhiệt cực ổn!',
  ],
  pokeLines: ['Ấy! Rơi mũ đầu bếp mất!', 'Đang bận đảo chảo mà!'],
});

// 2. Astro Explorer
const astroBody = (pose: 'stand' | 'walkA' | 'walkB' | 'grab' | 'sit') =>
  createGrid((g) => {
    drawBaseChibiBody(g, { headColor: 'W', torsoColor: 'W', accentColor: 'B', pantsColor: 'W', shoeColor: 'S', pose });
    g.roundedRect(8, 7, 16, 12, 'W');
    g.roundedRect(10, 10, 12, 7, 'G');
    g.rect(11, 11, 3, 2, 'Y');
  });

const empty = createGrid(() => {});

const astroExplorer = createThemedPet({
  id: 'astro-explorer',
  name: 'Phi Hành Gia',
  subtitle: 'Nhà thám hiểm không gian',
  theme: 'professions',
  badgeColor: '#38bdf8',
  palette: {
    W: '#f8fafc',
    S: '#94a3b8',
    B: '#38bdf8',
    G: '#f59e0b',
    Y: '#fef08a',
    E: '#1e293b',
    F: '#f8fafc',
    C: '#f8fafc',
    A: '#38bdf8',
    P: '#f8fafc',
    D: '#94a3b8',
  },
  animations: buildStandardAnimations({
    standBody: astroBody('stand'),
    walkABody: astroBody('walkA'),
    walkBBody: astroBody('walkB'),
    grabBody: astroBody('grab'),
    sleepBody: astroBody('sit'),
    faceNormal: empty,
    faceFocus: empty,
    faceBlink: empty,
    faceHappy: empty,
    faceGrabbed: empty,
    faceSleep: empty,
  }),
  activityNames: ['Quan sát quỹ đạo', 'Kiểm tra bộ đàm', 'Ngủ không trọng lực'],
  particleProfile: { colors: ['#fef08a', '#38bdf8'], style: 'star', idleRate: 0.4 },
  voiceLines: [
    'Houston, mã nguồn đang rất sạch!',
    'Góc màn hình này view đẹp tuyệt!',
    'Không trọng lực nên nhẹ tênh luôn!',
  ],
  pokeLines: ['Đừng gõ lên mũ kính nha!', 'Tín hiệu kết nối 100%!'],
});

// 3. Cyber Medic
const medicProp = createGrid((g) => {
  // Cap with red cross + stethoscope
  g.rect(11, 5, 10, 4, 'W');
  g.rect(15, 6, 2, 2, 'R');
  g.set(14, 7, 'R');
  g.set(17, 7, 'R');
  g.rect(11, 19, 1, 4, 'B');
  g.rect(20, 19, 1, 4, 'B');
  g.rect(12, 22, 8, 1, 'B');
});

const cyberMedic = createThemedPet({
  id: 'cyber-medic',
  name: 'Bác Sĩ Tận Tâm',
  subtitle: 'Áo blouse trắng & ống nghe',
  theme: 'professions',
  badgeColor: '#ef4444',
  palette: {
    F: '#fde68a',
    W: '#ffffff',
    R: '#ef4444',
    B: '#38bdf8',
    C: '#ffffff',
    A: '#38bdf8',
    P: '#64748b',
    D: '#1e293b',
    E: '#0f172a',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: medicProp,
  }),
  activityNames: ['Trực phòng khám', 'Kiểm tra sức khỏe', 'Nghỉ giữa ca'],
  particleProfile: { colors: ['#fb7185', '#ffffff'], style: 'heart', idleRate: 0.35 },
  voiceLines: [
    'Ngồi thẳng lưng và uống nước đi nào!',
    'Nhớ chớp mắt mỗi 20 phút nhé!',
    'Chẩn đoán: Code khỏe mạnh!',
  ],
  pokeLines: ['Đo nhịp tim cái nào~', 'Bác sĩ cũng cần nghỉ chút đó!'],
});

// 4. Fire Hero
const fireHelmet = createGrid((g) => {
  g.roundedRect(8, 4, 16, 6, 'R');
  g.rect(7, 8, 18, 2, 'R');
  g.rect(14, 5, 4, 3, 'Y');
});

const fireHero = createThemedPet({
  id: 'fire-hero',
  name: 'Lính Cứu Hỏa',
  subtitle: 'Đội mũ bảo hộ đỏ sọc vàng',
  theme: 'professions',
  badgeColor: '#dc2626',
  palette: {
    F: '#fde68a',
    R: '#dc2626',
    Y: '#facc15',
    C: '#991b1b',
    A: '#facc15',
    P: '#1e293b',
    D: '#0f172a',
    E: '#1c1917',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: fireHelmet,
  }),
  activityNames: ['Trực tổng đài', 'Kiểm tra vòi rồng', 'Nghỉ sau nhiệm vụ'],
  particleProfile: { colors: ['#facc15', '#fb923c'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Có hotfix cháy production thì gọi mình!',
    'Luôn sẵn sàng dập tắt mọi bug!',
    'An toàn là trên hết nhé bạn!',
  ],
  pokeLines: ['Báo động! Nhưng không có cháy đâu!', 'Mũ bảo hộ chắc chắn lắm!'],
});

// 5. Code Wizard
const wizardProp = createGrid((g) => {
  // Pointy purple hat
  g.rect(7, 7, 18, 2, 'M');
  g.rect(10, 4, 12, 3, 'M');
  g.rect(13, 1, 6, 3, 'M');
  g.rect(11, 6, 10, 1, 'Y');
  // Magic staff
  g.rect(25, 13, 2, 16, 'D');
  g.rect(24, 10, 4, 3, 'B');
  g.rect(25, 11, 2, 1, 'Y');
});

const codeWizard = createThemedPet({
  id: 'code-wizard',
  name: 'Pháp Sư Code',
  subtitle: 'Mũ phù thủy tím & gậy phép',
  theme: 'professions',
  badgeColor: '#a855f7',
  palette: {
    F: '#fde68a',
    M: '#7e22ce',
    C: '#6b21a8',
    A: '#facc15',
    Y: '#fef08a',
    B: '#38bdf8',
    P: '#4c1d95',
    D: '#78350f',
    E: '#1e293b',
    W: '#ffffff',
    R: '#f472b6',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: wizardProp,
  }),
  activityNames: ['Đọc sách phép thuật', 'Niệm chú compile', 'Thiền hồi mana'],
  particleProfile: { colors: ['#c084fc', '#fef08a', '#38bdf8'], style: 'star', idleRate: 0.45 },
  voiceLines: [
    'Úm ba la... Refactor sạch đẹp!',
    'Mana đang hồi đầy 100%!',
    'Ma thuật TypeScript không làm khó được ta!',
  ],
  pokeLines: ['Chọc vào gậy phép là nổ sao đó!', 'Abracadabra~'],
});

export const PROFESSION_PETS: readonly PetDefinition[] = [
  pixelChef,
  astroExplorer,
  cyberMedic,
  fireHero,
  codeWizard,
];
