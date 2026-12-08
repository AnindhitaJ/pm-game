import { useEffect, useState } from 'react';
import rawLevelsData from '../data/chapter1_levels.json';
import { LOCATION_LABELS, PM_METRIC_LABELS } from '../data/constants';
import { needsSleepForLevel } from '../data/storySchedule';
import { useGameStore } from '../store/useGameStore';
import type { PMMetricKey } from '../types/game';
import type { ChapterLevelsData } from '../types/player';

const chapter1Levels = rawLevelsData as ChapterLevelsData;

const METRIC_KEYS: PMMetricKey[] = [
  'productQuality',
  'teamTrust',
  'stakeholderTrust',
  'deliveryProgress',
  'companyPerformance',
  'playerReputation',
];

export function HudOverlay() {
  const hasStartedGame = useGameStore((state) => state.hasStartedGame);
  const playerProfile = useGameStore((state) => state.playerProfile);
  const day = useGameStore((state) => state.day);
  const time = useGameStore((state) => state.time);
  const location = useGameStore((state) => state.location);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const xp = useGameStore((state) => state.xp);
  const coins = useGameStore((state) => state.coins);
  const metrics = useGameStore((state) => state.metrics);
  const storyFlags = useGameStore((state) => state.storyFlags);
  const unreadCount = useGameStore((state) => state.unreadCount);
  const activeScriptId = useGameStore((state) => state.activeScriptId);
  const activeDialogueNpcId = useGameStore((state) => state.activeDialogueNpcId);
  const isSmartphoneOpen = useGameStore((state) => state.isSmartphoneOpen);
  const isSleepModalOpen = useGameStore((state) => state.isSleepModalOpen);
  const isCareerDashboardOpen = useGameStore(
    (state) => state.isCareerDashboardOpen
  );
  const isSaveModalOpen = useGameStore((state) => state.isSaveModalOpen);
  const isWardrobeOpen = useGameStore((state) => state.isWardrobeOpen);
  const isGameMenuOpen = useGameStore((state) => state.isGameMenuOpen);
  const setSmartphoneOpen = useGameStore((state) => state.setSmartphoneOpen);
  const setSaveModalOpen = useGameStore((state) => state.setSaveModalOpen);
  const setGameMenuOpen = useGameStore((state) => state.setGameMenuOpen);
  const setEndingModalOpen = useGameStore((state) => state.setEndingModalOpen);

  const [showMobileStats, setShowMobileStats] = useState(false);
  const [showMobileObjective, setShowMobileObjective] = useState(true);
  const isConversationActive = Boolean(activeScriptId || activeDialogueNpcId);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (
        !hasStartedGame ||
        activeScriptId ||
        activeDialogueNpcId ||
        isSleepModalOpen ||
        isCareerDashboardOpen ||
        isSaveModalOpen ||
        isWardrobeOpen ||
        isGameMenuOpen
      ) {
        return;
      }

      if (e.key === 'Tab' || e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setSmartphoneOpen(!isSmartphoneOpen);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [
    hasStartedGame,
    activeScriptId,
    activeDialogueNpcId,
    isSmartphoneOpen,
    isSleepModalOpen,
    isCareerDashboardOpen,
    isSaveModalOpen,
    isWardrobeOpen,
    isGameMenuOpen,
    setSmartphoneOpen,
  ]);

  if (!hasStartedGame) {
    return null;
  }

  const currentLevelDef =
    chapter1Levels.levels.find((l) => l.level === currentLevel) ??
    chapter1Levels.levels[0];
  const currentChapter = Math.ceil(currentLevel / 10);
  const isAllAvailableChaptersComplete = Boolean(
    storyFlags.chapter5_finale_done
  );
  const mustSleepNow =
    !isAllAvailableChaptersComplete &&
    needsSleepForLevel(currentLevel, storyFlags);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-3">
        {/* Kolom Kiri: Status Waktu/Lokasi + Current Objective */}
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="pixel-card pointer-events-auto px-2.5 py-1.5 sm:px-3.5 sm:py-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-extrabold text-[#55505D] sm:justify-start sm:gap-2 sm:text-sm">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="border border-[#55505D] bg-[#7252A5] px-1.5 py-0.5 text-[10px] font-black text-[#FFF5E8] sm:px-2 sm:text-[11px]">
                  Day {day}
                </span>
                <span className="font-mono text-xs font-black text-[#7252A5] sm:text-sm">
                  {time}
                </span>
                <span className="border border-[#7252A5]/40 bg-[#E8B8C6]/65 px-1.5 py-0.5 text-[10px] font-extrabold text-[#55505D] sm:px-2 sm:text-[11px]">
                  Ch.{currentChapter} · Lv.{currentLevel}/50
                </span>
                <span className="text-[11px] font-black text-[#55505D] sm:text-xs">
                  {playerProfile.name}
                </span>
              </div>
            </div>
            <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] font-bold text-[#55505D]/80 sm:mt-1 sm:justify-start sm:gap-3 sm:text-[11px]">
              <span className="truncate">{LOCATION_LABELS[location]}</span>
              <span className="shrink-0 font-mono text-[#7252A5]">
                {xp} XP · {coins} Coins
              </span>
            </div>
          </div>

          {/* Current Objective Card (bisa dilipat di HP, disembunyikan saat dialog) */}
          <div
            className={`pixel-card pointer-events-auto max-w-sm px-2.5 py-1.5 sm:px-3 sm:py-2 ${
              isConversationActive ? 'hidden sm:block' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black tracking-wide text-[#7252A5] uppercase">
                {isAllAvailableChaptersComplete
                  ? '★ Game Complete · 50/50 (100%) ★'
                  : `Ch. ${currentChapter} · Objective Lv. ${String(currentLevelDef.level).padStart(2, '0')}`}
              </span>
              <div className="flex items-center gap-1">
                <span className="bg-[#E8DDF3] px-1.5 py-0.5 text-[10px] font-extrabold text-[#7252A5]">
                  {isAllAvailableChaptersComplete ? '100%' : currentLevelDef.title}
                </span>
                <button
                  type="button"
                  onClick={() => setShowMobileObjective((v) => !v)}
                  className="cursor-pointer border border-[#7252A5]/30 bg-white px-1.5 py-0.5 text-[10px] font-black text-[#7252A5] sm:hidden"
                  aria-label="Toggle Objective"
                >
                  {showMobileObjective ? '▴' : '▾'}
                </button>
              </div>
            </div>
            <div className={showMobileObjective ? 'block' : 'hidden sm:block'}>
              <p className="mt-1 text-[11px] font-bold leading-snug text-[#55505D] sm:text-xs">
                {isAllAvailableChaptersComplete
                  ? 'Selamat! Kamu telah menuntaskan seluruh 50 level Product Days!'
                  : mustSleepNow
                    ? `Aktivitas hari ini selesai! Pulang ke Harmoni Residence dan tidur untuk melanjutkan ke Day ${day + 1}.`
                    : currentLevelDef.objective}
              </p>
              {isAllAvailableChaptersComplete ? (
                <button
                  type="button"
                  onClick={() => setEndingModalOpen(true)}
                  className="pixel-btn mt-2 cursor-pointer bg-[#7252A5] px-2.5 py-1 text-[11px] font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
                >
                  🏆 Buka Ending &amp; Report Card
                </button>
              ) : (
                <p className="mt-1 border-t border-[#E8DDF3] pt-1 text-[10px] font-semibold text-[#7252A5] sm:text-[11px]">
                  💡{' '}
                  {mustSleepNow
                    ? `Klik 🌙 Tidur untuk beristirahat sebelum memulai Level ${String(currentLevel).padStart(2, '0')}.`
                    : currentLevelDef.hint}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Ringkasan variabel PM + Tombol Menu Utama */}
        <div className="flex flex-col items-stretch gap-1.5 sm:items-end sm:gap-2">
          <div
            className={`pixel-card pointer-events-auto grid-cols-2 gap-x-4 gap-y-1 px-3 py-1.5 sm:grid sm:grid-cols-3 sm:px-3.5 sm:py-2 ${
              showMobileStats && !isConversationActive
                ? 'grid'
                : 'hidden sm:grid'
            }`}
          >
            {METRIC_KEYS.map((key) => (
              <div
                key={key}
                className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]"
              >
                <span className="font-semibold text-[#55505D]/80">
                  {PM_METRIC_LABELS[key]}
                </span>
                <span className="font-mono font-black text-[#7252A5]">
                  {metrics[key]}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            {!isConversationActive && (
              <button
                type="button"
                onClick={() => setShowMobileStats((v) => !v)}
                className="pixel-btn pointer-events-auto cursor-pointer bg-[#E8DDF3] px-2.5 py-1 text-[11px] font-extrabold text-[#7252A5] sm:hidden"
              >
                📊 {showMobileStats ? 'Tutup Stats' : 'Stats'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setGameMenuOpen(true)}
              className="pixel-btn pointer-events-auto cursor-pointer bg-[#FFF5E8] px-3 py-1 text-[11px] font-extrabold text-[#7252A5] hover:bg-[#E8DDF3] sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              <span className="sm:hidden">☰ Menu</span>
              <span className="hidden sm:inline">
                ☰ Menu · Profile · Audio · Achievements
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Baris Bawah: Save/Load & Smartphone */}
      <div className="flex items-end justify-end gap-2">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSaveModalOpen(true)}
            className="pixel-btn cursor-pointer bg-[#FFF5E8] px-3.5 py-2 text-xs font-extrabold text-[#7252A5] hover:bg-[#E8DDF3]"
            aria-label="Save / Load Game"
          >
            💾 Save / Load
          </button>

          <button
            type="button"
            onClick={() => setSmartphoneOpen(!isSmartphoneOpen)}
            className="pixel-btn relative flex cursor-pointer items-center gap-2 bg-[#7252A5] px-4 py-2 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
            aria-label="Buka Smartphone"
          >
            <span className="text-sm leading-none" aria-hidden="true">
              📱
            </span>
            <span>Smartphone</span>
            <span className="hidden text-[10px] opacity-75 sm:inline">
              (Tab/M)
            </span>
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center border-2 border-[#55505D] bg-[#E8B8C6] px-1 text-[10px] font-black text-[#55505D]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
