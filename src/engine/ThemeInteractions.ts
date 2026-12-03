import { ParticleStyle, PetThemeId } from '../pets/types';

export interface PetThemeMeta {
  id: PetThemeId;
  name: string;
  shortName: string;
  color: string;
  description: string;
  particleStyle: ParticleStyle;
  particleColors: readonly string[];
}

export const PET_THEMES: readonly PetThemeMeta[] = [
  {
    id: 'classic',
    name: 'Nguyên bản',
    shortName: 'Nguyên bản',
    color: '#38bdf8',
    description: 'Bộ linh vật V1: ByteBot, KuroNeko, EmberSlime',
    particleStyle: 'spark',
    particleColors: ['#38bdf8', '#e879f9', '#fb923c'],
  },
  {
    id: 'animals',
    name: 'Động vật',
    shortName: 'Động vật',
    color: '#4ade80',
    description: 'Các bạn thú nhỏ đáng yêu và hiền hòa',
    particleStyle: 'heart',
    particleColors: ['#f472b6', '#fb7185', '#fde047'],
  },
  {
    id: 'vehicles',
    name: 'Phương tiện',
    shortName: 'Phương tiện',
    color: '#60a5fa',
    description: 'Xe, tàu, đĩa bay và trực thăng mini 2.5D',
    particleStyle: 'spark',
    particleColors: ['#38bdf8', '#fde047', '#93c5fd'],
  },
  {
    id: 'professions',
    name: 'Nghề nghiệp',
    shortName: 'Nghề nghiệp',
    color: '#c084fc',
    description: 'Đầu bếp, phi hành gia, bác sĩ, cứu hỏa & pháp sư',
    particleStyle: 'star',
    particleColors: ['#c084fc', '#fde047', '#38bdf8'],
  },
  {
    id: 'food',
    name: 'Món ăn',
    shortName: 'Món ăn',
    color: '#fb923c',
    description: 'Ẩm thực nóng hổi thơm ngon tỏa khói nhẹ',
    particleStyle: 'steam',
    particleColors: ['#f8fafc', '#fed7aa', '#fde68a'],
  },
  {
    id: 'cartoon',
    name: 'Hoạt hình',
    shortName: 'Hoạt hình',
    color: '#facc15',
    description: 'Nhân vật chibi phong cách hoạt hình kinh điển',
    particleStyle: 'star',
    particleColors: ['#facc15', '#38bdf8', '#f472b6'],
  },
  {
    id: 'football',
    name: 'Cầu thủ bóng đá',
    shortName: 'Bóng đá',
    color: '#34d399',
    description: 'Đội hình sân cỏ phối hợp ăn ý cùng trái bóng',
    particleStyle: 'ball',
    particleColors: ['#ffffff', '#34d399', '#fde047'],
  },
  {
    id: 'sports',
    name: 'Thể thao',
    shortName: 'Thể thao',
    color: '#f87171',
    description: 'Vận động viên bóng rổ, cầu lông, boxing, trượt ván & bơi',
    particleStyle: 'spark',
    particleColors: ['#fb923c', '#38bdf8', '#fde047'],
  },
];

export const THEME_DIALOGUES: Record<PetThemeId, ReadonlyArray<readonly [string, string]>> = {
  classic: [
    ['Hệ thống ổn định 100%!', 'Mình cũng đang chạy cực mượt!'],
    ['Đang giữ nhịp code cùng bạn!', 'Nhớ nghỉ ngơi chút nhé!'],
    ['Ping! Có tín hiệu đồng bộ!', 'Pong! Luôn sẵn sàng hỗ trợ!'],
  ],
  animals: [
    ['Này bạn nhỏ, hôm nay ấm ghê!', 'Gật gù~ Chơi chung vui quá!'],
    ['Ngửi thấy mùi đồ ăn ngon!', 'Chia mình một miếng với nha!'],
    ['Cùng ngồi phơi nắng chút nào!', 'Êm ái quá, muốn ngủ gật luôn!'],
  ],
  vehicles: [
    ['Bíp bíp! Nhường đường chút nào!', 'Ok! Giữ khoảng cách an toàn nhé!'],
    ['Động cơ đã nạp đủ năng lượng!', 'Chuẩn bị xuất phát thôi!'],
    ['Đèn tín hiệu xanh rồi kìa!', 'Lướt êm như gió luôn!'],
  ],
  professions: [
    ['Ca trực hôm nay thế nào rồi?', 'Mọi thứ vẫn trong tầm kiểm soát!'],
    ['Cùng hợp lực hoàn thành task nhé!', 'Nhất trí! Team mình ăn ý nhất!'],
    ['Làm xong việc nhớ uống nước!', 'Cảm ơn đồng nghiệp nhiều nha!'],
  ],
  food: [
    ['Mùi thơm nức mũi luôn nè!', 'Món nào cũng hấp dẫn hết trơn!'],
    ['Nóng hổi vừa thổi vừa ăn!', 'Hợp khẩu vị buổi tối quá trời!'],
    ['Combo này đủ năng lượng code!', 'Chúc bạn ngon miệng nha!'],
  ],
  cartoon: [
    ['Tuyệt chiêu đồng đội kích hoạt!', 'Sức mạnh tình bạn lên cấp rồi!'],
    ['Sẵn sàng cho tập mới chưa?', 'Lên đường phiêu lưu thôi nào!'],
    ['Haha, cảnh này quen quá đi!', 'Chibi tụ họp là vui nhất!'],
  ],
  football: [
    ['Chuyền một đường chọc khe nào!', 'Nhận bóng gọn rồi, sút đây!'],
    ['Bật tường 1-2 ăn ý quá!', 'Vào!! Pha phối hợp đỉnh cao!'],
    ['Giữ cự ly đội hình thật tốt!', 'Clean sheet trận này chắc luôn!'],
  ],
  sports: [
    ['Hôm nay tập luyện thêm hiệp nữa!', 'Ok! Cùng phá kỷ lục cá nhân nào!'],
    ['Tinh thần Fair-Play trên hết!', 'Cố lên, đừng bỏ cuộc nhé!'],
    ['Khởi động kỹ trước khi đấu!', 'Sẵn sàng bứt phá giới hạn!'],
  ],
};

export function getThemeMeta(themeId: PetThemeId): PetThemeMeta {
  return PET_THEMES.find((t) => t.id === themeId) ?? PET_THEMES[0];
}

export function pickThemeDialogue(themeId: PetThemeId): {
  lineA: string;
  lineB: string;
  particleStyle: ParticleStyle;
  particleColors: readonly string[];
} {
  const meta = getThemeMeta(themeId);
  const pairs = THEME_DIALOGUES[themeId] ?? THEME_DIALOGUES.classic;
  const pair = pairs[Math.floor(Math.random() * pairs.length)];
  return {
    lineA: pair[0],
    lineB: pair[1],
    particleStyle: meta.particleStyle,
    particleColors: meta.particleColors,
  };
}
