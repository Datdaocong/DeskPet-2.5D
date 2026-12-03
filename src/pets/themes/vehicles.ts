import { createGrid } from '../pixelBuilder';
import { PetDefinition } from '../types';
import { buildStandardAnimations, createThemedPet } from './sharedChibi';

const emptyGrid = createGrid(() => {});

// 1. Pixel Coupe
const coupeBody = createGrid((g) => {
  g.roundedRect(8, 13, 15, 6, 'R');
  g.rect(10, 14, 11, 4, 'G');
  g.roundedRect(4, 19, 24, 7, 'R');
  g.rect(26, 21, 2, 2, 'Y');
  g.rect(4, 21, 2, 2, 'O');
  g.rect(6, 25, 20, 1, 'D');
  // Wheels
  g.ellipse(9, 27, 3, 3, 'D');
  g.ellipse(23, 27, 3, 3, 'D');
  g.rect(8, 26, 2, 2, 'S');
  g.rect(22, 26, 2, 2, 'S');
});

const coupeLightsOn = createGrid((g) => {
  g.rect(27, 20, 3, 4, 'Y');
});

const pixelCoupe = createThemedPet({
  id: 'pixel-coupe',
  name: 'Pixel Coupe',
  subtitle: 'Xe thể thao retro 2.5D',
  theme: 'vehicles',
  badgeColor: '#ef4444',
  palette: {
    R: '#ef4444',
    G: '#bae6fd',
    D: '#1e293b',
    S: '#cbd5e1',
    Y: '#fef08a',
    O: '#fb923c',
  },
  animations: buildStandardAnimations({
    standBody: coupeBody,
    walkABody: coupeBody,
    walkBBody: coupeBody,
    grabBody: coupeBody,
    sleepBody: coupeBody,
    faceNormal: emptyGrid,
    faceFocus: coupeLightsOn,
    faceBlink: emptyGrid,
    faceHappy: coupeLightsOn,
    faceGrabbed: coupeLightsOn,
    faceSleep: emptyGrid,
  }),
  activityNames: ['Đỗ xe chờ lệnh', 'Bật đèn pha LED', 'Tắt máy nghỉ ngơi'],
  particleProfile: { colors: ['#fef08a', '#94a3b8'], style: 'spark', idleRate: 0.35 },
  voiceLines: [
    'Vroom~ Sẵn sàng tăng tốc cùng bạn!',
    'Đỗ gọn góc màn hình, không chắn code!',
    'Nhớ thắt dây an toàn trước khi deploy!',
  ],
  pokeLines: ['Bíp bíp! Đừng nhấn còi liên tục!', 'Đèn pha sáng choang luôn!'],
});

// 2. Mini Train
const trainBody = createGrid((g) => {
  g.roundedRect(5, 13, 22, 13, 'W');
  g.rect(5, 19, 22, 3, 'B');
  g.rect(19, 14, 7, 4, 'G');
  g.rect(8, 15, 4, 3, 'G');
  g.rect(13, 15, 4, 3, 'G');
  g.rect(25, 22, 2, 2, 'Y');
  g.rect(5, 26, 22, 2, 'D');
  g.rect(7, 28, 4, 2, 'S');
  g.rect(14, 28, 4, 2, 'S');
  g.rect(21, 28, 4, 2, 'S');
});

const trainFocus = createGrid((g) => {
  g.rect(26, 21, 3, 3, 'Y');
  g.rect(8, 15, 4, 3, 'Y');
});

const miniTrain = createThemedPet({
  id: 'mini-train',
  name: 'Tàu Cao Tốc',
  subtitle: 'Đầu tàu Shinkansen mini',
  theme: 'vehicles',
  badgeColor: '#3b82f6',
  palette: {
    W: '#f8fafc',
    B: '#2563eb',
    G: '#38bdf8',
    D: '#334155',
    S: '#94a3b8',
    Y: '#fde047',
  },
  animations: buildStandardAnimations({
    standBody: trainBody,
    walkABody: trainBody,
    walkBBody: trainBody,
    grabBody: trainBody,
    sleepBody: trainBody,
    faceNormal: emptyGrid,
    faceFocus: trainFocus,
    faceBlink: emptyGrid,
    faceHappy: trainFocus,
    faceGrabbed: trainFocus,
    faceSleep: emptyGrid,
  }),
  activityNames: ['Đợi tại sân ga', 'Sáng đèn toa tàu', 'Nghỉ cuối tuyến'],
  particleProfile: { colors: ['#e2e8f0', '#93c5fd'], style: 'steam', idleRate: 0.45 },
  voiceLines: [
    'Tu tu~ Tàu đúng giờ từng giây!',
    'Pipeline đang chạy êm như đường ray!',
    'Ga tiếp theo: Release Production!',
  ],
  pokeLines: ['Xình xịch! Đừng kéo còi tàu!', 'Sáng đèn đón khách đây!'],
});

// 3. Mint Scooter
const scooterBody = createGrid((g) => {
  // Handlebar & headlight
  g.rect(19, 10, 3, 10, 'S');
  g.rect(21, 11, 3, 3, 'Y');
  // Mint body & seat
  g.roundedRect(7, 17, 15, 8, 'M');
  g.rect(8, 15, 8, 2, 'B');
  g.rect(14, 21, 6, 4, 'W');
  // Wheels
  g.ellipse(9, 27, 3, 3, 'D');
  g.ellipse(22, 27, 3, 3, 'D');
  g.rect(8, 26, 2, 2, 'S');
  g.rect(21, 26, 2, 2, 'S');
});

const mintScooter = createThemedPet({
  id: 'mint-scooter',
  name: 'Xe Tay Ga Mint',
  subtitle: 'Scooter cổ điển xanh bạc hà',
  theme: 'vehicles',
  badgeColor: '#2dd4bf',
  palette: {
    M: '#2dd4bf',
    W: '#f0fdfa',
    B: '#78350f',
    S: '#cbd5e1',
    D: '#1e293b',
    Y: '#fde047',
  },
  animations: buildStandardAnimations({
    standBody: scooterBody,
    walkABody: scooterBody,
    walkBBody: scooterBody,
    grabBody: scooterBody,
    sleepBody: scooterBody,
    faceNormal: emptyGrid,
    faceFocus: createGrid((g) => g.rect(23, 11, 3, 3, 'Y')),
    faceBlink: emptyGrid,
    faceHappy: createGrid((g) => g.rect(23, 11, 3, 3, 'Y')),
    faceGrabbed: emptyGrid,
    faceSleep: emptyGrid,
  }),
  activityNames: ['Dựng chân chống', 'Nháy đèn xi-nhan', 'Nghỉ bên vỉa hè'],
  particleProfile: { colors: ['#5eead4', '#fde047'], style: 'spark', idleRate: 0.3 },
  voiceLines: [
    'Màu mint dịu mắt hợp code đêm lắm!',
    'Đi dạo phố cuối tuần không bạn?',
    'Đậu gọn gàng ngay trên taskbar nè!',
  ],
  pokeLines: ['Bíp! Nhẹ tay với yên da nha!', 'Đèn tròn bật sáng rực luôn!'],
});

// 4. Pocket UFO
const ufoBody = createGrid((g) => {
  // Glass dome
  g.ellipse(16, 13, 6, 5, 'G');
  g.rect(13, 10, 3, 2, 'W');
  // Saucer ring
  g.ellipse(16, 19, 12, 4, 'S');
  g.rect(7, 19, 2, 1, 'C');
  g.rect(15, 19, 2, 1, 'C');
  g.rect(23, 19, 2, 1, 'C');
  g.rect(11, 23, 10, 2, 'D');
});

const ufoBeam = createGrid((g) => {
  g.rect(12, 25, 8, 5, 'C');
  g.rect(14, 25, 4, 5, 'W');
});

const pocketUfo = createThemedPet({
  id: 'pocket-ufo',
  name: 'Đĩa Bay UFO',
  subtitle: 'Đĩa bay mini phát sáng',
  theme: 'vehicles',
  badgeColor: '#22d3ee',
  palette: {
    G: '#38bdf8',
    W: '#e0f2fe',
    S: '#94a3b8',
    D: '#475569',
    C: '#22d3ee',
  },
  animations: buildStandardAnimations({
    standBody: ufoBody,
    walkABody: ufoBody,
    walkBBody: ufoBody,
    grabBody: ufoBody,
    sleepBody: ufoBody,
    faceNormal: emptyGrid,
    faceFocus: ufoBeam,
    faceBlink: emptyGrid,
    faceHappy: ufoBeam,
    faceGrabbed: ufoBeam,
    faceSleep: emptyGrid,
  }),
  activityNames: ['Bay lơ lửng êm', 'Quét tia sáng xanh', 'Tiết kiệm năng lượng'],
  particleProfile: { colors: ['#22d3ee', '#a5f3fc'], style: 'spark', idleRate: 0.5 },
  voiceLines: [
    'Đang quét tìm bug ẩn trên màn hình...',
    'Lơ lửng không tiếng động luôn!',
    'Tín hiệu từ vũ trụ: Code rất ổn!',
  ],
  pokeLines: ['Bắt được đĩa bay rồi kìa!', 'Chiếu tia tractor beam nè!'],
});

// 5. Chopper Bot
const chopperBody = createGrid((g) => {
  // Rotor mast + blades
  g.rect(15, 8, 2, 4, 'D');
  g.rect(5, 7, 22, 2, 'S');
  // Cabin
  g.roundedRect(10, 12, 14, 10, 'Y');
  g.rect(17, 13, 6, 5, 'G');
  // Tail boom
  g.rect(4, 16, 7, 3, 'Y');
  g.rect(3, 14, 2, 5, 'R');
  // Skids
  g.rect(12, 22, 2, 4, 'D');
  g.rect(20, 22, 2, 4, 'D');
  g.rect(9, 26, 16, 2, 'D');
});

const rotorSpin = createGrid((g) => {
  g.rect(8, 7, 16, 2, 'W');
});

const chopperBot = createThemedPet({
  id: 'chopper-bot',
  name: 'Trực Thăng Mini',
  subtitle: 'Trực thăng cứu hộ vàng',
  theme: 'vehicles',
  badgeColor: '#facc15',
  palette: {
    Y: '#facc15',
    G: '#bae6fd',
    R: '#ef4444',
    S: '#cbd5e1',
    D: '#334155',
    W: '#ffffff',
  },
  animations: buildStandardAnimations({
    standBody: chopperBody,
    walkABody: chopperBody,
    walkBBody: chopperBody,
    grabBody: chopperBody,
    sleepBody: chopperBody,
    faceNormal: emptyGrid,
    faceFocus: rotorSpin,
    faceBlink: emptyGrid,
    faceHappy: rotorSpin,
    faceGrabbed: rotorSpin,
    faceSleep: emptyGrid,
  }),
  activityNames: ['Đậu trên bãi đáp', 'Quay cánh quạt nhẹ', 'Tắt động cơ nghỉ'],
  particleProfile: { colors: ['#fef08a', '#cbd5e1'], style: 'spark', idleRate: 0.3 },
  voiceLines: [
    'Cánh quạt quay đều, gió mát rượi!',
    'Trực thăng cứu hộ bug khẩn cấp!',
    'Đậu vững chãi trên mép taskbar!',
  ],
  pokeLines: ['Đừng giữ cánh quạt lại nha!', 'Chuẩn bị cất cánh đây!'],
});

export const VEHICLE_PETS: readonly PetDefinition[] = [
  pixelCoupe,
  miniTrain,
  mintScooter,
  pocketUfo,
  chopperBot,
];
