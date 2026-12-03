import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildStandardAnimations, createThemedPet, drawBaseChibiBody } from './sharedChibi';

// 1. Hoop Star (Basketball)
const hoopProp = createGrid((g) => {
  g.rect(9, 8, 14, 2, 'R');
  // Basketball held on right side
  g.ellipse(25, 22, 3, 3, 'O');
  g.rect(23, 22, 5, 1, 'E');
  g.rect(25, 20, 1, 5, 'E');
});

const hoopStar = createThemedPet({
  id: 'hoop-star',
  name: 'Ngôi Sao Bóng Rổ',
  subtitle: 'Áo cam cầm bóng rổ',
  theme: 'sports',
  badgeColor: '#f97316',
  palette: {
    F: '#fde68a',
    C: '#f97316',
    A: '#ffffff',
    P: '#ea580c',
    D: '#ffffff',
    O: '#fb923c',
    R: '#ef4444',
    E: '#1c1917',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: hoopProp,
  }),
  activityNames: ['Xoay bóng đầu ngón tay', 'Ngắm rổ chuẩn xác', 'Nghỉ bên sân'],
  particleProfile: { colors: ['#fb923c', '#fde047'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Ném 3 điểm gọn ơ như merge PR!',
    'Giữ nhịp đập bóng thật đều!',
    'Cú dunk đẹp nhất buổi tối!',
  ],
  pokeLines: ['Swish! Trúng rổ rồi!', 'Đừng cướp bóng của mình chứ!'],
});

// 2. Shuttle Ace (Badminton)
const shuttleProp = createGrid((g) => {
  g.rect(9, 7, 14, 2, 'B');
  // Racket + shuttlecock
  g.rect(24, 18, 1, 6, 'D');
  g.ellipse(25, 14, 3, 4, 'S');
  g.rect(24, 12, 2, 4, 'B');
  g.rect(6, 21, 2, 2, 'W');
});

const shuttleAce = createThemedPet({
  id: 'shuttle-ace',
  name: 'Cao Thủ Cầu Lông',
  subtitle: 'Cầm vợt nhẹ tênh',
  theme: 'sports',
  badgeColor: '#38bdf8',
  palette: {
    F: '#fde68a',
    C: '#0284c7',
    A: '#38bdf8',
    P: '#0f172a',
    D: '#334155',
    B: '#38bdf8',
    S: '#e2e8f0',
    W: '#ffffff',
    E: '#0f172a',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: shuttleProp,
  }),
  activityNames: ['Tâng cầu nhẹ nhàng', 'Giữ vợt sẵn sàng', 'Nghỉ uống nước'],
  particleProfile: { colors: ['#38bdf8', '#ffffff'], style: 'spark', idleRate: 0.3 },
  voiceLines: [
    'Phản xạ nhanh như pha cầu lông!',
    'Đập cầu uy lực mà vẫn gọn gàng!',
    'Làm vài set cầu lông giải tỏa nhé!',
  ],
  pokeLines: ['Đỡ cầu cực khéo nè!', 'Vợt căng lưới chuẩn luôn!'],
});

// 3. Box Champ (Boxing)
const boxProp = createGrid((g) => {
  g.rect(9, 8, 14, 2, 'R');
  // Red boxing gloves
  g.roundedRect(5, 21, 4, 4, 'R');
  g.roundedRect(23, 21, 4, 4, 'R');
});

const boxChamp = createThemedPet({
  id: 'box-champ',
  name: 'Võ Sĩ Quyền Anh',
  subtitle: 'Găng đỏ & băng trán chiến binh',
  theme: 'sports',
  badgeColor: '#ef4444',
  palette: {
    F: '#fde68a',
    C: '#1e293b',
    A: '#ef4444',
    P: '#dc2626',
    D: '#0f172a',
    R: '#ef4444',
    E: '#0f172a',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: boxProp,
  }),
  activityNames: ['Giữ thế thủ gọn', 'Đấm gió nhẹ nhàng', 'Nghỉ góc võ đài'],
  particleProfile: { colors: ['#f87171', '#fde047'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Knock-out mọi bug cứng đầu!',
    'Giữ vững nhịp thở qua từng hiệp!',
    'Đôi găng đỏ không ngại thử thách!',
  ],
  pokeLines: ['Hự! Phản đòn nhẹ cái nha!', 'Găng êm lắm không đau đâu!'],
});

// 4. Skate Kid (Skateboarding)
const skateStand = createGrid((g) => {
  drawBaseChibiBody(g, { pose: 'stand' });
  // Skateboard underneath feet
  g.rect(6, 29, 20, 2, 'O');
  g.rect(9, 31, 3, 1, 'W');
  g.rect(20, 31, 3, 1, 'W');
});

const skateProp = createGrid((g) => {
  // Backwards cap
  g.rect(8, 6, 14, 3, 'C');
  g.rect(6, 8, 5, 1, 'A');
});

const skateKid = createThemedPet({
  id: 'skate-kid',
  name: 'Cậu Bé Trượt Ván',
  subtitle: 'Mũ lưỡi trai & ván trượt 2.5D',
  theme: 'sports',
  badgeColor: '#14b8a6',
  palette: {
    F: '#fde68a',
    C: '#14b8a6',
    A: '#fde047',
    P: '#334155',
    D: '#0f172a',
    O: '#f97316',
    E: '#0f172a',
    W: '#ffffff',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: skateStand,
    walkABody: skateStand,
    walkBBody: skateStand,
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: skateProp,
  }),
  activityNames: ['Đứng thăng bằng', 'Ngắm ván trượt', 'Ngồi lên ván nghỉ'],
  particleProfile: { colors: ['#2dd4bf', '#fde047'], style: 'star', idleRate: 0.3 },
  voiceLines: [
    'Đứng thăng bằng siêu ổn trên ván!',
    'Không phóng vù vù nữa, ngoan lắm!',
    'Chill cùng vibe đường phố nhé!',
  ],
  pokeLines: ['Suýt thì làm cú Ollie rồi!', 'Ván trượt xịn sò luôn!'],
});

// 5. Swim Pro (Swimming)
const swimProp = createGrid((g) => {
  // Swim cap + blue goggles on forehead
  g.roundedRect(9, 6, 14, 4, 'B');
  g.rect(10, 9, 5, 3, 'W');
  g.rect(17, 9, 5, 3, 'W');
  g.rect(11, 10, 3, 1, 'B');
  g.rect(18, 10, 3, 1, 'B');
});

const swimPro = createThemedPet({
  id: 'swim-pro',
  name: 'Kình Ngư Bơi Lội',
  subtitle: 'Mũ bơi & kính bơi xanh biển',
  theme: 'sports',
  badgeColor: '#06b6d4',
  palette: {
    F: '#fde68a',
    B: '#06b6d4',
    C: '#0891b2',
    A: '#bae6fd',
    P: '#0e7490',
    D: '#0891b2',
    E: '#0f172a',
    W: '#e0f2fe',
    R: '#fb7185',
  },
  animations: buildStandardAnimations({
    standBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'stand' })),
    walkABody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkA' })),
    walkBBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'walkB' })),
    grabBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'grab' })),
    sleepBody: createGrid((g) => drawBaseChibiBody(g, { pose: 'sit' })),
    propNormal: swimProp,
  }),
  activityNames: ['Khởi động vai', 'Điều chỉnh kính bơi', 'Thả lỏng cơ bắp'],
  particleProfile: { colors: ['#67e8f9', '#bae6fd'], style: 'droplet', idleRate: 0.4 },
  voiceLines: [
    'Lướt êm như sải tay dưới làn nước mát!',
    'Uống đủ nước mỗi ngày nhé bạn!',
    'Nhịp thở đều giúp tỉnh táo cả ngày!',
  ],
  pokeLines: ['Bắn nước tung tóe nè!', 'Kính bơi chống sương mù luôn!'],
});

export const SPORTS_PETS: readonly PetDefinition[] = [
  hoopStar,
  shuttleAce,
  boxChamp,
  skateKid,
  swimPro,
];
