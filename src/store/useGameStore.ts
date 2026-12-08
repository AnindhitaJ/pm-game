import { create } from 'zustand';
import rawShopData from '../data/apartment_shop.json';
import rawLevelsData from '../data/chapter1_levels.json';
import rawMessagesData from '../data/chapter1_messages.json';
import rawCharactersData from '../data/characters.json';
import {
  END_TIME,
  INITIAL_LOCATION,
  INITIAL_PM_METRICS,
  START_DAY,
  START_TIME,
} from '../data/constants';
import {
  getSleepCheckpointFlag,
  getStoryTimeForState,
  needsSleepForLevel,
} from '../data/storySchedule';
import { soundManager } from '../game/audio/soundManager';
import type { DialogueEffect, NpcId, StoryFlagValue } from '../types/dialogue';
import type {
  CompleteCareerCasePayload,
  GameState,
  LocationId,
  PMMetricKey,
  SavedGameSnapshot,
} from '../types/game';
import {
  DEFAULT_PLAYER_PROFILE,
  type ApartmentShopData,
  type ChapterLevelsData,
  type DecorItemId,
  type PlayerProfile,
} from '../types/player';
import type {
  CharactersData,
  NpcRelationshipState,
} from '../types/relationship';
import type {
  ChapterMessagesData,
  ChatMessageState,
  ChatMessageTemplate,
  ChatThreadId,
} from '../types/smartphone';
import type {
  DialogueHistoryEntry,
  LevelCompleteSummary,
  StarterDecorId,
} from '../types/vn';

const SAVE_STORAGE_KEY = 'pm_simulator_save_v1';
const SAVE_VERSION = 3;

const chapter1Messages = rawMessagesData as ChapterMessagesData;
const charactersData = rawCharactersData as CharactersData;
const shopData = rawShopData as ApartmentShopData;
const chapter1Levels = rawLevelsData as ChapterLevelsData;

const clamp100 = (value: number): number => Math.max(0, Math.min(100, value));

const parseTimeToMinutes = (timeStr: string): number => {
  const [hoursStr, minutesStr] = timeStr.split(':');
  return Number(hoursStr) * 60 + Number(minutesStr);
};

const formatMinutesToTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const MAX_MINUTES = parseTimeToMinutes(END_TIME);

const computeNextTime = (currentTime: string, addMinutes: number): string => {
  const next = Math.min(
    MAX_MINUTES,
    parseTimeToMinutes(currentTime) + Math.max(0, addMinutes)
  );
  return formatMinutesToTime(next);
};

const createInitialRelationships = (): Record<NpcId, NpcRelationshipState> => {
  const map = {} as Record<NpcId, NpcRelationshipState>;
  for (const ch of charactersData.characters) {
    map[ch.id] = {
      friendship: 5,
      emotionalConnection: 0,
      lastHangoutDay: null,
      lastTalkDay: null,
    };
  }
  return map;
};

const isMessageUnlocked = (
  msg: ChatMessageTemplate,
  ctx: {
    day: number;
    location: LocationId;
    storyFlags: Record<string, StoryFlagValue>;
  }
): boolean => {
  const cond = msg.unlockCondition;
  if (!cond) {
    return true;
  }
  if (typeof cond.minDay === 'number' && ctx.day < cond.minDay) {
    return false;
  }
  if (cond.location && ctx.location !== cond.location) {
    return false;
  }
  if (cond.requiredFlags && cond.requiredFlags.length > 0) {
    const allMet = cond.requiredFlags.every((flag) =>
      Boolean(ctx.storyFlags[flag])
    );
    if (!allMet) {
      return false;
    }
  }
  return true;
};

const mergeUnlockedMessages = (
  existing: ChatMessageState[],
  ctx: {
    day: number;
    location: LocationId;
    storyFlags: Record<string, StoryFlagValue>;
  },
  playPingIfNew = true
): { messages: ChatMessageState[]; unreadCount: number } => {
  const templateById = new Map(chapter1Messages.messages.map((m) => [m.id, m]));
  const existingIds = new Set(existing.map((m) => m.id));
  const merged = existing.map((m) => {
    const tpl = templateById.get(m.id);
    return tpl ? { ...m, text: tpl.text } : m;
  });
  let addedCount = 0;

  for (const tpl of chapter1Messages.messages) {
    if (!existingIds.has(tpl.id) && isMessageUnlocked(tpl, ctx)) {
      merged.push({
        id: tpl.id,
        threadId: tpl.threadId,
        senderName: tpl.senderName,
        senderRole: tpl.senderRole,
        text: tpl.text,
        timestamp: tpl.timestamp,
        isRead: false,
      });
      addedCount += 1;
    }
  }

  if (playPingIfNew && addedCount > 0 && existing.length > 0) {
    soundManager.playSfx('katachat_ping');
  }

  const unreadCount = merged.filter((m) => !m.isRead).length;
  return { messages: merged, unreadCount };
};

const evaluateChapter1Level = (
  currentLevel: number,
  location: LocationId,
  storyFlags: Record<string, StoryFlagValue>
): number => {
  let highestLevel = Math.max(1, currentLevel);
  if (storyFlags.l1_completed) highestLevel = Math.max(highestLevel, 2);
  if (storyFlags.l2_completed) highestLevel = Math.max(highestLevel, 3);
  if (storyFlags.l3_completed) highestLevel = Math.max(highestLevel, 4);
  if (storyFlags.l4_completed) highestLevel = Math.max(highestLevel, 5);
  if (storyFlags.l5_completed) highestLevel = Math.max(highestLevel, 6);
  if (storyFlags.l6_completed) highestLevel = Math.max(highestLevel, 7);
  if (storyFlags.l7_completed) highestLevel = Math.max(highestLevel, 8);
  if (storyFlags.case_2_done || storyFlags.l8_completed)
    highestLevel = Math.max(highestLevel, 9);
  if (storyFlags.l9_completed) highestLevel = Math.max(highestLevel, 10);
  if (storyFlags.chapter1_demo_done) highestLevel = Math.max(highestLevel, 11);
  if (storyFlags.l11_completed) highestLevel = Math.max(highestLevel, 12);
  if (storyFlags.l12_completed) highestLevel = Math.max(highestLevel, 13);
  if (storyFlags.l13_completed) highestLevel = Math.max(highestLevel, 14);
  if (storyFlags.l14_completed) highestLevel = Math.max(highestLevel, 15);
  if (storyFlags.l15_completed) highestLevel = Math.max(highestLevel, 16);
  if (storyFlags.l16_completed) highestLevel = Math.max(highestLevel, 17);
  if (storyFlags.l17_completed) highestLevel = Math.max(highestLevel, 18);
  if (storyFlags.l18_completed) highestLevel = Math.max(highestLevel, 19);
  if (storyFlags.l19_completed) highestLevel = Math.max(highestLevel, 20);
  if (storyFlags.chapter2_retro_done) highestLevel = Math.max(highestLevel, 21);
  if (storyFlags.l21_completed) highestLevel = Math.max(highestLevel, 22);
  if (storyFlags.l22_completed) highestLevel = Math.max(highestLevel, 23);
  if (storyFlags.l23_completed) highestLevel = Math.max(highestLevel, 24);
  if (storyFlags.l24_completed) highestLevel = Math.max(highestLevel, 25);
  if (storyFlags.l25_completed) highestLevel = Math.max(highestLevel, 26);
  if (storyFlags.l26_completed) highestLevel = Math.max(highestLevel, 27);
  if (storyFlags.l27_completed) highestLevel = Math.max(highestLevel, 28);
  if (storyFlags.l28_completed) highestLevel = Math.max(highestLevel, 29);
  if (storyFlags.l29_completed) highestLevel = Math.max(highestLevel, 30);
  if (storyFlags.chapter3_trial_done) highestLevel = Math.max(highestLevel, 31);
  if (storyFlags.l31_completed) highestLevel = Math.max(highestLevel, 32);
  if (storyFlags.l32_completed) highestLevel = Math.max(highestLevel, 33);
  if (storyFlags.l33_completed) highestLevel = Math.max(highestLevel, 34);
  if (storyFlags.l34_completed) highestLevel = Math.max(highestLevel, 35);
  if (storyFlags.l35_completed) highestLevel = Math.max(highestLevel, 36);
  if (storyFlags.l36_completed) highestLevel = Math.max(highestLevel, 37);
  if (storyFlags.l37_completed) highestLevel = Math.max(highestLevel, 38);
  if (storyFlags.l38_completed) highestLevel = Math.max(highestLevel, 39);
  if (storyFlags.l39_completed) highestLevel = Math.max(highestLevel, 40);
  if (storyFlags.chapter4_townhall_done) highestLevel = Math.max(highestLevel, 41);
  if (storyFlags.l41_completed) highestLevel = Math.max(highestLevel, 42);
  if (storyFlags.l42_completed) highestLevel = Math.max(highestLevel, 43);
  if (storyFlags.l43_completed) highestLevel = Math.max(highestLevel, 44);
  if (storyFlags.l44_completed) highestLevel = Math.max(highestLevel, 45);
  if (storyFlags.l45_completed) highestLevel = Math.max(highestLevel, 46);
  if (storyFlags.l46_completed) highestLevel = Math.max(highestLevel, 47);
  if (storyFlags.l47_completed) highestLevel = Math.max(highestLevel, 48);
  if (storyFlags.l48_completed) highestLevel = Math.max(highestLevel, 49);
  if (storyFlags.l49_completed) highestLevel = Math.max(highestLevel, 50);

  for (const lvl of chapter1Levels.levels) {
    if (lvl.level > highestLevel) {
      break;
    }
    const cond = lvl.completionCondition;
    const locationMet = !cond.location || location === cond.location;
    const flagsMet =
      !cond.requiredFlags ||
      cond.requiredFlags.every((flag) => Boolean(storyFlags[flag]));

    if (locationMet && flagsMet && lvl.level < 50) {
      highestLevel = Math.max(highestLevel, lvl.level + 1);
    }
  }

  return Math.min(50, highestLevel);
};

export function readSavedSnapshot(): SavedGameSnapshot | null {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<SavedGameSnapshot>;
    if (
      typeof parsed.day !== 'number' ||
      typeof parsed.time !== 'string' ||
      !parsed.location ||
      !parsed.metrics
    ) {
      return null;
    }

    const baseRelationships = createInitialRelationships();
    const mergedRelationships = {
      ...baseRelationships,
      ...(parsed.relationships ?? {}),
    };

    const synced = mergeUnlockedMessages(parsed.messages ?? [], {
      day: parsed.day,
      location: parsed.location,
      storyFlags: parsed.storyFlags ?? {},
    });

    const mergedProfile: PlayerProfile = {
      ...DEFAULT_PLAYER_PROFILE,
      ...(parsed.playerProfile ?? {}),
    };

    return {
      version: parsed.version ?? SAVE_VERSION,
      savedAt: parsed.savedAt ?? new Date().toISOString(),
      day: parsed.day,
      time: parsed.time,
      location: parsed.location,
      currentLevel: evaluateChapter1Level(
        parsed.currentLevel ?? 1,
        parsed.location,
        parsed.storyFlags ?? {}
      ),
      xp: parsed.xp ?? 0,
      coins: parsed.coins ?? 0,
      skillPoints: parsed.skillPoints ?? 0,
      playerProfile: mergedProfile,
      starterDecor: parsed.starterDecor ?? null,
      ownedDecor: Array.isArray(parsed.ownedDecor) ? parsed.ownedDecor : [],
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : [],
      metrics: { ...INITIAL_PM_METRICS, ...parsed.metrics },
      storyFlags: parsed.storyFlags ?? {},
      completedTasks: parsed.completedTasks ?? {},
      relationships: mergedRelationships,
      messages: synced.messages,
      unreadCount: synced.unreadCount,
    };
  } catch {
    return null;
  }
}

function writeSnapshot(state: GameState): string | null {
  try {
    const savedAt = new Date().toISOString();
    const snapshot: SavedGameSnapshot = {
      version: SAVE_VERSION,
      savedAt,
      day: state.day,
      time: state.time,
      location: state.location,
      currentLevel: state.currentLevel,
      xp: state.xp,
      coins: state.coins,
      skillPoints: state.skillPoints,
      playerProfile: state.playerProfile,
      starterDecor: state.starterDecor,
      ownedDecor: state.ownedDecor,
      achievements: state.achievements,
      metrics: state.metrics,
      storyFlags: state.storyFlags,
      completedTasks: state.completedTasks,
      relationships: state.relationships,
      messages: state.messages,
      unreadCount: state.unreadCount,
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(snapshot));
    return savedAt;
  } catch {
    return null;
  }
}

export function isHangoutTimeAllowed(_timeStr: string): boolean {
  return true;
}

const initialSaved = typeof window !== 'undefined' ? readSavedSnapshot() : null;
const defaultMessagesResult = mergeUnlockedMessages([], {
  day: START_DAY,
  location: INITIAL_LOCATION,
  storyFlags: {},
});

export const useGameStore = create<GameState>((set, get) => ({
  introPhase: 'title',
  hasStartedGame: false,
  playerProfile: initialSaved?.playerProfile ?? { ...DEFAULT_PLAYER_PROFILE },
  starterDecor: initialSaved?.starterDecor ?? null,
  ownedDecor: initialSaved?.ownedDecor ?? [],
  achievements: initialSaved?.achievements ?? [],
  day: initialSaved?.day ?? START_DAY,
  time: initialSaved?.time ?? START_TIME,
  location: initialSaved?.location ?? INITIAL_LOCATION,
  currentLevel: initialSaved?.currentLevel ?? 1,
  xp: initialSaved?.xp ?? 0,
  coins: initialSaved?.coins ?? 0,
  skillPoints: initialSaved?.skillPoints ?? 0,
  metrics: initialSaved?.metrics ?? { ...INITIAL_PM_METRICS },
  storyFlags: initialSaved?.storyFlags ?? {},
  completedTasks: initialSaved?.completedTasks ?? {},
  relationships: initialSaved?.relationships ?? createInitialRelationships(),
  messages: initialSaved?.messages ?? defaultMessagesResult.messages,
  unreadCount: initialSaved?.unreadCount ?? defaultMessagesResult.unreadCount,
  lastSavedAt: initialSaved?.savedAt ?? null,
  activeScriptId: null,
  activeDialogueNpcId: null,
  dialogueHistory: [],
  levelCompleteModal: null,
  isSmartphoneOpen: false,
  isSleepModalOpen: false,
  isCareerDashboardOpen: false,
  isSaveModalOpen: false,
  isWardrobeOpen: false,
  isGameMenuOpen: false,
  isEndingModalOpen: false,

  startOpeningCinematic: () =>
    set({
      introPhase: 'opening_cinematic',
      hasStartedGame: false,
      activeScriptId: 'opening_cinematic',
      activeDialogueNpcId: null,
      dialogueHistory: [],
    }),

  finishOpeningCinematic: (mindset: string) =>
    set((state) => ({
      introPhase: 'character_creation',
      activeScriptId: null,
      storyFlags: {
        ...state.storyFlags,
        intro_mindset: mindset,
      },
    })),

  startNewGame: (profile: PlayerProfile) => {
    const prevMindset = get().storyFlags.intro_mindset;
    const cleanProfile: PlayerProfile = {
      ...profile,
      name: profile.name.trim() || DEFAULT_PLAYER_PROFILE.name,
    };
    const initFlags: Record<string, StoryFlagValue> = prevMindset
      ? { intro_mindset: prevMindset }
      : {};
    const freshMsgs = mergeUnlockedMessages([], {
      day: START_DAY,
      location: INITIAL_LOCATION,
      storyFlags: initFlags,
    });

    set({
      introPhase: 'teaser_trailer',
      hasStartedGame: false,
      playerProfile: cleanProfile,
      starterDecor: null,
      ownedDecor: [],
      achievements: [],
      day: START_DAY,
      time: getStoryTimeForState(1, INITIAL_LOCATION, initFlags),
      location: INITIAL_LOCATION,
      currentLevel: 1,
      xp: 0,
      coins: 100,
      skillPoints: 0,
      metrics: { ...INITIAL_PM_METRICS },
      storyFlags: initFlags,
      completedTasks: {},
      relationships: createInitialRelationships(),
      messages: freshMsgs.messages,
      unreadCount: freshMsgs.unreadCount,
      activeScriptId: null,
      activeDialogueNpcId: null,
      levelCompleteModal: null,
      isSmartphoneOpen: false,
      isSleepModalOpen: false,
      isCareerDashboardOpen: false,
      isSaveModalOpen: false,
      isWardrobeOpen: false,
    });

    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  finishTeaserTrailer: () =>
    set({
      introPhase: 'playing',
      hasStartedGame: true,
    }),

  continueSavedGame: () => {
    const snap = readSavedSnapshot();
    if (!snap) {
      return false;
    }
    set({
      introPhase: 'playing',
      hasStartedGame: true,
      playerProfile: snap.playerProfile,
      starterDecor: snap.starterDecor,
      ownedDecor: snap.ownedDecor,
      achievements: snap.achievements,
      day: snap.day,
      time: snap.time,
      location: snap.location,
      currentLevel: snap.currentLevel,
      xp: snap.xp,
      coins: snap.coins,
      skillPoints: snap.skillPoints,
      metrics: snap.metrics,
      storyFlags: snap.storyFlags,
      completedTasks: snap.completedTasks,
      relationships: snap.relationships,
      messages: snap.messages,
      unreadCount: snap.unreadCount,
      lastSavedAt: snap.savedAt,
      activeScriptId: null,
      activeDialogueNpcId: null,
      levelCompleteModal: null,
      isSmartphoneOpen: false,
      isSleepModalOpen: false,
      isCareerDashboardOpen: false,
      isSaveModalOpen: false,
      isWardrobeOpen: false,
    });
    return true;
  },

  updatePlayerProfile: (partial: Partial<PlayerProfile>) => {
    set((state) => ({
      playerProfile: {
        ...state.playerProfile,
        ...partial,
      },
    }));
    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  setStarterDecor: (decorId: StarterDecorId) => {
    set((state) => ({
      starterDecor: decorId,
      storyFlags: {
        ...state.storyFlags,
        l1_unpacked_box: true,
        starter_decor: decorId,
      },
    }));
    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  buyApartmentDecor: (itemId: DecorItemId) => {
    const state = get();
    if (state.ownedDecor.includes(itemId)) {
      return { ok: false, reason: 'Dekorasi ini sudah kamu miliki.' };
    }
    const item = shopData.items.find((i) => i.id === itemId);
    if (!item) {
      return { ok: false, reason: 'Item tidak ditemukan.' };
    }
    if (state.coins < item.price) {
      return {
        ok: false,
        reason: `Coins tidak cukup (butuh ${item.price} Coins). Selesaikan kasus di Laptop untuk mendapat Coins!`,
      };
    }

    set((prev) => ({
      coins: prev.coins - item.price,
      ownedDecor: [...prev.ownedDecor, itemId],
    }));

    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
    return { ok: true };
  },

  playVNScript: (scriptId: string) =>
    set((state) => ({
      activeScriptId: scriptId,
      activeDialogueNpcId: null,
      time:
        scriptId === 'l1_get_rest' || scriptId === 'l1_look_around_night'
          ? '21:00'
          : state.time,
      isSmartphoneOpen: false,
      isCareerDashboardOpen: false,
      isWardrobeOpen: false,
      isSleepModalOpen: false,
      isSaveModalOpen: false,
    })),

  closeVNScript: () => set({ activeScriptId: null }),

  openDialogue: (npcId: NpcId) =>
    set({
      activeDialogueNpcId: npcId,
      activeScriptId: null,
      isSmartphoneOpen: false,
    }),

  closeDialogue: () => set({ activeDialogueNpcId: null }),

  appendHistory: (entry: Omit<DialogueHistoryEntry, 'id'>) =>
    set((state) => {
      const last = state.dialogueHistory[state.dialogueHistory.length - 1];
      if (
        last &&
        last.speakerName === entry.speakerName &&
        last.text === entry.text
      ) {
        return state;
      }
      const next: DialogueHistoryEntry = {
        ...entry,
        id: `${Date.now()}-${state.dialogueHistory.length}`,
      };
      return {
        dialogueHistory: [...state.dialogueHistory.slice(-60), next],
      };
    }),

  replyHrOnboarding: (replyText: string) => {
    set((state) => {
      if (state.storyFlags.hr_onboarding_replied) {
        return state;
      }
      const playerMsg: ChatMessageState = {
        id: 'msg_hr_player_reply',
        threadId: 'hr_kataloka',
        senderName: state.playerProfile.name,
        senderRole: 'Product Manager',
        text: replyText,
        timestamp: state.time,
        isRead: true,
      };
      const hrConfirmMsg: ChatMessageState = {
        id: 'msg_hr_onboarding_confirm',
        threadId: 'hr_kataloka',
        senderName: 'HR Kataloka Digital',
        senderRole: 'People Ops',
        text: 'Terima kasih konfirmasinya! Jadwal hari Selasa pukul 09:00 di Lobi Kataloka Digital sudah kami sinkronkan ke tab Calendar Smartphonemu. Istirahat yang cukup malam ini ya!',
        timestamp: state.time,
        isRead: true,
      };
      const nextMessages = [...state.messages, playerMsg, hrConfirmMsg];
      soundManager.playSfx('katachat_ping');
      return {
        storyFlags: {
          ...state.storyFlags,
          hr_onboarding_replied: true,
        },
        messages: nextMessages,
        unreadCount: nextMessages.filter((m) => !m.isRead).length,
      };
    });
    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  completeLevelWithSummary: (
    summary: LevelCompleteSummary,
    completeFlag?: string
  ) => {
    soundManager.playSfx('level_up');
    set((state) => {
      const alreadyDone = completeFlag
        ? Boolean(state.storyFlags[completeFlag])
        : false;
      const nextFlags = completeFlag
        ? { ...state.storyFlags, [completeFlag]: true }
        : state.storyFlags;
      const nextAchievements =
        summary.achievementTitle &&
        !state.achievements.includes(summary.achievementTitle)
          ? [...state.achievements, summary.achievementTitle]
          : state.achievements;

      const nextDay =
        summary.levelCompleted === 1 && !alreadyDone
          ? state.day + 1
          : state.day;
      const nextTime =
        summary.levelCompleted === 1 && !alreadyDone ? START_TIME : state.time;

      const nextLevel = Math.min(
        50,
        Math.max(state.currentLevel, summary.unlockedLevel)
      );

      const synced = mergeUnlockedMessages(state.messages, {
        day: nextDay,
        location: state.location,
        storyFlags: nextFlags,
      });

      const resolvedTime =
        summary.levelCompleted === 1 && !alreadyDone
          ? nextTime
          : getStoryTimeForState(nextLevel, state.location, nextFlags);

      return {
        day: nextDay,
        time: resolvedTime,
        xp: state.xp + (alreadyDone ? 0 : summary.xpReward),
        coins: state.coins + (alreadyDone ? 0 : summary.coinsReward),
        currentLevel: nextLevel,
        storyFlags: nextFlags,
        achievements: nextAchievements,
        levelCompleteModal: summary,
        activeScriptId: null,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    });
    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  dismissLevelComplete: () =>
    set((state) => {
      const completed = state.levelCompleteModal?.levelCompleted;
      return {
        levelCompleteModal: null,
        ...(completed === 50 ? { isEndingModalOpen: true } : {}),
      };
    }),

  setDay: (day: number) => set({ day }),

  setTime: (time: string) => set({ time }),

  advanceTime: (minutes: number) =>
    set((state) => ({
      time: computeNextTime(state.time, minutes),
    })),

  setLocation: (location: LocationId) =>
    set((state) => {
      const nextLevel = evaluateChapter1Level(
        state.currentLevel,
        location,
        state.storyFlags
      );
      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location,
        storyFlags: state.storyFlags,
      });
      return {
        location,
        time: getStoryTimeForState(nextLevel, location, state.storyFlags),
        currentLevel: nextLevel,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    }),

  travelToOffice: () =>
    set((state) => {
      const nextLocation: LocationId = 'business_district';
      const nextLevel = evaluateChapter1Level(
        state.currentLevel,
        nextLocation,
        state.storyFlags
      );
      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: nextLocation,
        storyFlags: state.storyFlags,
      });
      return {
        location: nextLocation,
        time: getStoryTimeForState(nextLevel, nextLocation, state.storyFlags),
        currentLevel: nextLevel,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    }),

  travelToApartment: () =>
    set((state) => {
      const nextLocation: LocationId = 'harmoni_residence';
      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: nextLocation,
        storyFlags: state.storyFlags,
      });
      return {
        location: nextLocation,
        time: getStoryTimeForState(
          state.currentLevel,
          nextLocation,
          state.storyFlags
        ),
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    }),

  sleepAndStartNewDay: () => {
    set((state) => {
      const nextDay = state.day + 1;
      const nextLocation: LocationId = 'harmoni_residence';
      const nextFlags = needsSleepForLevel(state.currentLevel, state.storyFlags)
        ? {
            ...state.storyFlags,
            [getSleepCheckpointFlag(state.currentLevel)]: true,
          }
        : state.storyFlags;
      const synced = mergeUnlockedMessages(state.messages, {
        day: nextDay,
        location: nextLocation,
        storyFlags: nextFlags,
      });
      return {
        day: nextDay,
        time: getStoryTimeForState(state.currentLevel, nextLocation, nextFlags),
        location: nextLocation,
        storyFlags: nextFlags,
        isSleepModalOpen: false,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    });
    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  updateMetric: (key: PMMetricKey, delta: number) =>
    set((state) => ({
      metrics: {
        ...state.metrics,
        [key]: clamp100(state.metrics[key] + delta),
      },
    })),

  setStoryFlag: (key: string, value: StoryFlagValue) =>
    set((state) => {
      const nextFlags = { ...state.storyFlags, [key]: value };
      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: state.location,
        storyFlags: nextFlags,
      });
      return {
        storyFlags: nextFlags,
        currentLevel: evaluateChapter1Level(
          state.currentLevel,
          state.location,
          nextFlags
        ),
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    }),

  applyDialogueEffects: (effects?: DialogueEffect) => {
    if (!effects) {
      return;
    }

    set((state) => {
      const nextMetrics = { ...state.metrics };

      if (effects.metrics) {
        for (const [rawKey, delta] of Object.entries(effects.metrics)) {
          if (typeof delta === 'number') {
            const key = rawKey as PMMetricKey;
            nextMetrics[key] = clamp100(nextMetrics[key] + delta);
          }
        }
      }

      const nextFlags = effects.storyFlags
        ? { ...state.storyFlags, ...effects.storyFlags }
        : state.storyFlags;

      const nextLevel = evaluateChapter1Level(
        state.currentLevel,
        state.location,
        nextFlags
      );

      const nextTime = getStoryTimeForState(
        nextLevel,
        state.location,
        nextFlags
      );

      const nextRelationships = { ...state.relationships };
      if (effects.relationship) {
        const { npcId, friendship = 0, emotionalConnection = 0 } =
          effects.relationship;
        const curr = nextRelationships[npcId] ?? {
          friendship: 5,
          emotionalConnection: 0,
          lastHangoutDay: null,
          lastTalkDay: null,
        };
        const isOneOnOneTalk = state.activeDialogueNpcId === npcId;
        const alreadyTalkedToday =
          isOneOnOneTalk && curr.lastTalkDay === state.day;

        if (!alreadyTalkedToday) {
          nextRelationships[npcId] = {
            ...curr,
            friendship: clamp100(curr.friendship + friendship),
            emotionalConnection: clamp100(
              curr.emotionalConnection + emotionalConnection
            ),
            lastTalkDay: isOneOnOneTalk ? state.day : curr.lastTalkDay,
          };
        }
      }

      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: state.location,
        storyFlags: nextFlags,
      });

      return {
        metrics: nextMetrics,
        storyFlags: nextFlags,
        time: nextTime,
        relationships: nextRelationships,
        currentLevel: nextLevel,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    });

    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  completeCareerCase: ({
    result,
    storyFlag,
    timeCostMinutes: _timeCostMinutes,
  }: CompleteCareerCasePayload) => {
    set((state) => {
      const alreadyCompleted = Boolean(state.completedTasks[result.caseId]);
      const nextMetrics = { ...state.metrics };

      for (const [rawKey, delta] of Object.entries(result.metricDeltas)) {
        if (typeof delta === 'number') {
          const key = rawKey as PMMetricKey;
          nextMetrics[key] = clamp100(nextMetrics[key] + delta);
        }
      }

      const tierSuffix =
        result.score >= 75 ? 'high' : result.score >= 55 ? 'mid' : 'low';
      const tierFlag = `${storyFlag}_${tierSuffix}`;

      const nextFlags: Record<string, StoryFlagValue> = {
        ...state.storyFlags,
        [storyFlag]: true,
        ...(!alreadyCompleted ? { [tierFlag]: true } : {}),
      };

      const nextCompleted = {
        ...state.completedTasks,
        [result.caseId]: result,
      };

      const nextLevel = evaluateChapter1Level(
        state.currentLevel,
        state.location,
        nextFlags
      );

      const nextTime = getStoryTimeForState(
        nextLevel,
        state.location,
        nextFlags
      );

      const xpGain = alreadyCompleted ? 0 : result.rewards.xp;
      const coinsGain = alreadyCompleted ? 0 : result.rewards.coins;
      const spGain = alreadyCompleted ? 0 : result.rewards.skillPoints;

      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: state.location,
        storyFlags: nextFlags,
      });

      return {
        time: nextTime,
        xp: state.xp + xpGain,
        coins: state.coins + coinsGain,
        skillPoints: state.skillPoints + spGain,
        metrics: nextMetrics,
        storyFlags: nextFlags,
        completedTasks: nextCompleted,
        currentLevel: nextLevel,
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    });

    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }
  },

  hangoutWithNpc: (npcId: NpcId) => {
    const state = get();
    const currentRel = state.relationships[npcId] ?? {
      friendship: 5,
      emotionalConnection: 0,
      lastHangoutDay: null,
      lastTalkDay: null,
    };

    if (currentRel.lastHangoutDay === state.day) {
      return {
        ok: false,
        reason: 'Kamu sudah hangout dengannya hari ini.',
      };
    }

    set((prev) => ({
      relationships: {
        ...prev.relationships,
        [npcId]: {
          ...currentRel,
          friendship: clamp100(currentRel.friendship + 12),
          emotionalConnection: clamp100(currentRel.emotionalConnection + 8),
          lastHangoutDay: prev.day,
        },
      },
      metrics: {
        ...prev.metrics,
        teamTrust: clamp100(prev.metrics.teamTrust + 1),
      },
    }));

    const savedAt = writeSnapshot(get());
    if (savedAt) {
      set({ lastSavedAt: savedAt });
    }

    return { ok: true };
  },

  markThreadAsRead: (threadId: ChatThreadId) =>
    set((state) => {
      const updated = state.messages.map((m) =>
        m.threadId === threadId ? { ...m, isRead: true } : m
      );
      return {
        messages: updated,
        unreadCount: updated.filter((m) => !m.isRead).length,
      };
    }),

  syncDynamicMessages: () =>
    set((state) => {
      const synced = mergeUnlockedMessages(state.messages, {
        day: state.day,
        location: state.location,
        storyFlags: state.storyFlags,
      });
      return {
        messages: synced.messages,
        unreadCount: synced.unreadCount,
      };
    }),

  setSmartphoneOpen: (open: boolean) => set({ isSmartphoneOpen: open }),

  setSleepModalOpen: (open: boolean) => set({ isSleepModalOpen: open }),

  setCareerDashboardOpen: (open: boolean) =>
    set({ isCareerDashboardOpen: open }),

  setSaveModalOpen: (open: boolean) => set({ isSaveModalOpen: open }),

  setWardrobeOpen: (open: boolean) => set({ isWardrobeOpen: open }),

  setGameMenuOpen: (open: boolean) => set({ isGameMenuOpen: open }),

  setEndingModalOpen: (open: boolean) => set({ isEndingModalOpen: open }),

  replayFromLevel: (targetLevel: number) => {
    set((state) => {
      const nextFlags: Record<string, StoryFlagValue> = { ...state.storyFlags };
      const flagsByMinLevel: [number, string[]][] = [
        [1, ['l1_looked_around', 'l1_unpacked_box', 'l1_completed', 'hr_onboarding_replied']],
        [2, ['l2_completed', 'olivia_briefing_done', 'kevin_intro_done']],
        [3, ['l3_completed', 'kc_problem_vs_solution']],
        [4, ['l4_completed', 'case_1_done', 'case_1_done_high', 'case_1_done_mid', 'case_1_done_low']],
        [5, ['l5_completed']],
        [6, ['l6_intro_seen', 'l6_completed']],
        [7, ['l7_completed']],
        [8, ['l8_intro_seen', 'l8_completed', 'case_2_done', 'case_2_done_high', 'case_2_done_mid', 'case_2_done_low']],
        [9, ['l9_completed', 'case_3_done', 'case_3_done_high', 'case_3_done_mid', 'case_3_done_low']],
        [10, ['chapter1_demo_done']],
        [11, ['l11_completed']],
        [12, ['l12_completed', 'kc_scope_creep']],
        [13, ['l13_completed']],
        [14, ['l14_completed']],
        [15, ['l15_completed', 'kc_vanity_vs_actionable']],
        [16, ['l16_completed', 'closer_connection_partner']],
        [17, ['l17_completed']],
        [18, ['l18_intro_seen', 'l18_completed', 'l18_release_decision']],
        [19, ['l19_completed']],
        [20, ['chapter2_retro_done', 'kc_effective_retro']],
        [21, ['l21_completed']],
        [22, ['l22_completed', 'kc_competitor_trap']],
        [23, ['l23_intro_seen', 'l23_completed', 'l23_ab_variant', 'l23_ab_split']],
        [24, ['l24_completed', 'kc_tech_debt']],
        [25, ['l25_completed']],
        [26, ['l26_completed', 'romantic_tension_partner']],
        [27, ['l27_intro_seen', 'l27_completed', 'l27_free_tier', 'l27_pro_price', 'kc_freemium_pricing']],
        [28, ['l28_completed']],
        [29, ['l29_completed']],
        [30, ['chapter3_trial_done']],
        [31, ['l31_completed']],
        [32, ['l32_completed']],
        [33, ['l33_completed', 'kc_team_burnout']],
        [34, ['l34_intro_seen', 'l34_completed', 'l34_triage_optimal']],
        [35, ['l35_completed', 'kc_blameless_postmortem']],
        [36, ['l36_completed', 'heart_to_heart_status', 'partner_npc_id', 'close_ally_npc_id']],
        [37, ['l37_completed']],
        [38, ['l38_completed', 'kc_strategic_pivot']],
        [39, ['l39_completed']],
        [40, ['chapter4_townhall_done']],
        [41, ['l41_completed']],
        [42, ['l42_completed']],
        [43, ['l43_completed', 'rejected_dark_pattern']],
        [44, ['l44_completed']],
        [45, ['l45_completed']],
        [46, ['l46_completed', 'finale_route_npc']],
        [47, ['l47_completed']],
        [48, ['l48_completed']],
        [49, ['l49_completed']],
        [50, ['chapter5_finale_done']],
      ];
      for (const [lvl, keys] of flagsByMinLevel) {
        if (lvl >= targetLevel) {
          for (const k of keys) delete nextFlags[k];
        }
      }
      return {
        currentLevel: targetLevel,
        time: '09:00',
        location: targetLevel === 1 ? 'harmoni_residence' : 'business_district',
        storyFlags: nextFlags,
        isEndingModalOpen: false,
        levelCompleteModal: null,
        activeScriptId: null,
      };
    });
    const savedAt = writeSnapshot(get());
    if (savedAt) set({ lastSavedAt: savedAt });
  },

  saveToStorage: () => {
    const savedAt = writeSnapshot(get());
    if (!savedAt) {
      return false;
    }
    set({ lastSavedAt: savedAt });
    return true;
  },

  loadFromStorage: () => {
    const snap = readSavedSnapshot();
    if (!snap) {
      return false;
    }
    set({
      introPhase: 'playing',
      hasStartedGame: true,
      playerProfile: snap.playerProfile,
      starterDecor: snap.starterDecor,
      ownedDecor: snap.ownedDecor,
      achievements: snap.achievements,
      day: snap.day,
      time: snap.time,
      location: snap.location,
      currentLevel: snap.currentLevel,
      xp: snap.xp,
      coins: snap.coins,
      skillPoints: snap.skillPoints,
      metrics: snap.metrics,
      storyFlags: snap.storyFlags,
      completedTasks: snap.completedTasks,
      relationships: snap.relationships,
      messages: snap.messages,
      unreadCount: snap.unreadCount,
      lastSavedAt: snap.savedAt,
      activeScriptId: null,
      activeDialogueNpcId: null,
      levelCompleteModal: null,
      isSmartphoneOpen: false,
      isSleepModalOpen: false,
      isCareerDashboardOpen: false,
      isSaveModalOpen: false,
      isWardrobeOpen: false,
    });
    return true;
  },

  resetGame: () => {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }

    const resetMsgs = mergeUnlockedMessages([], {
      day: START_DAY,
      location: INITIAL_LOCATION,
      storyFlags: {},
    });

    set({
      introPhase: 'title',
      hasStartedGame: false,
      playerProfile: { ...DEFAULT_PLAYER_PROFILE },
      starterDecor: null,
      ownedDecor: [],
      achievements: [],
      day: START_DAY,
      time: getStoryTimeForState(1, INITIAL_LOCATION, initFlags),
      location: INITIAL_LOCATION,
      currentLevel: 1,
      xp: 0,
      coins: 0,
      skillPoints: 0,
      metrics: { ...INITIAL_PM_METRICS },
      storyFlags: {},
      completedTasks: {},
      relationships: createInitialRelationships(),
      messages: resetMsgs.messages,
      unreadCount: resetMsgs.unreadCount,
      lastSavedAt: null,
      activeScriptId: null,
      activeDialogueNpcId: null,
      dialogueHistory: [],
      levelCompleteModal: null,
      isSmartphoneOpen: false,
      isSleepModalOpen: false,
      isCareerDashboardOpen: false,
      isSaveModalOpen: false,
      isWardrobeOpen: false,
    });
  },
}));
