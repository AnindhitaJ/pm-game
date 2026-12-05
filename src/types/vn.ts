import type { DialogueEffect, NpcId } from './dialogue';

export type CharacterExpression =
  | 'neutral'
  | 'smile'
  | 'thinking'
  | 'surprised'
  | 'embarrassed'
  | 'happy'
  | 'sad';

export type StarterDecorId = 'purple_lamp' | 'little_plant' | 'wall_art';

export type BackgroundId =
  | 'city/street-day.png'
  | 'city/street-night.png'
  | 'apartment/main-day.png'
  | 'apartment/main-night.png'
  | 'office/lobby-day.png'
  | 'office/main-day.png'
  | 'office/main-evening.png'
  | 'meeting-room/day.png'
  | 'restaurant/warung-lunch.png'
  | 'restaurant/cafe-day.png'
  | 'restaurant/cafe-night.png';

export type IntroPhase =
  | 'title'
  | 'opening_cinematic'
  | 'character_creation'
  | 'teaser_trailer'
  | 'playing';

export interface StageActor {
  characterId: NpcId | 'protagonist';
  expression: CharacterExpression;
  slot: 'left' | 'center' | 'right';
}

export interface VNScriptChoice {
  id: string;
  label: string;
  nextLineId?: string | null;
  effects?: DialogueEffect;
  starterDecor?: StarterDecorId;
  introMindset?: string;
}

export interface VNScriptLine {
  id: string;
  backgroundId?: BackgroundId;
  actors?: StageActor[];
  activeSpeakerId?: NpcId | 'protagonist' | 'narrator';
  speakerName: string;
  speakerRole?: string;
  text: string;
  choices?: VNScriptChoice[];
  nextLineId?: string | null;
  effects?: DialogueEffect;
}

export interface LevelCompleteSummary {
  levelCompleted: number;
  title: string;
  subtitle: string;
  achievementTitle?: string;
  achievementDesc?: string;
  xpReward: number;
  coinsReward: number;
  unlockedLevel: number;
  unlockedKnowledgeCard?: string;
  isChapterComplete?: boolean;
  nextChapterTeaser?: {
    title: string;
    description: string;
  };
}

export interface VNScriptScene {
  id: string;
  level: number;
  title: string;
  defaultBackgroundId: BackgroundId;
  startLineId: string;
  lines: Record<string, VNScriptLine>;
  onCompleteFlag?: string;
  levelCompleteReward?: LevelCompleteSummary;
}

export interface DialogueHistoryEntry {
  id: string;
  speakerName: string;
  speakerRole?: string;
  text: string;
}
