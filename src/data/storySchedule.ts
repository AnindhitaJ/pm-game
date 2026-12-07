import type { StoryFlagValue } from '../types/dialogue';
import type { LocationId } from '../types/game';

/**
 * Daftar level yang dimulai pada hari baru (pemain harus tidur terlebih dahulu
 * sebelum memulai level-level ini agar siklus hari mengikuti alur cerita).
 */
export const SLEEP_CHECKPOINT_LEVELS = new Set<number>([
  5, 8, 11, 15, 17, 19, 21, 24, 27, 29, 31, 34, 35, 37, 40, 41, 44, 47, 49,
]);

export function getSleepCheckpointFlag(level: number): string {
  return `sleep_before_lv_${level}`;
}

export function needsSleepForLevel(
  level: number,
  storyFlags: Record<string, StoryFlagValue>
): boolean {
  if (!SLEEP_CHECKPOINT_LEVELS.has(level)) {
    return false;
  }
  return !Boolean(storyFlags[getSleepCheckpointFlag(level)]);
}

const LEVEL_STORY_TIMES: Record<number, string> = {
  1: '16:30',
  2: '09:00',
  3: '10:30',
  4: '12:00',
  5: '09:00',
  6: '13:30',
  7: '18:30',
  8: '09:00',
  9: '14:00',
  10: '16:00',
  11: '09:00',
  12: '11:00',
  13: '14:00',
  14: '16:00',
  15: '09:30',
  16: '18:30',
  17: '12:00',
  18: '18:00',
  19: '09:00',
  20: '14:00',
  21: '09:00',
  22: '11:00',
  23: '14:00',
  24: '09:30',
  25: '13:30',
  26: '19:00',
  27: '09:30',
  28: '18:00',
  29: '10:00',
  30: '14:00',
  31: '09:00',
  32: '11:30',
  33: '20:30',
  34: '12:30',
  35: '09:30',
  36: '19:30',
  37: '09:30',
  38: '13:30',
  39: '15:30',
  40: '09:00',
  41: '09:00',
  42: '11:30',
  43: '15:00',
  44: '10:30',
  45: '19:00',
  46: '20:30',
  47: '09:30',
  48: '14:00',
  49: '07:30',
  50: '10:00',
};

export function getStoryTimeForState(
  level: number,
  location: LocationId,
  storyFlags: Record<string, StoryFlagValue>
): string {
  if (needsSleepForLevel(level, storyFlags)) {
    return '21:00';
  }
  if (location === 'harmoni_residence') {
    if (level === 1) return '16:30';
    if (level === 49) return '07:30';
    return '07:00';
  }
  return LEVEL_STORY_TIMES[level] ?? '09:00';
}
