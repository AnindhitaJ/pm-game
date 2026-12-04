export type PlayerGender = 'Male' | 'Female';

export type HairStyle = 'short' | 'side_part' | 'long' | 'bob';

export type OutfitStyle = 'office_formal' | 'smart_casual' | 'casual';

export type DecorItemId =
  | 'monstera_plant'
  | 'coffee_corner'
  | 'bookshelf'
  | 'work_setup';

export interface PlayerProfile {
  name: string;
  gender: PlayerGender;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitStyle: OutfitStyle;
}

export interface OutfitVisualSpec {
  id: OutfitStyle;
  label: string;
  description: string;
  shirtColor: string;
  accentColor: string;
  pantsColor: string;
}

export const SKIN_TONE_PRESETS = [
  { id: 'fair', label: 'Ivory', hex: '#F9DFC6' },
  { id: 'warm_light', label: 'Warm Light', hex: '#F3C9A0' },
  { id: 'tan', label: 'Sawo Matang', hex: '#D8A074' },
  { id: 'deep_tan', label: 'Caramel', hex: '#B47B52' },
  { id: 'deep', label: 'Espresso', hex: '#7D4F35' },
] as const;

export const HAIR_STYLE_PRESETS: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Short Classic' },
  { id: 'side_part', label: 'Side Part' },
  { id: 'bob', label: 'Neat Bob' },
  { id: 'long', label: 'Long Straight' },
];

export const HAIR_COLOR_PRESETS = [
  { id: 'obsidian', label: 'Jet Black', hex: '#231F2E' },
  { id: 'plum_dark', label: 'Midnight Purple', hex: '#3A2D6B' },
  { id: 'chestnut', label: 'Chestnut', hex: '#5C3A28' },
  { id: 'ash_brown', label: 'Ash Brown', hex: '#7A6252' },
  { id: 'auburn', label: 'Soft Auburn', hex: '#8E433B' },
] as const;

export const OUTFIT_PRESETS: Record<OutfitStyle, OutfitVisualSpec> = {
  office_formal: {
    id: 'office_formal',
    label: 'Office Formal',
    description: 'Blazer rapi & kemeja profesional untuk meeting strategis.',
    shirtColor: '#4B3C9E',
    accentColor: '#FAF3E7',
    pantsColor: '#252038',
  },
  smart_casual: {
    id: 'smart_casual',
    label: 'Smart Casual',
    description: 'Knitwear hangat bergaya startup modern Kataloka Digital.',
    shirtColor: '#6D5BD0',
    accentColor: '#93B8E8',
    pantsColor: '#2D2640',
  },
  casual: {
    id: 'casual',
    label: 'Casual',
    description: 'Cardigan santai warna lembut yang nyaman sepanjang hari.',
    shirtColor: '#E5A9B8',
    accentColor: '#FAF3E7',
    pantsColor: '#3B3654',
  },
};

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  name: 'Alex',
  gender: 'Female',
  skinTone: '#F3C9A0',
  hairStyle: 'bob',
  hairColor: '#3A2D6B',
  outfitStyle: 'smart_casual',
};

export interface DecorItemDefinition {
  id: DecorItemId;
  name: string;
  price: number;
  category: string;
  description: string;
  tileCol: number;
  tileRow: number;
  primaryColor: string;
  accentColor: string;
}

export interface ApartmentShopData {
  shopName: string;
  items: DecorItemDefinition[];
}

export interface ChapterLevelDefinition {
  level: number;
  title: string;
  objective: string;
  hint: string;
  completionCondition: {
    location?: 'business_district';
    requiredFlags?: string[];
  };
}

export interface ChapterLevelsData {
  chapter: number;
  chapterTitle: string;
  levels: ChapterLevelDefinition[];
}
