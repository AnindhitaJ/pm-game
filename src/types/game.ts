import type { CompletedTaskResult } from './career';
import type { DialogueEffect, NpcId, StoryFlagValue } from './dialogue';
import type { DecorItemId, PlayerProfile } from './player';
import type { NpcRelationshipState } from './relationship';
import type { ChatMessageState, ChatThreadId } from './smartphone';
import type {
  DialogueHistoryEntry,
  IntroPhase,
  LevelCompleteSummary,
  StarterDecorId,
} from './vn';

export type LocationId =
  | 'harmoni_residence'
  | 'business_district'
  | 'meeting_room'
  | 'warung_lunch'
  | 'city_street';

export type PMMetricKey =
  | 'productQuality'
  | 'teamTrust'
  | 'stakeholderTrust'
  | 'deliveryProgress'
  | 'companyPerformance'
  | 'playerReputation';

export type PMMetrics = Record<PMMetricKey, number>;

export interface CompleteCareerCasePayload {
  result: CompletedTaskResult;
  storyFlag: string;
  targetLevel: number;
  timeCostMinutes: number;
}

export interface SavedGameSnapshot {
  version: number;
  savedAt: string;
  day: number;
  time: string;
  location: LocationId;
  currentLevel: number;
  xp: number;
  coins: number;
  skillPoints: number;
  playerProfile: PlayerProfile;
  starterDecor: StarterDecorId | null;
  ownedDecor: DecorItemId[];
  achievements: string[];
  metrics: PMMetrics;
  storyFlags: Record<string, StoryFlagValue>;
  completedTasks: Record<string, CompletedTaskResult>;
  relationships: Record<NpcId, NpcRelationshipState>;
  messages: ChatMessageState[];
  unreadCount: number;
}

export interface GameState {
  introPhase: IntroPhase;
  hasStartedGame: boolean;
  playerProfile: PlayerProfile;
  starterDecor: StarterDecorId | null;
  ownedDecor: DecorItemId[];
  achievements: string[];
  day: number;
  time: string;
  location: LocationId;
  currentLevel: number;
  xp: number;
  coins: number;
  skillPoints: number;
  metrics: PMMetrics;
  storyFlags: Record<string, StoryFlagValue>;
  completedTasks: Record<string, CompletedTaskResult>;
  relationships: Record<NpcId, NpcRelationshipState>;
  messages: ChatMessageState[];
  unreadCount: number;
  lastSavedAt: string | null;
  // VN & UI Modal states (replacing EventBus)
  activeScriptId: string | null;
  activeDialogueNpcId: NpcId | null;
  dialogueHistory: DialogueHistoryEntry[];
  levelCompleteModal: LevelCompleteSummary | null;
  isSmartphoneOpen: boolean;
  isSleepModalOpen: boolean;
  isCareerDashboardOpen: boolean;
  isSaveModalOpen: boolean;
  isWardrobeOpen: boolean;
  isGameMenuOpen: boolean;
  isEndingModalOpen: boolean;
  // Actions
  startOpeningCinematic: () => void;
  finishOpeningCinematic: (mindset: string) => void;
  startNewGame: (profile: PlayerProfile) => void;
  finishTeaserTrailer: () => void;
  continueSavedGame: () => boolean;
  updatePlayerProfile: (partial: Partial<PlayerProfile>) => void;
  setStarterDecor: (decorId: StarterDecorId) => void;
  buyApartmentDecor: (itemId: DecorItemId) => { ok: boolean; reason?: string };
  playVNScript: (scriptId: string) => void;
  closeVNScript: () => void;
  openDialogue: (npcId: NpcId) => void;
  closeDialogue: () => void;
  appendHistory: (entry: Omit<DialogueHistoryEntry, 'id'>) => void;
  replyHrOnboarding: (replyText: string) => void;
  completeLevelWithSummary: (
    summary: LevelCompleteSummary,
    completeFlag?: string
  ) => void;
  dismissLevelComplete: () => void;
  setDay: (day: number) => void;
  setTime: (time: string) => void;
  advanceTime: (minutes: number) => void;
  setLocation: (location: LocationId) => void;
  travelToOffice: () => void;
  travelToApartment: () => void;
  sleepAndStartNewDay: () => void;
  updateMetric: (key: PMMetricKey, delta: number) => void;
  setStoryFlag: (key: string, value: StoryFlagValue) => void;
  applyDialogueEffects: (effects?: DialogueEffect) => void;
  completeCareerCase: (payload: CompleteCareerCasePayload) => void;
  hangoutWithNpc: (npcId: NpcId) => { ok: boolean; reason?: string };
  markThreadAsRead: (threadId: ChatThreadId) => void;
  syncDynamicMessages: () => void;
  setSmartphoneOpen: (open: boolean) => void;
  setSleepModalOpen: (open: boolean) => void;
  setCareerDashboardOpen: (open: boolean) => void;
  setSaveModalOpen: (open: boolean) => void;
  setWardrobeOpen: (open: boolean) => void;
  setGameMenuOpen: (open: boolean) => void;
  setEndingModalOpen: (open: boolean) => void;
  replayFromLevel: (targetLevel: number) => void;
  saveToStorage: () => boolean;
  loadFromStorage: () => boolean;
  resetGame: () => void;
}
