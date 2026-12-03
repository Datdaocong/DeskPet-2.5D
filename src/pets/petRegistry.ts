import { byteBot } from './byteBot';
import { PetDefinition, PetThemeId } from './types';

export interface PetCatalogItem {
  id: string;
  name: string;
  subtitle: string;
  theme: PetThemeId;
  badgeColor: string;
}

export const DEFAULT_PET_ID = byteBot.id;
export const DEFAULT_PET: PetDefinition = byteBot;

export const PET_CATALOG: readonly PetCatalogItem[] = [
  { id: 'bytebot', name: 'ByteBot', subtitle: 'Robot AI Lập trình viên', theme: 'classic', badgeColor: '#22d3ee' },
  { id: 'kuroneko', name: 'KuroNeko', subtitle: 'Mèo Đen Đeo Tai Nghe', theme: 'classic', badgeColor: '#e879f9' },
  { id: 'emberslime', name: 'EmberSlime', subtitle: 'Slime Lửa Khối Lập Phương', theme: 'classic', badgeColor: '#fb923c' },

  { id: 'shiba-inu', name: 'Shiba Inu', subtitle: 'Cún Shiba khăn đỏ', theme: 'animals', badgeColor: '#f59e0b' },
  { id: 'red-panda', name: 'Gấu Trúc Đỏ', subtitle: 'Gấu trúc đỏ đuôi sọc', theme: 'animals', badgeColor: '#ea580c' },
  { id: 'lotus-duck', name: 'Vịt Lá Sen', subtitle: 'Vịt vàng đội lá sen', theme: 'animals', badgeColor: '#eab308' },
  { id: 'frost-fox', name: 'Cáo Tuyết', subtitle: 'Cáo trắng mắt băng', theme: 'animals', badgeColor: '#bae6fd' },
  { id: 'mochi-frog', name: 'Ếch Mochi', subtitle: 'Hoàng tử ếch xanh', theme: 'animals', badgeColor: '#4ade80' },

  { id: 'pixel-coupe', name: 'Pixel Coupe', subtitle: 'Xe thể thao retro 2.5D', theme: 'vehicles', badgeColor: '#ef4444' },
  { id: 'mini-train', name: 'Tàu Cao Tốc', subtitle: 'Đầu tàu Shinkansen mini', theme: 'vehicles', badgeColor: '#3b82f6' },
  { id: 'mint-scooter', name: 'Xe Tay Ga Mint', subtitle: 'Scooter cổ điển xanh bạc hà', theme: 'vehicles', badgeColor: '#2dd4bf' },
  { id: 'pocket-ufo', name: 'Đĩa Bay UFO', subtitle: 'Đĩa bay mini phát sáng', theme: 'vehicles', badgeColor: '#22d3ee' },
  { id: 'chopper-bot', name: 'Trực Thăng Mini', subtitle: 'Trực thăng cứu hộ vàng', theme: 'vehicles', badgeColor: '#facc15' },

  { id: 'pixel-chef', name: 'Đầu Bếp Pixel', subtitle: 'Bếp trưởng mũ trắng', theme: 'professions', badgeColor: '#f8fafc' },
  { id: 'astro-explorer', name: 'Phi Hành Gia', subtitle: 'Nhà thám hiểm không gian', theme: 'professions', badgeColor: '#38bdf8' },
  { id: 'cyber-medic', name: 'Bác Sĩ Tận Tâm', subtitle: 'Áo blouse trắng & ống nghe', theme: 'professions', badgeColor: '#ef4444' },
  { id: 'fire-hero', name: 'Lính Cứu Hỏa', subtitle: 'Đội mũ bảo hộ đỏ sọc vàng', theme: 'professions', badgeColor: '#dc2626' },
  { id: 'code-wizard', name: 'Pháp Sư Code', subtitle: 'Mũ phù thủy tím & gậy phép', theme: 'professions', badgeColor: '#a855f7' },

  { id: 'pho-bowl', name: 'Bát Phở Nóng', subtitle: 'Phở bò nghi ngút khói', theme: 'food', badgeColor: '#38bdf8' },
  { id: 'banh-mi', name: 'Bánh Mì Giòn', subtitle: 'Ổ bánh mì đầy ắp nhân', theme: 'food', badgeColor: '#d97706' },
  { id: 'boba-cup', name: 'Trà Sữa Trân Châu', subtitle: 'Ly full topping đường đen', theme: 'food', badgeColor: '#d4a373' },
  { id: 'ramen-cup', name: 'Tô Mì Ramen', subtitle: 'Mì Nhật trứng lòng đào', theme: 'food', badgeColor: '#dc2626' },
  { id: 'salmon-sushi', name: 'Sushi Cá Hồi', subtitle: 'Nigiri cá hồi tươi rói', theme: 'food', badgeColor: '#fb923c' },

  { id: 'robo-cat', name: 'Mèo Máy Xanh', subtitle: 'Mèo robot túi thần kỳ', theme: 'cartoon', badgeColor: '#0ea5e9' },
  { id: 'pika-spark', name: 'Sóc Điện Vàng', subtitle: 'Sóc điện má đỏ tia chớp', theme: 'cartoon', badgeColor: '#facc15' },
  { id: 'straw-pirate', name: 'Thuyền Trưởng Mũ Rơm', subtitle: 'Hải tặc mũ rơm vui tính', theme: 'cartoon', badgeColor: '#f59e0b' },
  { id: 'leaf-ninja', name: 'Ninja Làng Lá', subtitle: 'Nhẫn giả băng trán & áo cam', theme: 'cartoon', badgeColor: '#f97316' },
  { id: 'chibi-knight', name: 'Hiệp Sĩ Chibi', subtitle: 'Giáp bạc mào đỏ cầm kiếm', theme: 'cartoon', badgeColor: '#94a3b8' },

  { id: 'striker-10', name: 'Tiền Đạo Số 10', subtitle: 'Áo sọc xanh trắng giữ bóng', theme: 'football', badgeColor: '#38bdf8' },
  { id: 'winger-7', name: 'Siêu Sao Số 7', subtitle: 'Áo đỏ đen tốc độ cao', theme: 'football', badgeColor: '#ef4444' },
  { id: 'samba-king', name: 'Vũ Công Samba', subtitle: 'Áo vàng xanh vũ điệu sân cỏ', theme: 'football', badgeColor: '#facc15' },
  { id: 'keeper-1', name: 'Thủ Môn Số 1', subtitle: 'Áo xanh neon găng tay thép', theme: 'football', badgeColor: '#22c55e' },
  { id: 'vn-captain', name: 'Chiến Binh Sao Vàng', subtitle: 'Áo đỏ sao vàng rực rỡ', theme: 'football', badgeColor: '#ef4444' },

  { id: 'hoop-star', name: 'Ngôi Sao Bóng Rổ', subtitle: 'Áo cam cầm bóng rổ', theme: 'sports', badgeColor: '#f97316' },
  { id: 'shuttle-ace', name: 'Cao Thủ Cầu Lông', subtitle: 'Cầm vợt nhẹ tênh', theme: 'sports', badgeColor: '#38bdf8' },
  { id: 'box-champ', name: 'Võ Sĩ Quyền Anh', subtitle: 'Găng đỏ & băng trán chiến binh', theme: 'sports', badgeColor: '#ef4444' },
  { id: 'skate-kid', name: 'Cậu Bé Trượt Ván', subtitle: 'Mũ lưỡi trai & ván trượt 2.5D', theme: 'sports', badgeColor: '#14b8a6' },
  { id: 'swim-pro', name: 'Kình Ngư Bơi Lội', subtitle: 'Mũ bơi & kính bơi xanh biển', theme: 'sports', badgeColor: '#06b6d4' },
];

const PET_CACHE = new Map<string, PetDefinition>([[byteBot.id, byteBot]]);
const THEME_CACHE = new Map<PetThemeId, readonly PetDefinition[]>();
const THEME_IN_FLIGHT = new Map<PetThemeId, Promise<readonly PetDefinition[]>>();

const THEME_IMPORTERS: Record<PetThemeId, () => Promise<readonly PetDefinition[]>> = {
  classic: async () => {
    const [{ kuroNeko }, { emberSlime }] = await Promise.all([
      import('./kuroNeko'),
      import('./emberSlime'),
    ]);
    return [byteBot, kuroNeko, emberSlime];
  },
  animals: async () => (await import('./themes/animals')).ANIMAL_PETS,
  vehicles: async () => (await import('./themes/vehicles')).VEHICLE_PETS,
  professions: async () => (await import('./themes/professions')).PROFESSION_PETS,
  food: async () => (await import('./themes/food')).FOOD_PETS,
  cartoon: async () => (await import('./themes/cartoon')).CARTOON_PETS,
  football: async () => (await import('./themes/football')).FOOTBALL_PETS,
  sports: async () => (await import('./themes/sports')).SPORTS_PETS,
};

export function getPetCatalogItem(id: string): PetCatalogItem {
  return PET_CATALOG.find((item) => item.id === id) ?? PET_CATALOG[0];
}

export function getCachedPetById(id: string): PetDefinition | undefined {
  return PET_CACHE.get(id);
}

export async function loadThemePets(
  theme: PetThemeId | 'all',
): Promise<readonly PetDefinition[]> {
  if (theme === 'all') {
    const allThemes = Object.keys(THEME_IMPORTERS) as PetThemeId[];
    const lists = await Promise.all(allThemes.map((t) => loadThemePets(t)));
    return lists.flat();
  }

  const cached = THEME_CACHE.get(theme);
  if (cached) return cached;

  let pending = THEME_IN_FLIGHT.get(theme);
  if (!pending) {
    pending = THEME_IMPORTERS[theme]().then((pets) => {
      for (const pet of pets) {
        PET_CACHE.set(pet.id, pet);
      }
      THEME_CACHE.set(theme, pets);
      THEME_IN_FLIGHT.delete(theme);
      return pets;
    });
    THEME_IN_FLIGHT.set(theme, pending);
  }
  return pending;
}

export async function loadPetById(id: string): Promise<PetDefinition> {
  const cached = PET_CACHE.get(id);
  if (cached) return cached;

  const meta = getPetCatalogItem(id);
  await loadThemePets(meta.theme);
  return PET_CACHE.get(meta.id) ?? DEFAULT_PET;
}

export function getThemeCounts(): Record<PetThemeId | 'all', number> {
  const counts: Record<PetThemeId | 'all', number> = {
    all: PET_CATALOG.length,
    classic: 0,
    animals: 0,
    vehicles: 0,
    professions: 0,
    food: 0,
    cartoon: 0,
    football: 0,
    sports: 0,
  };
  for (const item of PET_CATALOG) {
    counts[item.theme]++;
  }
  return counts;
}
