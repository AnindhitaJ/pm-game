import { useEffect, useState } from 'react';
import rawTasksData from '../../data/chapter1_tasks.json';
import rawCharactersData from '../../data/characters.json';
import { PM_METRIC_LABELS } from '../../data/constants';
import { soundManager } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';
import type { ChapterTasksData } from '../../types/career';
import type { NpcId } from '../../types/dialogue';
import type { PMMetricKey, PMMetrics } from '../../types/game';
import {
  getRelationshipStage,
  type CharactersData,
  type RelationshipStage,
} from '../../types/relationship';

const tasksData = rawTasksData as ChapterTasksData;
const charactersData = rawCharactersData as CharactersData;

type EndingTab = 'ending' | 'report' | 'replay' | 'credits';

interface CareerEndingInfo {
  id: string;
  title: string;
  badge: string;
  summary: string;
}

function calculateCareerEnding(metrics: PMMetrics): CareerEndingInfo {
  const visionaryAvg =
    (metrics.stakeholderTrust +
      metrics.companyPerformance +
      metrics.playerReputation) /
    3;
  const peopleAvg = (metrics.teamTrust + metrics.productQuality) / 2;
  const growthAvg = (metrics.companyPerformance + metrics.deliveryProgress) / 2;

  if (
    metrics.stakeholderTrust >= 75 &&
    metrics.companyPerformance >= 75 &&
    metrics.playerReputation >= 75 &&
    visionaryAvg >= peopleAvg &&
    visionaryAvg >= growthAvg
  ) {
    return {
      id: 'visionary_leader',
      title: 'The Visionary Product Leader',
      badge: '🌟 Strategic Leadership Ending',
      summary:
        'Kamu berhasil menyelaraskan visi bisnis jangka panjang, kepercayaan investor Series A, dan inovasi ekosistem UMKM. Di bawah kepemimpinanmu, Kataloka Bisnis tumbuh menjadi standar baru teknologi usaha kecil di Indonesia.',
    };
  }

  if (peopleAvg >= growthAvg && peopleAvg >= 70) {
    return {
      id: 'peoples_champion',
      title: "The People's Champion",
      badge: '💜 Empathy & Craft Ending',
      summary:
        'Kamu memimpin dengan empati tinggi—menjaga tim bebas burnout, membangun budaya Blameless Post-Mortem, dan menolak dark pattern demi melindungi jutaan pemilik warung.',
    };
  }

  if (growthAvg >= 70) {
    return {
      id: 'growth_architect',
      title: 'The Growth Architect',
      badge: '🚀 Scale & Execution Ending',
      summary:
        'Eksperimen A/B yang tajam, strategi Kataloka Pro, dan kecepatan delivery yang konsisten di bawah komandomu membuat skala Kataloka Digital melesat berlipat ganda.',
    };
  }

  return {
    id: 'resilient_builder',
    title: 'The Resilient Builder',
    badge: '🛡️ Steady Builder Ending',
    summary:
      'Dari hari pertama yang canggung hingga peluncuran Kataloka Bisnis 2.0, kamu berdiri teguh melewati setiap krisis teknis, konflik tim, dan tekanan pasar hingga garis akhir.',
  };
}

const EPILOGUE_BY_NPC: Partial<Record<NpcId, string>> = {
  kevin_park:
    'Di luar jam kantor, Kevin tetap menjadi teman berjalan pulang favoritmu—kini kalian berbagi ruang kerja kecil di apartemen dengan dua gelas kopi hangat setiap pagi.',
  daniel_carter:
    'Daniel masih penuh energi dengan ide eksperimen barunya, tapi akhir pekan kalian di Kota Arunika kini selalu jadi waktu khusus tanpa target kuartal.',
  maya_putri:
    'Maya terus merancang pengalaman visual Kataloka Bisnis dengan penuh cinta, dan dinding ruang tamu kalian mulai dipenuhi sketsa serta ilustrasi kota Arunika.',
  olivia_chen:
    'Meski Olivia memimpin ekspansi regional di Singapura, panggilan video malam dan kunjungan akhir pekan membuat jarak tidak pernah terasa memisahkan langkah kalian.',
  nina:
    'Nina dan kamu terus menjadi pasangan yang paling memahami denyut nadi pemilik warung—merayakan setiap kemenangan kecil di sudut kafe Kota Arunika.',
  sarah_williams:
    'Sarah menjadi mentor sekaligus mitra strategis paling dekat dalam perjalananmu membawa Kataloka Digital ke panggung regional.',
};

const REPLAY_CHAPTERS = [
  {
    chapter: 1,
    level: 1,
    title: 'Chapter 1: First Day, New Life',
    desc: 'Mulai ulang dari hari pindahan di Harmoni Residence (Lv. 01).',
  },
  {
    chapter: 2,
    level: 11,
    title: 'Chapter 2: Building & Shipping',
    desc: 'Ulangi Sprint Kickoff, Scope Creep & Go/No-Go Release v1.1 (Lv. 11).',
  },
  {
    chapter: 3,
    level: 21,
    title: 'Chapter 3: Scaling & Strategy',
    desc: 'Ulangi A/B Test, Pricing Strategy & Romantic Tension Lv. 26 (Lv. 21).',
  },
  {
    chapter: 4,
    level: 31,
    title: 'Chapter 4: Leadership & Crisis',
    desc: 'Ulangi Crisis War Room Triage, Post-Mortem & Heart-to-Heart (Lv. 31).',
  },
  {
    chapter: 5,
    level: 41,
    title: 'Chapter 5: Legacy & Finale',
    desc: 'Ulangi perencanaan 2.0, rute akhir Lv. 46 & Grand Finale (Lv. 41).',
  },
];

export function EndingModal() {
  const isOpen = useGameStore((s) => s.isEndingModalOpen);
  const setEndingModalOpen = useGameStore((s) => s.setEndingModalOpen);
  const replayFromLevel = useGameStore((s) => s.replayFromLevel);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const metrics = useGameStore((s) => s.metrics);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const achievements = useGameStore((s) => s.achievements);
  const relationships = useGameStore((s) => s.relationships);
  const xp = useGameStore((s) => s.xp);
  const coins = useGameStore((s) => s.coins);
  const day = useGameStore((s) => s.day);

  const [activeTab, setActiveTab] = useState<EndingTab>('ending');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setEndingModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setEndingModalOpen]);

  if (!isOpen) {
    return null;
  }

  const careerEnding = calculateCareerEnding(metrics);

  const partnerId = storyFlags.partner_npc_id as NpcId | undefined;
  const highestNpc = [...charactersData.characters].sort((a, b) => {
    const ra = relationships[a.id];
    const rb = relationships[b.id];
    const scoreA = (ra?.friendship ?? 0) + (ra?.emotionalConnection ?? 0);
    const scoreB = (rb?.friendship ?? 0) + (rb?.emotionalConnection ?? 0);
    return scoreB - scoreA;
  })[0];

  const isSolo = storyFlags.finale_route_npc === 'solo_ally';
  const epilogueNpc =
    !isSolo && partnerId
      ? charactersData.characters.find((c) => c.id === partnerId)
      : !isSolo
        ? highestNpc
        : undefined;

  const epilogueText =
    isSolo || !epilogueNpc
      ? 'Kamu melangkah tegap di Kota Arunika dikelilingi sahabat-sahabat terbaik yang ditempa oleh suka duka membangun Kataloka Bisnis bersama.'
      : (EPILOGUE_BY_NPC[epilogueNpc.id] ??
        'Kalian melangkah bersama menatap masa depan cerah di Kota Arunika.');

  const unlockedCardsCount = tasksData.academyCards.filter((card) =>
    card.unlockFlags.every((flag) => Boolean(storyFlags[flag]))
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B2E]/80 p-3 backdrop-blur-xs sm:p-6"
      onClick={() => setEndingModalOpen(false)}
    >
      <div
        className="pixel-panel animate-vn-bust flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#7252A5] px-5 py-3.5 text-[#FFF5E8]">
          <div>
            <span className="text-[10px] font-extrabold tracking-widest uppercase opacity-85">
              ★ Product Days · 50/50 Complete ★
            </span>
            <h2 className="text-base font-black sm:text-lg">
              {careerEnding.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEndingModalOpen(false)}
            className="cursor-pointer border-2 border-[#FFF5E8]/50 bg-[#55505D]/30 px-2.5 py-0.5 text-sm font-black hover:bg-[#E8B8C6] hover:text-[#55505D]"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap gap-1.5 border-b-2 border-[#7252A5] bg-[#E8DDF3] p-2.5">
          {(
            [
              { id: 'ending', label: '🌟 Ending & Epilogue' },
              { id: 'report', label: '📊 Career Report Card' },
              { id: 'replay', label: '🔄 Chapter Select / Replay' },
              { id: 'credits', label: '🎬 Credits' },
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
          {activeTab === 'ending' && (
            <div className="flex flex-col gap-4">
              <div className="pixel-card bg-white p-5">
                <span className="inline-block border border-[#7252A5] bg-[#E8DDF3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#7252A5]">
                  {careerEnding.badge}
                </span>
                <h3 className="mt-2 text-xl font-black text-[#55505D]">
                  {careerEnding.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55505D]/85 sm:text-sm">
                  {careerEnding.summary}
                </p>
              </div>

              <div className="pixel-card bg-[#E8B8C6]/25 p-5">
                <span className="text-[10px] font-black tracking-widest text-[#7252A5] uppercase">
                  💜 Personal Epilogue —{' '}
                  {epilogueNpc
                    ? `${epilogueNpc.name} (${storyFlags.heart_to_heart_status ?? 'Partner'})`
                    : 'Close Ally & Tim Kataloka'}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#55505D] sm:text-sm">
                  {epilogueText}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="pixel-card bg-white p-3 text-center">
                  <div className="font-mono text-lg font-black text-[#7252A5]">
                    50/50
                  </div>
                  <div className="text-[10px] font-bold text-[#55505D]/70">
                    Levels Clear
                  </div>
                </div>
                <div className="pixel-card bg-white p-3 text-center">
                  <div className="font-mono text-lg font-black text-[#7252A5]">
                    {xp}
                  </div>
                  <div className="text-[10px] font-bold text-[#55505D]/70">
                    Total XP
                  </div>
                </div>
                <div className="pixel-card bg-white p-3 text-center">
                  <div className="font-mono text-lg font-black text-[#A77E62]">
                    {coins}
                  </div>
                  <div className="text-[10px] font-bold text-[#55505D]/70">
                    Sisa Coins
                  </div>
                </div>
                <div className="pixel-card bg-white p-3 text-center">
                  <div className="font-mono text-lg font-black text-[#7252A5]">
                    Day {day}
                  </div>
                  <div className="text-[10px] font-bold text-[#55505D]/70">
                    Perjalanan
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'report' && (
            <div className="flex flex-col gap-4">
              <div className="pixel-card bg-white p-4">
                <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                  Skor Akhir 6 Metrik PM — {playerProfile.name}
                </h4>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {(Object.keys(PM_METRIC_LABELS) as PMMetricKey[]).map(
                    (key) => (
                      <div key={key} className="bg-[#FAF3E7] p-2.5">
                        <div className="flex justify-between text-xs font-bold text-[#55505D]">
                          <span>{PM_METRIC_LABELS[key]}</span>
                          <span className="font-mono text-[#7252A5]">
                            {metrics[key]}/100
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full bg-[#E8DDF3]">
                          <div
                            className="h-full bg-[#7252A5]"
                            style={{ width: `${metrics[key]}%` }}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="pixel-card bg-white p-4">
                  <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                    📘 Knowledge Cards & Achievements
                  </h4>
                  <p className="mt-2 text-xs font-bold text-[#55505D]">
                    Knowledge Cards Terkumpul:{' '}
                    <span className="font-mono text-[#7252A5]">
                      {unlockedCardsCount}/{tasksData.academyCards.length}
                    </span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {achievements.length === 0 ? (
                      <span className="text-xs text-[#55505D]/65">
                        Belum ada achievement tercatat.
                      </span>
                    ) : (
                      achievements.map((ach) => (
                        <span
                          key={ach}
                          className="border border-[#7252A5] bg-[#E8DDF3] px-2 py-0.5 text-[11px] font-extrabold text-[#55505D]"
                        >
                          🏆 {ach}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="pixel-card bg-white p-4">
                  <h4 className="text-xs font-black tracking-wide text-[#7252A5] uppercase">
                    💜 Ringkasan Relasi Tim
                  </h4>
                  <div className="mt-2 space-y-1.5">
                    {charactersData.characters.map((ch) => {
                      const rel = relationships[ch.id] ?? {
                        friendship: 5,
                        emotionalConnection: 0,
                        lastHangoutDay: null,
                      };
                      const base = getRelationshipStage(rel);
                      const stage: RelationshipStage =
                        storyFlags.partner_npc_id === ch.id
                          ? 'Partner'
                          : storyFlags.close_ally_npc_id === ch.id
                            ? 'Close Ally'
                            : base;
                      return (
                        <div
                          key={ch.id}
                          className="flex items-center justify-between border-b border-[#E8DDF3] pb-1 text-xs"
                        >
                          <span className="font-bold text-[#55505D]">
                            {ch.name}
                          </span>
                          <span className="bg-[#E8DDF3] px-2 py-0.5 text-[10px] font-extrabold text-[#7252A5]">
                            {stage}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'replay' && (
            <div className="flex flex-col gap-3">
              <p className="text-xs text-[#55505D]/85">
                Pilih bab di bawah untuk mengulang progres dari awal chapter
                tersebut dan mencoba rute pilihan serta Ending yang berbeda:
              </p>
              <div className="grid gap-2.5">
                {REPLAY_CHAPTERS.map((ch) => (
                  <div
                    key={ch.chapter}
                    className="pixel-card flex flex-wrap items-center justify-between gap-3 bg-white p-3.5"
                  >
                    <div>
                      <div className="text-xs font-black text-[#7252A5]">
                        {ch.title}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#55505D]/80">
                        {ch.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        replayFromLevel(ch.level);
                      }}
                      className="pixel-btn cursor-pointer bg-[#7252A5] px-3.5 py-1.5 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
                    >
                      ↺ Mainkan Ulang (Lv. {String(ch.level).padStart(2, '0')})
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'credits' && (
            <div className="pixel-card bg-white p-6 text-center">
              <h3 className="text-lg font-black text-[#7252A5]">
                Product Days — Kataloka Digital
              </h3>
              <p className="mt-1 text-xs font-bold text-[#55505D]/75">
                50 Levels · Chapters 1–5 Complete Edition
              </p>
              <div className="mx-auto mt-4 max-w-md space-y-2 border-t-2 border-[#E8DDF3] pt-4 text-xs text-[#55505D]">
                <p>
                  <strong>Game Design &amp; Narrative:</strong> Product Days
                  Studio
                </p>
                <p>
                  <strong>Karakter Utama:</strong> {playerProfile.name}, Sarah
                  Williams, Olivia Chen, Kevin Park, Maya Putri, Daniel Carter,
                  Nina
                </p>
                <p>
                  <strong>Latar Kota:</strong> Kota Arunika · Harmoni Residence
                  · Kataloka Digital
                </p>
                <p className="pt-2 font-bold text-[#7252A5]">
                  Terima kasih telah bermain dan memimpin produk dengan hati,
                  data, dan keberanian!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
