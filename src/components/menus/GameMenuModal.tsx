import { useEffect, useState } from 'react';
import { getCharacterBustAsset } from '../../data/assetManifest';
import rawCharactersData from '../../data/characters.json';
import { LOCATION_LABELS, PM_METRIC_LABELS } from '../../data/constants';
import { soundManager } from '../../game/audio/soundManager';
import { readSavedSnapshot, useGameStore } from '../../store/useGameStore';
import type { PMMetricKey } from '../../types/game';
import type { PlayerGender } from '../../types/player';
import {
  getRelationshipStage,
  type CharactersData,
} from '../../types/relationship';
import { PixelImage } from '../common/PixelImage';
import { PlayerAvatarPreview } from '../PlayerAvatarPreview';

const charactersData = rawCharactersData as CharactersData;

type MenuTab =
  | 'profile'
  | 'wardrobe'
  | 'career'
  | 'relationships'
  | 'achievements'
  | 'settings';

const ALL_CHAPTER1_ACHIEVEMENTS = [
  {
    title: 'First Steps',
    desc: 'Menyelesaikan malam pertama di Harmoni Residence (Level 01).',
  },
  {
    title: 'Team Player',
    desc: 'Berkenalan dengan seluruh 6 rekan inti Kataloka Digital (Level 02).',
  },
  {
    title: 'Problem Solver',
    desc: 'Menyelesaikan mini-case Problem Statement vs. Solution (Level 03).',
  },
  {
    title: 'Empathy Listener',
    desc: 'Menggali akar masalah UMKM bersama Nina di Warung Arunika (Level 04).',
  },
  {
    title: 'Bridge Builder',
    desc: 'Menyelaraskan desain Maya & teknis Kevin di Level 07.',
  },
  {
    title: 'Junior PM Ready',
    desc: 'Menuntaskan seluruh Chapter 1 dan mempresentasikan First Demo (Level 10).',
  },
];

const METRIC_KEYS: PMMetricKey[] = [
  'productQuality',
  'teamTrust',
  'stakeholderTrust',
  'deliveryProgress',
  'companyPerformance',
  'playerReputation',
];

export function GameMenuModal() {
  const isOpen = useGameStore((s) => s.isGameMenuOpen);
  const setGameMenuOpen = useGameStore((s) => s.setGameMenuOpen);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const updatePlayerProfile = useGameStore((s) => s.updatePlayerProfile);
  const day = useGameStore((s) => s.day);
  const time = useGameStore((s) => s.time);
  const location = useGameStore((s) => s.location);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const xp = useGameStore((s) => s.xp);
  const coins = useGameStore((s) => s.coins);
  const skillPoints = useGameStore((s) => s.skillPoints);
  const metrics = useGameStore((s) => s.metrics);
  const completedTasks = useGameStore((s) => s.completedTasks);
  const relationships = useGameStore((s) => s.relationships);
  const achievements = useGameStore((s) => s.achievements);
  const setCareerDashboardOpen = useGameStore((s) => s.setCareerDashboardOpen);
  const saveToStorage = useGameStore((s) => s.saveToStorage);
  const loadFromStorage = useGameStore((s) => s.loadFromStorage);
  const resetGame = useGameStore((s) => s.resetGame);

  const [activeTab, setActiveTab] = useState<MenuTab>('profile');
  const [audioSettings, setAudioSettings] = useState(() =>
    soundManager.getSettings()
  );
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSaveFeedback(null);
      setConfirmReset(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setGameMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, setGameMenuOpen]);

  if (!isOpen) {
    return null;
  }

  const savedSnap = readSavedSnapshot();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#241E30]/70 p-3 backdrop-blur-xs sm:p-6"
      onClick={() => setGameMenuOpen(false)}
    >
      <div
        className="pixel-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#7252A5] px-5 py-3 text-[#FFF5E8]">
          <div>
            <h2 className="text-sm font-black tracking-wide uppercase sm:text-base">
              Game Menu — Product Days
            </h2>
            <p className="text-[11px] text-[#FFF5E8]/80">
              {playerProfile.name} · Day {day} · {time} · Chapter{' '}
              {Math.ceil(currentLevel / 10)} · Level {currentLevel}/50
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGameMenuOpen(false)}
            className="cursor-pointer border-2 border-[#FFF5E8]/50 bg-[#55505D]/30 px-2.5 py-0.5 text-sm font-black hover:bg-[#E8B8C6] hover:text-[#55505D]"
          >
            ×
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 border-b-2 border-[#7252A5] bg-[#E8DDF3] p-2">
          {(
            [
              { id: 'profile', label: '👤 Profile' },
              { id: 'wardrobe', label: '👔 Wardrobe' },
              { id: 'career', label: '💼 Career' },
              { id: 'relationships', label: '💜 Relationships' },
              { id: 'achievements', label: '🏆 Achievements' },
              { id: 'settings', label: '⚙️ Settings & Save' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setActiveTab(tab.id);
              }}
              className={`cursor-pointer border-2 px-3 py-1.5 text-xs font-extrabold transition-colors ${
                activeTab === tab.id
                  ? 'border-[#55505D] bg-[#7252A5] text-[#FFF5E8]'
                  : 'border-transparent bg-[#FFF5E8] text-[#55505D] hover:border-[#7252A5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="pixel-card flex flex-col items-center p-4 sm:w-52 sm:shrink-0">
                <PlayerAvatarPreview
                  profile={playerProfile}
                  expression="smile"
                  size="lg"
                />
                <h3 className="mt-2.5 text-base font-black text-[#55505D]">
                  {playerProfile.name}
                </h3>
                <p className="text-xs font-bold text-[#7252A5]">
                  Junior PM · {playerProfile.gender}
                </p>
                <div className="mt-3 w-full space-y-1 border-t-2 border-[#E8DDF3] pt-2.5 text-xs">
                  <div className="flex justify-between">
                    <span>Level</span>
                    <span className="font-mono font-black text-[#7252A5]">
                      {currentLevel}/50
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>XP</span>
                    <span className="font-mono font-black">{xp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Coins</span>
                    <span className="font-mono font-black text-[#A77E62]">
                      {coins}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Skill Points</span>
                    <span className="font-mono font-black">{skillPoints}</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div className="pixel-card bg-white p-4">
                  <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                    6 Variabel Product Manager
                  </h4>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {METRIC_KEYS.map((key) => (
                      <div key={key}>
                        <div className="flex justify-between text-xs font-bold text-[#55505D]">
                          <span>{PM_METRIC_LABELS[key]}</span>
                          <span className="font-mono text-[#7252A5]">
                            {metrics[key]}/100
                          </span>
                        </div>
                        <div className="mt-1 h-2.5 w-full border border-[#55505D]/40 bg-[#E8DDF3]">
                          <div
                            className="h-full bg-[#7252A5]"
                            style={{ width: `${metrics[key]}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border-2 border-[#A8C5D5] bg-[#A8C5D5]/20 p-3 text-xs font-bold text-[#55505D]">
                  Lokasi saat ini: {LOCATION_LABELS[location]}
                </div>
              </div>
            </div>
          )}

          {/* WARDROBE */}
          {activeTab === 'wardrobe' && (
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <PlayerAvatarPreview
                profile={playerProfile}
                expression="neutral"
                size="lg"
              />
              <div className="flex w-full flex-1 flex-col gap-3.5">
                <div>
                  <label className="text-xs font-extrabold text-[#7252A5]">
                    Nama Karakter
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={playerProfile.name}
                    onChange={(e) =>
                      updatePlayerProfile({ name: e.target.value })
                    }
                    className="mt-1 w-full border-2 border-[#7252A5]/45 bg-white px-3 py-2 text-sm font-bold text-[#55505D]"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold text-[#7252A5]">
                    Pilih Protagonis
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['Female', 'Male'] as PlayerGender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('click');
                          updatePlayerProfile({ gender: g });
                        }}
                        className={`pixel-btn cursor-pointer py-2 text-xs font-extrabold ${
                          playerProfile.gender === g
                            ? 'bg-[#7252A5] text-[#FFF5E8]'
                            : 'bg-white text-[#55505D]'
                        }`}
                      >
                        {g} PM
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CAREER */}
          {activeTab === 'career' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#7252A5] bg-white p-4">
                <div>
                  <h3 className="text-sm font-black text-[#55505D]">
                    Kataloka Workspace — Backlog & Affinity Grouping
                  </h3>
                  <p className="text-xs text-[#55505D]/70">
                    Buka laptop kerja untuk mengerjakan studi kasus & PM
                    Academy.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playSfx('click');
                    setGameMenuOpen(false);
                    setCareerDashboardOpen(true);
                  }}
                  className="pixel-btn cursor-pointer bg-[#7252A5] px-4 py-2 text-xs font-extrabold text-[#FFF5E8]"
                >
                  💻 Buka Career Dashboard
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {Object.keys(completedTasks).length === 0 ? (
                  <p className="text-xs text-[#55505D]/70">
                    Belum ada kasus Backlog Board yang diselesaikan.
                  </p>
                ) : (
                  Object.values(completedTasks).map((task) => (
                    <div key={task.caseId} className="pixel-card bg-white p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#55505D]">
                          {task.caseTitle}
                        </span>
                        <span className="bg-[#7252A5] px-2 py-0.5 text-[10px] font-black text-[#FFF5E8]">
                          Grade {task.grade} ({task.score})
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#55505D]/70">
                        Kapasitas: {task.usedEffort}/{task.maxEffort} pts · Day{' '}
                        {task.completedAtDay}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* RELATIONSHIPS */}
          {activeTab === 'relationships' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {charactersData.characters.map((ch) => {
                const rel = relationships[ch.id] ?? {
                  friendship: 5,
                  emotionalConnection: 0,
                  lastHangoutDay: null,
                };
                const stage = getRelationshipStage(rel);
                const asset = getCharacterBustAsset(ch.id, 'smile');

                return (
                  <div
                    key={ch.id}
                    className="pixel-card flex items-center gap-3 bg-white p-3"
                  >
                    <PixelImage
                      src={asset.src}
                      alt={ch.name}
                      fallbackLabel={ch.avatarInitials}
                      fallbackAccent={ch.avatarColor}
                      variant="avatar"
                      className="h-14 w-14 shrink-0 border-2 border-[#7252A5] bg-[#E8DDF3] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-black text-[#55505D]">
                          {ch.name}
                        </span>
                        <span className="border border-[#7252A5]/40 bg-[#E8B8C6]/60 px-2 py-0.5 text-[10px] font-extrabold text-[#55505D]">
                          {stage}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-[#7252A5]">
                        {ch.role}
                      </p>
                      <p className="text-[11px] text-[#55505D]/70">
                        {ch.personality}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ACHIEVEMENTS */}
          {activeTab === 'achievements' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ALL_CHAPTER1_ACHIEVEMENTS.map((ach) => {
                const unlocked = achievements.includes(ach.title);
                return (
                  <div
                    key={ach.title}
                    className={`border-2 p-3 ${
                      unlocked
                        ? 'border-[#7252A5] bg-white'
                        : 'border-dashed border-[#55505D]/30 bg-white/50 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#55505D]">
                        {unlocked ? '🏆' : '🔒'} {ach.title}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#7252A5]">
                        {unlocked ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#55505D]/75">
                      {ach.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* SETTINGS & SAVE/LOAD */}
          {activeTab === 'settings' && (
            <div className="grid gap-4 md:grid-cols-2">
              {/* Audio Settings */}
              <div className="pixel-card bg-white p-4">
                <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                  🔊 Pengaturan Audio Pixel VN
                </h4>

                <div className="mt-3 space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-[#55505D]">
                      <span>BGM Volume</span>
                      <span className="font-mono">
                        {Math.round(audioSettings.bgmVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(audioSettings.bgmVolume * 100)}
                      onChange={(e) => {
                        const v = Number(e.target.value) / 100;
                        soundManager.setBgmVolume(v);
                        setAudioSettings(soundManager.getSettings());
                      }}
                      className="mt-1 w-full accent-[#7252A5]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-[#55505D]">
                      <span>SFX Volume</span>
                      <span className="font-mono">
                        {Math.round(audioSettings.sfxVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(audioSettings.sfxVolume * 100)}
                      onChange={(e) => {
                        const v = Number(e.target.value) / 100;
                        soundManager.setSfxVolume(v);
                        setAudioSettings(soundManager.getSettings());
                      }}
                      className="mt-1 w-full accent-[#7252A5]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.setMuted(!audioSettings.muted);
                        setAudioSettings(soundManager.getSettings());
                      }}
                      className={`pixel-btn cursor-pointer px-3 py-1.5 text-xs font-extrabold ${
                        audioSettings.muted
                          ? 'bg-[#E8B8C6] text-[#55505D]'
                          : 'bg-[#7252A5] text-[#FFF5E8]'
                      }`}
                    >
                      {audioSettings.muted ? '🔇 Unmute Audio' : '🔊 Mute Audio'}
                    </button>

                    <button
                      type="button"
                      onClick={() => soundManager.playSfx('level_up')}
                      className="pixel-btn cursor-pointer bg-[#E8DDF3] px-3 py-1.5 text-xs font-extrabold text-[#7252A5]"
                    >
                      Tes SFX
                    </button>
                  </div>
                </div>
              </div>

              {/* Save / Load / Reset */}
              <div className="pixel-card bg-white p-4">
                <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                  💾 Cloud-Ready Local Save
                </h4>
                <p className="mt-1 text-[11px] text-[#55505D]/70">
                  {savedSnap
                    ? `Slot tersimpan: Day ${savedSnap.day} · ${savedSnap.time} · Lv. ${savedSnap.currentLevel}`
                    : 'Belum ada data save tersimpan.'}
                </p>

                {saveFeedback && (
                  <div className="mt-2 border border-[#7252A5] bg-[#A8C5D5]/30 px-2.5 py-1.5 text-[11px] font-bold text-[#55505D]">
                    {saveFeedback}
                  </div>
                )}

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playSfx('click');
                      const ok = saveToStorage();
                      setSaveFeedback(
                        ok ? 'Progres tersimpan!' : 'Gagal menyimpan.'
                      );
                    }}
                    className="pixel-btn cursor-pointer bg-[#7252A5] py-2 text-xs font-extrabold text-[#FFF5E8]"
                  >
                    Simpan Sekarang
                  </button>
                  <button
                    type="button"
                    disabled={!savedSnap}
                    onClick={() => {
                      soundManager.playSfx('click');
                      loadFromStorage();
                      setGameMenuOpen(false);
                    }}
                    className={`pixel-btn py-2 text-xs font-extrabold ${
                      savedSnap
                        ? 'cursor-pointer bg-[#E8DDF3] text-[#7252A5]'
                        : 'cursor-not-allowed bg-[#55505D]/10 text-[#55505D]/40'
                    }`}
                  >
                    Muat Save Terakhir
                  </button>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="pixel-btn cursor-pointer bg-[#E8B8C6]/50 py-1.5 text-xs font-extrabold text-[#55505D]"
                    >
                      Reset Game
                    </button>
                  ) : (
                    <div className="flex items-center justify-between border border-[#A77E62] bg-[#E8B8C6]/45 p-2 text-xs">
                      <span className="font-bold">Yakin reset?</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="cursor-pointer border bg-white px-2 py-0.5 font-bold"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetGame();
                            setGameMenuOpen(false);
                          }}
                          className="cursor-pointer border bg-[#7252A5] px-2 py-0.5 font-bold text-white"
                        >
                          Ya
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
