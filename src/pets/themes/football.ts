import { createGrid } from '../pixelBuilder';
import { PetDefinition, PetThemeId } from '../types';
import { buildStandardAnimations, createThemedPet, drawBaseChibiBody } from './sharedChibi';

function createFootballer(opts: {
  id: string;
  name: string;
  subtitle: string;
  theme?: PetThemeId;
  badgeColor: string;
  hairColor: string;
  jerseyColor: string;
  stripeColor: string;
  shortsColor: string;
  bootsColor: string;
  gloveColor?: string;
  starChest?: boolean;
  voiceLines: readonly string[];
  pokeLines: readonly string[];
}): PetDefinition {
  const buildBody = (pose: 'stand' | 'walkA' | 'walkB' | 'grab' | 'sit', withBall = false) =>
    createGrid((g) => {
      drawBaseChibiBody(g, {
        headColor: 'F',
        torsoColor: 'C',
        accentColor: 'A',
        pantsColor: 'P',
        shoeColor: 'D',
        pose,
      });
      // Hair
      g.rect(9, 6, 14, 3, 'H');
      g.rect(8, 8, 2, 4, 'H');
      g.rect(22, 8, 2, 4, 'H');
      // Jersey stripes or star
      if (opts.starChest) {
        g.rect(15, 21, 2, 3, 'A');
        g.rect(14, 22, 4, 1, 'A');
      } else {
        g.rect(12, 19, 2, 7, 'A');
        g.rect(18, 19, 2, 7, 'A');
      }
      if (opts.gloveColor) {
        g.rect(7, 23, 3, 3, 'G');
        g.rect(22, 23, 3, 3, 'G');
      }
      if (withBall && pose !== 'grab') {
        g.ellipse(25, 28, 3, 3, 'W');
        g.rect(24, 27, 2, 2, 'E');
      }
    });

  return createThemedPet({
    id: opts.id,
    name: opts.name,
    subtitle: opts.subtitle,
    theme: 'football',
    badgeColor: opts.badgeColor,
    palette: {
      F: '#fde68a',
      H: opts.hairColor,
      C: opts.jerseyColor,
      A: opts.stripeColor,
      P: opts.shortsColor,
      D: opts.bootsColor,
      G: opts.gloveColor ?? opts.jerseyColor,
      W: '#ffffff',
      E: '#0f172a',
      R: '#fb7185',
    },
    animations: buildStandardAnimations({
      standBody: buildBody('stand', true),
      focusBody: buildBody('stand', true),
      walkABody: buildBody('walkA', true),
      walkBBody: buildBody('walkB', true),
      grabBody: buildBody('grab', false),
      sleepBody: buildBody('sit', true),
    }),
    activityNames: ['Khởi động sân cỏ', 'Giữ nhịp trái bóng', 'Nghỉ giữa hiệp'],
    particleProfile: { colors: ['#ffffff', opts.badgeColor], style: 'ball', idleRate: 0.3 },
    voiceLines: opts.voiceLines,
    pokeLines: opts.pokeLines,
  });
}

const striker10 = createFootballer({
  id: 'striker-10',
  name: 'Tiền Đạo Số 10',
  subtitle: 'Áo sọc xanh trắng giữ bóng',
  theme: 'football',
  badgeColor: '#38bdf8',
  hairColor: '#451a03',
  jerseyColor: '#f8fafc',
  stripeColor: '#38bdf8',
  shortsColor: '#0f172a',
  bootsColor: '#0284c7',
  voiceLines: [
    'Đường chuyền dọn cỗ sẵn sàng rồi!',
    'Giữ trái bóng gọn dưới chân nè!',
    'Hiệp 2 còn nhiều bàn thắng đẹp!',
  ],
  pokeLines: ['Ối! Đừng phạm lỗi với số 10 chứ!', 'Lừa bóng qua cái vèo!'],
});

const winger7 = createFootballer({
  id: 'winger-7',
  name: 'Siêu Sao Số 7',
  subtitle: 'Áo đỏ đen tốc độ cao',
  theme: 'football',
  badgeColor: '#ef4444',
  hairColor: '#1c1917',
  jerseyColor: '#dc2626',
  stripeColor: '#18181b',
  shortsColor: '#f8fafc',
  bootsColor: '#ef4444',
  voiceLines: [
    'Siuuu~ Tốc độ xử lý cực cháy!',
    'Tập trung dứt điểm mục tiêu hôm nay!',
    'Kỷ luật tạo nên nhà vô địch!',
  ],
  pokeLines: ['Siuuu! Đừng chạm vai tui!', 'Sẵn sàng sút phạt ngay!'],
});

const sambaKing = createFootballer({
  id: 'samba-king',
  name: 'Vũ Công Samba',
  subtitle: 'Áo vàng xanh vũ điệu sân cỏ',
  theme: 'football',
  badgeColor: '#facc15',
  hairColor: '#292524',
  jerseyColor: '#facc15',
  stripeColor: '#16a34a',
  shortsColor: '#2563eb',
  bootsColor: '#16a34a',
  voiceLines: [
    'Tâng bóng nhịp nhàng như điệu Samba!',
    'Chơi bóng là phải vui hết mình!',
    'Kỹ thuật 5 sao, bug không qua nổi!',
  ],
  pokeLines: ['Ginga! Né cú chọc cực mượt!', 'Nhảy điệu Samba chút nào!'],
});

const keeper1 = createFootballer({
  id: 'keeper-1',
  name: 'Thủ Môn Số 1',
  subtitle: 'Áo xanh neon găng tay thép',
  theme: 'football',
  badgeColor: '#22c55e',
  hairColor: '#78350f',
  jerseyColor: '#22c55e',
  stripeColor: '#0f172a',
  shortsColor: '#1e293b',
  bootsColor: '#22c55e',
  gloveColor: '#fde047',
  voiceLines: [
    'Khung thành sạch lưới 100%!',
    'Mọi exception đều bị bắt gọn!',
    'Găng tay phản xạ siêu nhanh!',
  ],
  pokeLines: ['Bắt dính luôn nha!', 'Không lọt trái nào đâu!'],
});

const vnCaptain = createFootballer({
  id: 'vn-captain',
  name: 'Chiến Binh Sao Vàng',
  subtitle: 'Áo đỏ sao vàng rực rỡ',
  theme: 'football',
  badgeColor: '#ef4444',
  hairColor: '#18181b',
  jerseyColor: '#dc2626',
  stripeColor: '#facc15',
  shortsColor: '#dc2626',
  bootsColor: '#facc15',
  starChest: true,
  voiceLines: [
    'Tinh thần chiến binh không bao giờ bỏ cuộc!',
    'Vững vàng như hàng thủ đội nhà!',
    'Chạy hết mình vì màu cờ sắc áo!',
  ],
  pokeLines: ['Vào trận luôn nào!', 'Ngôi sao vàng tỏa sáng!'],
});

export const FOOTBALL_PETS: readonly PetDefinition[] = [
  striker10,
  winger7,
  sambaKing,
  keeper1,
  vnCaptain,
];
