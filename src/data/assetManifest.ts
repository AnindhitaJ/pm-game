import type { NpcId } from '../types/dialogue';
import type { LocationId } from '../types/game';
import type { DecorItemId, PlayerGender } from '../types/player';
import type {
  BackgroundId,
  CharacterExpression,
  StarterDecorId,
} from '../types/vn';

export interface AssetDescriptor {
  src: string;
  label: string;
  sublabel?: string;
  accentColor?: string;
}

export const BACKGROUND_MANIFEST: Record<BackgroundId, AssetDescriptor> = {
  'city/street-day.png': {
    src: '/assets/backgrounds/city/street-day.png',
    label: 'Kereta Menuju Kota Arunika',
    sublabel: 'Pagi Cerah · 1920×1080',
    accentColor: '#A8C5D5',
  },
  'city/street-night.png': {
    src: '/assets/backgrounds/city/street-night.png',
    label: 'Arunika Street — Malam',
    sublabel: 'Business District Night',
    accentColor: '#7252A5',
  },
  'apartment/main-day.png': {
    src: '/assets/backgrounds/apartment/main-day.png',
    label: 'Harmoni Residence — Pagi/Siang',
    sublabel: 'Studio Apartment · Arunika',
    accentColor: '#E8B8C6',
  },
  'apartment/main-night.png': {
    src: '/assets/backgrounds/apartment/main-night.png',
    label: 'Harmoni Residence — Malam',
    sublabel: 'Cozy Night · Istirahat',
    accentColor: '#7252A5',
  },
  'office/lobby-day.png': {
    src: '/assets/backgrounds/office/lobby-day.png',
    label: 'Lobi Kataloka Digital',
    sublabel: 'Business District · Pagi',
    accentColor: '#A88BCB',
  },
  'office/main-day.png': {
    src: '/assets/backgrounds/office/main-day.png',
    label: 'Kataloka Digital Office — Siang',
    sublabel: 'Open Workspace · 35 Karyawan',
    accentColor: '#A8C5D5',
  },
  'office/main-evening.png': {
    src: '/assets/backgrounds/office/main-evening.png',
    label: 'Kataloka Digital Office — Sore',
    sublabel: 'Golden Hour Workspace',
    accentColor: '#7252A5',
  },
  'meeting-room/day.png': {
    src: '/assets/backgrounds/meeting-room/day.png',
    label: 'Ruang Rapat Kataloka Digital',
    sublabel: 'Product Discovery Room',
    accentColor: '#A8C5D5',
  },
  'restaurant/warung-lunch.png': {
    src: '/assets/backgrounds/restaurant/warung-lunch.png',
    label: 'Warung & Kedai Kopi Arunika',
    sublabel: 'Makan Siang',
    accentColor: '#A77E62',
  },
  'restaurant/cafe-day.png': {
    src: '/assets/backgrounds/restaurant/cafe-day.png',
    label: 'Kafe Arunika (Siang)',
    sublabel: 'Diskusi Santai & Mentoring Produk',
    accentColor: '#A77E62',
  },
  'restaurant/cafe-night.png': {
    src: '/assets/backgrounds/restaurant/cafe-night.png',
    label: 'Kafe Arunika (Malam)',
    sublabel: 'Suasana Hangat Malam Kota Arunika',
    accentColor: '#7252A5',
  },
};

const NPC_ASSET_FOLDER: Record<NpcId, { folder: string; label: string; color: string }> = {
  sarah_williams: { folder: 'sarah', label: 'Sarah Williams', color: '#7252A5' },
  olivia_chen: { folder: 'olivia', label: 'Olivia Chen', color: '#A88BCB' },
  kevin_park: { folder: 'kevin', label: 'Kevin Park', color: '#A8C5D5' },
  maya_putri: { folder: 'maya', label: 'Maya Putri', color: '#E8B8C6' },
  daniel_carter: { folder: 'daniel', label: 'Daniel Carter', color: '#A8C5D5' },
  nina: { folder: 'nina', label: 'Nina', color: '#E8B8C6' },
  first_demo: { folder: 'olivia', label: 'Olivia & Sarah', color: '#7252A5' },
};

export function getCharacterBustAsset(
  npcId: NpcId,
  expression: CharacterExpression = 'neutral'
): AssetDescriptor {
  const entry = NPC_ASSET_FOLDER[npcId];
  return {
    src: `/assets/characters/${entry.folder}/${expression}.png`,
    label: entry.label,
    sublabel: expression,
    accentColor: entry.color,
  };
}

export function getProtagonistBustAsset(
  gender: PlayerGender,
  expression: CharacterExpression = 'neutral',
  name = 'Protagonist'
): AssetDescriptor {
  const folder = gender === 'Male' ? 'male' : 'female';
  return {
    src: `/assets/protagonist/${folder}/${expression}.png`,
    label: name,
    sublabel: `${gender} · ${expression}`,
    accentColor: '#7252A5',
  };
}

export const STARTER_DECOR_MANIFEST: Record<
  StarterDecorId,
  AssetDescriptor & { positionClass: string; sizeClass: string; emoji: string }
> = {
  purple_lamp: {
    src: '/assets/items/purple-lamp.png',
    label: 'Purple Lamp',
    sublabel: 'Lampu meja ungu hangat',
    accentColor: '#7252A5',
    positionClass: 'bottom-[50%] right-[19.5%]',
    sizeClass: 'w-12 sm:w-16',
    emoji: '🪔',
  },
  little_plant: {
    src: '/assets/items/little-plant.png',
    label: 'Little Plant',
    sublabel: 'Tanaman sukulen mungil',
    accentColor: '#6B9E78',
    positionClass: 'bottom-[18%] left-[13%]',
    sizeClass: 'w-14 sm:w-20',
    emoji: '🪴',
  },
  wall_art: {
    src: '/assets/items/wall-art.png',
    label: 'Wall Art',
    sublabel: 'Poster ilustrasi kota Arunika',
    accentColor: '#E8B8C6',
    positionClass: 'top-[17%] right-[15.5%]',
    sizeClass: 'w-14 sm:w-20',
    emoji: '🖼️',
  },
};

export const SHOP_DECOR_MANIFEST: Record<
  DecorItemId,
  AssetDescriptor & { positionClass: string; sizeClass: string; emoji: string }
> = {
  monstera_plant: {
    src: '/assets/items/monstera-plant.png',
    label: 'Monstera Plant',
    accentColor: '#4CAF7D',
    positionClass: 'bottom-[12%] left-[4%]',
    sizeClass: 'w-20 sm:w-24',
    emoji: '🌿',
  },
  coffee_corner: {
    src: '/assets/items/coffee-corner.png',
    label: 'Coffee Corner',
    accentColor: '#A77E62',
    positionClass: 'bottom-[13%] left-[19%]',
    sizeClass: 'w-20 sm:w-28',
    emoji: '☕',
  },
  bookshelf: {
    src: '/assets/items/bookshelf.png',
    label: 'Bookshelf',
    accentColor: '#A77E62',
    positionClass: 'bottom-[21%] left-[34.5%]',
    sizeClass: 'w-24 sm:w-30',
    emoji: '📚',
  },
  work_setup: {
    src: '/assets/items/work-setup.png',
    label: 'Work Setup',
    accentColor: '#A8C5D5',
    positionClass: 'bottom-[50%] right-[25%]',
    sizeClass: 'w-24 sm:w-32',
    emoji: '🖥️',
  },
};

export function resolveBackgroundForState(
  location: LocationId,
  time: string
): BackgroundId {
  const hour = Number(time.split(':')[0] ?? '9');
  const isEvening = hour >= 17;

  if (location === 'harmoni_residence') {
    return isEvening ? 'apartment/main-night.png' : 'apartment/main-day.png';
  }
  if (location === 'meeting_room') {
    return 'meeting-room/day.png';
  }
  if (location === 'warung_lunch') {
    return 'restaurant/warung-lunch.png';
  }
  if (location === 'city_street') {
    return 'city/street-night.png';
  }
  return isEvening ? 'office/main-evening.png' : 'office/main-day.png';
}
