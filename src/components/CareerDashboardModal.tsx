import { useEffect, useMemo, useState } from 'react';
import rawTasksData from '../data/chapter1_tasks.json';
import { PM_METRIC_LABELS } from '../data/constants';
import { soundManager } from '../game/audio/soundManager';
import { useGameStore } from '../store/useGameStore';
import { AbTestSimulatorPanel } from './career/AbTestSimulatorPanel';
import { CrisisWarRoomPanel } from './career/CrisisWarRoomPanel';
import { GoNoGoChecklistPanel } from './career/GoNoGoChecklistPanel';
import { PricingSimulatorPanel } from './career/PricingSimulatorPanel';
import type {
  BacklogPriority,
  CareerCaseDefinition,
  ChapterTasksData,
  CompletedTaskResult,
} from '../types/career';
import type { PMMetricKey } from '../types/game';

const chapter1Tasks = rawTasksData as ChapterTasksData;

type WorkspaceTab = 'backlog' | 'academy';

const AFFINITY_CASE_ID = 'case_affinity_lv6';
const GONOGO_CASE_ID = 'case_gonogo_lv18';
const ABTEST_CASE_ID = 'case_abtest_lv23';
const PRICING_CASE_ID = 'case_pricing_lv27';
const CRISIS_CASE_ID = 'case_crisis_lv34';

type AffinityCategory = 'bug_usability' | 'growth_experiment' | 'core_umkm';

interface AffinityCard {
  id: string;
  source: string;
  title: string;
  expected: AffinityCategory;
}

const AFFINITY_CATEGORIES: { id: AffinityCategory; label: string; color: string }[] = [
  { id: 'bug_usability', label: 'Bug / Usability', color: 'border-[#E8B8C6] bg-[#E8B8C6]/20' },
  { id: 'growth_experiment', label: 'Growth Experiment', color: 'border-[#A8C5D5] bg-[#A8C5D5]/25' },
  { id: 'core_umkm', label: 'Core UMKM Need', color: 'border-[#7252A5]/45 bg-[#E8DDF3]/55' },
];

const AFFINITY_CARDS: AffinityCard[] = [
  {
    id: 'af_1',
    source: 'Nina (CS)',
    title: 'Stok gula & minyak hilang catatan saat WiFi warung terputus',
    expected: 'bug_usability',
  },
  {
    id: 'af_2',
    source: 'Maya (Design)',
    title: 'Tombol kasir terlalu kecil dan sulit ditekan saat antrean ramai',
    expected: 'bug_usability',
  },
  {
    id: 'af_3',
    source: 'Daniel (Growth)',
    title: 'Fitur Promo Flash Sale untuk mendorong transaksi kuartal ini',
    expected: 'growth_experiment',
  },
  {
    id: 'af_4',
    source: 'Daniel (Growth)',
    title: 'Program poin referral bagi pemilik warung yang mengajak teman',
    expected: 'growth_experiment',
  },
  {
    id: 'af_5',
    source: 'Nina (CS)',
    title: 'Peringatan stok hampir habis agar toko tidak kehabisan bahan',
    expected: 'core_umkm',
  },
  {
    id: 'af_6',
    source: 'Maya (Design)',
    title: 'Cetak struk thermal Bluetooth sederhana untuk pelanggan harian',
    expected: 'core_umkm',
  },
];

const PRIORITY_COLUMNS: {
  id: BacklogPriority;
  label: string;
  subtitle: string;
  accentClass: string;
}[] = [
  {
    id: 'must_have',
    label: 'Must Have',
    subtitle: 'Masuk Sprint Aktif (menghitung kapasitas)',
    accentClass: 'border-[#6D5BD0]/40 bg-[#6D5BD0]/8',
  },
  {
    id: 'should_have',
    label: 'Should Have',
    subtitle: 'Antrean sprint berikutnya',
    accentClass: 'border-[#93B8E8]/60 bg-[#93B8E8]/12',
  },
  {
    id: 'later_discovery',
    label: 'Later / Discovery',
    subtitle: 'Butuh riset / validasi dulu',
    accentClass: 'border-[#E5A9B8]/60 bg-[#E5A9B8]/12',
  },
];

const CASE_REQUIRED_LEVEL: Record<string, number> = {
  case_1_user_requests: 4,
  [AFFINITY_CASE_ID]: 6,
  case_2_first_backlog: 8,
  case_3_small_challenge: 9,
  [GONOGO_CASE_ID]: 18,
  [ABTEST_CASE_ID]: 23,
  [PRICING_CASE_ID]: 27,
  [CRISIS_CASE_ID]: 34,
};

const AFFINITY_REQUIRED_LEVEL = 6;

const IMPACT_BADGE_CLASS: Record<string, string> = {
  High: 'bg-[#6D5BD0] text-[#FAF3E7]',
  Medium: 'bg-[#93B8E8]/50 text-[#2D2640]',
  Low: 'bg-[#2D2640]/12 text-[#2D2640]/75',
};

const createInitialAssignments = (
  careerCase: CareerCaseDefinition
): Record<string, BacklogPriority> => {
  const initial: Record<string, BacklogPriority> = {};
  for (const item of careerCase.items) {
    initial[item.id] = 'should_have';
  }
  return initial;
};

function evaluateSprintPlan(
  careerCase: CareerCaseDefinition,
  assignments: Record<string, BacklogPriority>,
  currentDay: number
): CompletedTaskResult {
  let matchedCount = 0;
  let usedEffort = 0;
  let mustHaveBugs = 0;
  let mustHaveFeatures = 0;
  const tradeOffNotes: string[] = [];

  for (const item of careerCase.items) {
    const chosen = assignments[item.id] ?? 'should_have';
    if (chosen === item.recommendedPriority) {
      matchedCount += 1;
    }
    if (chosen === 'must_have') {
      usedEffort += item.effort;
      if (item.type === 'bugfix') mustHaveBugs += 1;
      if (item.type === 'feature') mustHaveFeatures += 1;
    }
  }

  const totalItems = careerCase.items.length;
  const accuracyRatio = totalItems > 0 ? matchedCount / totalItems : 0;
  const isOverCapacity = usedEffort > careerCase.sprintCapacity;
  const isEmptySprint = usedEffort === 0;

  let score = Math.round(accuracyRatio * 85);
  if (!isOverCapacity && !isEmptySprint) {
    score += 15;
  } else if (isOverCapacity) {
    score = Math.max(25, score - 20);
  } else if (isEmptySprint) {
    score = Math.max(20, score - 25);
  }
  score = Math.max(0, Math.min(100, score));

  let grade: 'S' | 'A' | 'B' | 'C' = 'C';
  if (score >= 90) grade = 'S';
  else if (score >= 75) grade = 'A';
  else if (score >= 55) grade = 'B';

  if (isOverCapacity) {
    tradeOffNotes.push(
      `Kapasitas sprint terlampaui (${usedEffort}/${careerCase.sprintCapacity} pts): risiko burnout dan penurunan kualitas rilis meningkat.`
    );
  } else if (isEmptySprint) {
    tradeOffNotes.push(
      'Tidak ada item di Must Have: tim engineering tidak memiliki target delivery untuk sprint ini.'
    );
  } else {
    tradeOffNotes.push(
      `Kapasitas sprint terjaga (${usedEffort}/${careerCase.sprintCapacity} pts): beban kerja tim tetap sehat dan realistis.`
    );
  }

  if (mustHaveBugs > 0 && mustHaveFeatures > 0) {
    tradeOffNotes.push(
      'Kombinasi seimbang antara perbaikan bug fondasional dan fitur bernilai tinggi bagi UMKM.'
    );
  } else if (mustHaveBugs === 0) {
    tradeOffNotes.push(
      'Belum ada perbaikan bug kritis di Must Have — waspadai akumulasi tech debt & keluhan CS.'
    );
  }

  // Add rationale from up to 2 mismatched items as actionable learning notes
  const missedItems = careerCase.items.filter(
    (item) => (assignments[item.id] ?? 'should_have') !== item.recommendedPriority
  );
  for (const missed of missedItems.slice(0, 2)) {
    tradeOffNotes.push(`${missed.title}: ${missed.rationale}`);
  }

  const metricDeltas: Partial<Record<PMMetricKey, number>> = {
    productQuality: score >= 75 ? 4 : score >= 55 ? 2 : -3,
    teamTrust: isOverCapacity ? -4 : score >= 75 ? 4 : 1,
    stakeholderTrust: score >= 75 ? 3 : 1,
    deliveryProgress: isEmptySprint ? 0 : isOverCapacity ? 2 : 5,
    companyPerformance: score >= 75 ? 3 : 1,
    playerReputation: score >= 85 ? 4 : score >= 60 ? 2 : 0,
  };

  const multiplier = grade === 'S' ? 1.25 : grade === 'A' ? 1.1 : 1;
  const rewards = {
    xp: Math.round(careerCase.baseRewards.xp * multiplier),
    coins: Math.round(careerCase.baseRewards.coins * multiplier),
    skillPoints: careerCase.baseRewards.skillPoints,
  };

  return {
    caseId: careerCase.id,
    caseTitle: careerCase.title,
    score,
    grade,
    usedEffort,
    maxEffort: careerCase.sprintCapacity,
    tradeOffNotes,
    metricDeltas,
    rewards,
    completedAtDay: currentDay,
  };
}

export function CareerDashboardModal() {
  const isOpen = useGameStore((s) => s.isCareerDashboardOpen);
  const setCareerDashboardOpen = useGameStore((s) => s.setCareerDashboardOpen);
  const completeCareerCase = useGameStore((s) => s.completeCareerCase);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );
  const completedTasks = useGameStore((s) => s.completedTasks);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const day = useGameStore((s) => s.day);
  const time = useGameStore((s) => s.time);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('backlog');
  const [affinityAssignments, setAffinityAssignments] = useState<
    Record<string, AffinityCategory>
  >({
    af_1: 'core_umkm',
    af_2: 'core_umkm',
    af_3: 'core_umkm',
    af_4: 'core_umkm',
    af_5: 'core_umkm',
    af_6: 'core_umkm',
  });
  const [affinityResultMsg, setAffinityResultMsg] = useState<string | null>(
    null
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    chapter1Tasks.cases[0].id
  );
  const [assignmentsByCase, setAssignmentsByCase] = useState<
    Record<string, Record<string, BacklogPriority>>
  >(() => {
    const map: Record<string, Record<string, BacklogPriority>> = {};
    for (const c of chapter1Tasks.cases) {
      map[c.id] = createInitialAssignments(c);
    }
    return map;
  });
  const [latestResult, setLatestResult] = useState<CompletedTaskResult | null>(
    null
  );

  const selectedCase = useMemo(
    () =>
      chapter1Tasks.cases.find((c) => c.id === selectedCaseId) ??
      chapter1Tasks.cases[0],
    [selectedCaseId]
  );

  const currentAssignments = assignmentsByCase[selectedCase.id] ?? {};

  const usedEffort = useMemo(() => {
    return selectedCase.items.reduce((sum, item) => {
      return currentAssignments[item.id] === 'must_have'
        ? sum + item.effort
        : sum;
    }, 0);
  }, [selectedCase, currentAssignments]);

  const isOverCapacity = usedEffort > selectedCase.sprintCapacity;
  const capacityPct = Math.min(
    100,
    Math.round((usedEffort / selectedCase.sprintCapacity) * 100)
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Otomatis pilih kasus aktif yang belum selesai saat membuka Laptop
    if (currentLevel >= 4 && !storyFlags.case_1_done) {
      setSelectedCaseId('case_1_user_requests');
    } else if (currentLevel >= 6 && !storyFlags.l6_completed) {
      setSelectedCaseId(AFFINITY_CASE_ID);
    } else if (currentLevel >= 8 && !storyFlags.case_2_done) {
      setSelectedCaseId('case_2_first_backlog');
    } else if (currentLevel >= 9 && !storyFlags.case_3_done) {
      setSelectedCaseId('case_3_small_challenge');
    } else if (currentLevel >= 18 && !storyFlags.l18_completed) {
      setSelectedCaseId(GONOGO_CASE_ID);
    } else if (currentLevel >= 23 && !storyFlags.l23_completed) {
      setSelectedCaseId(ABTEST_CASE_ID);
    } else if (currentLevel >= 27 && !storyFlags.l27_completed) {
      setSelectedCaseId(PRICING_CASE_ID);
    } else if (currentLevel >= 34 && !storyFlags.l34_completed) {
      setSelectedCaseId(CRISIS_CASE_ID);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCareerDashboardOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    currentLevel,
    storyFlags.case_1_done,
    storyFlags.l6_completed,
    storyFlags.case_2_done,
    storyFlags.case_3_done,
    storyFlags.l18_completed,
    storyFlags.l23_completed,
    storyFlags.l27_completed,
    storyFlags.l34_completed,
    setCareerDashboardOpen,
  ]);

  // Urutan kronologis 4 kasus Chapter 1 (Lv. 4 -> Lv. 6 -> Lv. 8 -> Lv. 9)
  const unifiedCases = useMemo(() => {
    const c1 = chapter1Tasks.cases[0];
    const c2 = chapter1Tasks.cases[1];
    const c3 = chapter1Tasks.cases[2];
    return [
      {
        id: c1.id,
        levelRange: c1.levelRange,
        title: c1.title,
        subtitle: c1.subtitle,
      },
      {
        id: AFFINITY_CASE_ID,
        levelRange: 'Lv. 6',
        title: 'Affinity Grouping: Too Many Ideas',
        subtitle: 'Kelompokkan 6 ide fitur dari Nina, Daniel & Maya',
      },
      {
        id: c2.id,
        levelRange: c2.levelRange,
        title: c2.title,
        subtitle: c2.subtitle,
      },
      {
        id: c3.id,
        levelRange: c3.levelRange,
        title: c3.title,
        subtitle: c3.subtitle,
      },
      {
        id: GONOGO_CASE_ID,
        levelRange: 'Lv. 18',
        title: 'Go / No-Go Release Checklist',
        subtitle: 'Tinjau QA, API & CS sebelum meluncurkan v1.1',
      },
      {
        id: ABTEST_CASE_ID,
        levelRange: 'Lv. 23',
        title: 'A/B Test Simulator',
        subtitle: 'Uji varian onboarding UMKM & proyeksi metrik',
      },
      {
        id: PRICING_CASE_ID,
        levelRange: 'Lv. 27',
        title: 'Pricing Simulator',
        subtitle: 'Susun struktur Freemium vs Kataloka Pro',
      },
      {
        id: CRISIS_CASE_ID,
        levelRange: 'Lv. 34',
        title: 'Crisis War Room Triage',
        subtitle: 'Urutkan tindakan darurat saat server outage',
      },
    ];
  }, []);

  if (!isOpen) {
    return null;
  }

  const handleMovePriority = (itemId: string, priority: BacklogPriority) => {
    setAssignmentsByCase((prev) => ({
      ...prev,
      [selectedCase.id]: {
        ...(prev[selectedCase.id] ?? {}),
        [itemId]: priority,
      },
    }));
  };

  const isAffinitySelected = selectedCaseId === AFFINITY_CASE_ID;
  const isGoNoGoSelected = selectedCaseId === GONOGO_CASE_ID;
  const isAbTestSelected = selectedCaseId === ABTEST_CASE_ID;
  const isPricingSelected = selectedCaseId === PRICING_CASE_ID;
  const isCrisisSelected = selectedCaseId === CRISIS_CASE_ID;
  const selectedCaseRequiredLevel =
    CASE_REQUIRED_LEVEL[selectedCaseId] ?? 1;
  const isSelectedCaseLocked = currentLevel < selectedCaseRequiredLevel;
  const isAffinityLocked = currentLevel < AFFINITY_REQUIRED_LEVEL;

  const handleSubmitSprintPlan = () => {
    if (isSelectedCaseLocked) {
      return;
    }
    soundManager.playSfx('level_up');
    const result = evaluateSprintPlan(selectedCase, currentAssignments, day);
    completeCareerCase({
      result,
      storyFlag: selectedCase.storyFlagOnComplete,
      targetLevel: selectedCase.targetLevelOnComplete,
      timeCostMinutes: selectedCase.timeCostMinutes,
    });
    setLatestResult(result);

    if (selectedCase.id === 'case_2_first_backlog' && !storyFlags.l8_completed) {
      completeLevelWithSummary(
        {
          levelCompleted: 8,
          title: 'Level 08 Complete — The First Backlog',
          subtitle:
            'Sprint 1 Backlog Kataloka Bisnis berhasil dikunci sesuai kapasitas tim engineering Kevin!',
          xpReward: 180,
          coinsReward: 220,
          unlockedLevel: 9,
        },
        'l8_completed'
      );
    }
  };

  const handleSubmitAffinity = () => {
    if (isAffinityLocked) {
      return;
    }
    let correct = 0;
    for (const card of AFFINITY_CARDS) {
      if (affinityAssignments[card.id] === card.expected) {
        correct += 1;
      }
    }
    const accuracy = Math.round((correct / AFFINITY_CARDS.length) * 100);
    setAffinityResultMsg(
      `Affinity Grouping selesai! Akurasi pengelompokan: ${correct}/${AFFINITY_CARDS.length} kartu (${accuracy}%).`
    );

    completeLevelWithSummary(
      {
        levelCompleted: 6,
        title: 'Level 06 Complete — Too Many Ideas',
        subtitle: `Kamu berhasil mengelompokkan 6 ide menumpuk dengan akurasi ${accuracy}% ke Bug/Usability, Growth Experiment, dan Core UMKM Need!`,
        xpReward: 170,
        coinsReward: 200,
        unlockedLevel: 7,
      },
      'l6_completed'
    );
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#1E1B2E]/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={() => setCareerDashboardOpen(false)}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-[#4B3C9E] bg-[#FAF3E7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Laptop Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#4B3C9E] px-5 py-3.5 text-[#FAF3E7]">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6D5BD0] text-sm font-extrabold">
              KB
            </span>
            <div>
              <h2 className="text-sm font-extrabold tracking-wide sm:text-base">
                Kataloka Workspace — Career Dashboard
              </h2>
              <p className="text-[11px] text-[#FAF3E7]/75">
                Kataloka Bisnis · Day {day} · {time}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              role="tablist"
              aria-label="Navigasi Workspace"
              className="flex items-center gap-1 rounded-xl border border-white/25 bg-[#241E30]/55 p-1 shadow-inner"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'backlog'}
                onClick={() => {
                  soundManager.playSfx('click');
                  setActiveTab('backlog');
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  activeTab === 'backlog'
                    ? 'bg-[#FAF3E7] text-[#4B3C9E] shadow-sm'
                    : 'text-[#FAF3E7]/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                <span>📋</span>
                <span>Workspace Board</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'academy'}
                onClick={() => {
                  soundManager.playSfx('click');
                  setActiveTab('academy');
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  activeTab === 'academy'
                    ? 'bg-[#FAF3E7] text-[#4B3C9E] shadow-sm'
                    : 'text-[#FAF3E7]/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                <span>🎓</span>
                <span>PM Academy</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCareerDashboardOpen(false)}
              className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-[#FAF3E7]/15 text-base font-bold hover:bg-[#E5A9B8] hover:text-[#2D2640]"
              aria-label="Tutup Workspace"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'backlog' && (
            <div className="flex flex-col gap-4">
              {/* Case Selector (8 Kasus Kronologis Ch. 1–4) */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {unifiedCases.map((c) => {
                  const isAffinityCard = c.id === AFFINITY_CASE_ID;
                  const isGoNoGoCard = c.id === GONOGO_CASE_ID;
                  const isAbTestCard = c.id === ABTEST_CASE_ID;
                  const isPricingCard = c.id === PRICING_CASE_ID;
                  const isCrisisCard = c.id === CRISIS_CASE_ID;
                  const done = completedTasks[c.id];
                  const isSpecialDone =
                    (isAffinityCard && Boolean(storyFlags.l6_completed)) ||
                    (isGoNoGoCard && Boolean(storyFlags.l18_completed)) ||
                    (isAbTestCard && Boolean(storyFlags.l23_completed)) ||
                    (isPricingCard && Boolean(storyFlags.l27_completed)) ||
                    (isCrisisCard && Boolean(storyFlags.l34_completed));
                  const isSelected = c.id === selectedCaseId;
                  const reqLvl = CASE_REQUIRED_LEVEL[c.id] ?? 1;
                  const isLocked = currentLevel < reqLvl;

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setSelectedCaseId(c.id);
                        setLatestResult(completedTasks[c.id] ?? null);
                      }}
                      className={`flex cursor-pointer flex-col rounded-2xl border-2 p-3 text-left transition-all ${
                        isSelected
                          ? 'border-[#6D5BD0] bg-white shadow-sm'
                          : isLocked
                            ? 'border-[#2D2640]/15 bg-white/45 opacity-75 hover:border-[#6D5BD0]/30'
                            : 'border-[#6D5BD0]/15 bg-white/60 hover:border-[#6D5BD0]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="rounded-full bg-[#93B8E8]/35 px-2 py-0.5 text-[10px] font-bold text-[#4B3C9E]">
                          {c.levelRange}
                        </span>
                        {isLocked ? (
                          <span className="rounded-full bg-[#2D2640]/15 px-2 py-0.5 text-[10px] font-bold text-[#2D2640]/75">
                            🔒 Lv. {reqLvl}
                          </span>
                        ) : isSpecialDone ? (
                          <span className="rounded-full bg-[#6D5BD0] px-2 py-0.5 text-[10px] font-bold text-[#FAF3E7]">
                            Selesai ✓
                          </span>
                        ) : done ? (
                          <span className="rounded-full bg-[#6D5BD0] px-2 py-0.5 text-[10px] font-bold text-[#FAF3E7]">
                            Grade {done.grade} ({done.score})
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#E5A9B8]/40 px-2 py-0.5 text-[10px] font-bold text-[#2D2640]">
                            Tersedia
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-xs font-extrabold text-[#2D2640] sm:text-sm">
                        {c.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#2D2640]/70">
                        {c.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {isSelectedCaseLocked ? (
                <div className="rounded-2xl border-2 border-dashed border-[#7252A5]/45 bg-white/80 p-8 text-center">
                  <div className="text-2xl" aria-hidden="true">
                    🔒
                  </div>
                  <h4 className="mt-2 text-base font-extrabold text-[#55505D]">
                    Kasus Ini Terbuka di Level {selectedCaseRequiredLevel}
                  </h4>
                  <p className="mt-1 text-xs text-[#55505D]/75">
                    Level kamu saat ini masih <strong>Lv. {currentLevel}</strong>.
                    Ikuti alur objektif di HUD terlebih dahulu untuk membuka kasus ini.
                  </p>
                </div>
              ) : isCrisisSelected ? (
                <CrisisWarRoomPanel />
              ) : isPricingSelected ? (
                <PricingSimulatorPanel />
              ) : isAbTestSelected ? (
                <AbTestSimulatorPanel />
              ) : isGoNoGoSelected ? (
                <GoNoGoChecklistPanel />
              ) : isAffinitySelected ? (
                <div className="flex flex-col gap-4">
                  <div className="rounded-2xl border border-[#93B8E8]/60 bg-white/85 p-4">
                    <h4 className="text-xs font-bold tracking-wide text-[#4B3C9E] uppercase">
                      Brief Kasus — Affinity Grouping (Lv. 6)
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/85 sm:text-sm">
                      Kelompokkan 6 permintaan fitur dari Nina, Daniel, dan Maya ke
                      dalam 3 kategori: <strong>Bug / Usability</strong>,{' '}
                      <strong>Growth Experiment</strong>, dan{' '}
                      <strong>Core UMKM Need</strong>.
                    </p>
                  </div>

                  {affinityResultMsg && (
                    <div className="rounded-2xl border-2 border-[#7252A5] bg-[#E8DDF3] px-4 py-2.5 text-xs font-extrabold text-[#55505D]">
                      {affinityResultMsg}
                    </div>
                  )}

                  <div className="grid gap-3 lg:grid-cols-3">
                    {AFFINITY_CATEGORIES.map((cat) => {
                      const cards = AFFINITY_CARDS.filter(
                        (c) => affinityAssignments[c.id] === cat.id
                      );
                      return (
                        <div
                          key={cat.id}
                          className={`flex flex-col rounded-2xl border p-3 ${cat.color}`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-sm font-extrabold text-[#2D2640]">
                              {cat.label}
                            </h4>
                            <span className="rounded-full bg-white/90 px-2 py-0.5 font-mono text-xs font-bold text-[#4B3C9E]">
                              {cards.length}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2">
                            {cards.length === 0 ? (
                              <div className="rounded-xl border border-dashed border-[#2D2640]/15 bg-white/40 p-4 text-center text-xs text-[#2D2640]/50">
                                Kosong
                              </div>
                            ) : (
                              cards.map((card) => (
                                <div
                                  key={card.id}
                                  className="rounded-xl border border-[#6D5BD0]/15 bg-white p-3 shadow-xs"
                                >
                                  <span className="rounded-md bg-[#FAF3E7] px-2 py-0.5 text-[10px] font-bold text-[#4B3C9E]">
                                    {card.source}
                                  </span>
                                  <p className="mt-1.5 text-xs font-bold text-[#2D2640]">
                                    {card.title}
                                  </p>
                                  <div className="mt-2.5 grid grid-cols-3 gap-1 border-t border-[#6D5BD0]/10 pt-2">
                                    {AFFINITY_CATEGORIES.map((target) => (
                                      <button
                                        key={target.id}
                                        type="button"
                                        onClick={() => {
                                          soundManager.playSfx('click');
                                          setAffinityAssignments((prev) => ({
                                            ...prev,
                                            [card.id]: target.id,
                                          }));
                                        }}
                                        className={`cursor-pointer rounded-lg px-1.5 py-1 text-[10px] font-bold transition-colors ${
                                          affinityAssignments[card.id] ===
                                          target.id
                                            ? 'bg-[#6D5BD0] text-[#FAF3E7]'
                                            : 'bg-[#FAF3E7] text-[#2D2640]/75 hover:bg-[#93B8E8]/35'
                                        }`}
                                      >
                                        {target.id === 'bug_usability'
                                          ? 'Bug/UX'
                                          : target.id === 'growth_experiment'
                                            ? 'Growth'
                                            : 'UMKM'}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end rounded-2xl border border-[#6D5BD0]/20 bg-white/90 px-4 py-3">
                    <button
                      type="button"
                      onClick={handleSubmitAffinity}
                      className="cursor-pointer rounded-xl bg-[#6D5BD0] px-5 py-2.5 text-xs font-extrabold text-[#FAF3E7] shadow-md transition-colors hover:bg-[#4B3C9E] sm:text-sm"
                    >
                      Submit Affinity Grouping →
                    </button>
                  </div>
                </div>
              ) : (
                <>

              {/* Brief & Capacity Bar */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#93B8E8]/60 bg-white/85 p-4 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <h4 className="text-xs font-bold tracking-wide text-[#4B3C9E] uppercase">
                    Brief Kasus
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/85 sm:text-sm">
                    {selectedCase.brief}
                  </p>
                </div>

                <div className="min-w-[230px] rounded-xl border border-[#6D5BD0]/20 bg-[#FAF3E7] p-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#2D2640]">Kapasitas Sprint</span>
                    <span
                      className={`font-mono ${
                        isOverCapacity ? 'text-[#B42348]' : 'text-[#4B3C9E]'
                      }`}
                    >
                      {usedEffort} / {selectedCase.sprintCapacity} pts
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#2D2640]/10">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOverCapacity ? 'bg-[#D6456B]' : 'bg-[#6D5BD0]'
                      }`}
                      style={{ width: `${capacityPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#2D2640]/70">
                    {isOverCapacity
                      ? 'Melebihi kapasitas! Pindahkan sebagian item keluar dari Must Have.'
                      : 'Hanya item di kolom Must Have yang memakai kapasitas sprint.'}
                  </p>
                </div>
              </div>

              {/* Result Debrief Banner (if just submitted or previously completed) */}
              {latestResult && latestResult.caseId === selectedCase.id && (
                <div className="rounded-2xl border-2 border-[#6D5BD0]/40 bg-[#93B8E8]/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D5BD0] text-base font-extrabold text-[#FAF3E7]">
                        {latestResult.grade}
                      </span>
                      <div>
                        <h4 className="text-sm font-extrabold text-[#2D2640]">
                          Sprint Plan Dievaluasi — Skor {latestResult.score}/100
                        </h4>
                        <p className="text-xs text-[#2D2640]/75">
                          Reward: +{latestResult.rewards.xp} XP · +
                          {latestResult.rewards.coins} Coins · +
                          {latestResult.rewards.skillPoints} Skill Point · Waktu
                          +120 menit
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('academy')}
                      className="cursor-pointer rounded-xl bg-[#4B3C9E] px-3.5 py-2 text-xs font-bold text-[#FAF3E7] hover:bg-[#6D5BD0]"
                    >
                      Buka PM Academy →
                    </button>
                  </div>

                  {/* Metric Deltas */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {Object.entries(latestResult.metricDeltas).map(
                      ([key, delta]) => {
                        if (typeof delta !== 'number' || delta === 0) return null;
                        const positive = delta > 0;
                        return (
                          <span
                            key={key}
                            className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                              positive
                                ? 'bg-[#FAF3E7] text-[#4B3C9E]'
                                : 'bg-[#E5A9B8]/60 text-[#8F2845]'
                            }`}
                          >
                            {positive ? `+${delta}` : delta}{' '}
                            {PM_METRIC_LABELS[key as PMMetricKey]}
                          </span>
                        );
                      }
                    )}
                  </div>

                  {/* Trade-off Notes */}
                  <ul className="mt-2.5 space-y-1 text-xs text-[#2D2640]/85">
                    {latestResult.tradeOffNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="font-bold text-[#6D5BD0]">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 3-Column Backlog Board */}
              <div className="grid gap-3 lg:grid-cols-3">
                {PRIORITY_COLUMNS.map((col) => {
                  const colItems = selectedCase.items.filter(
                    (item) => currentAssignments[item.id] === col.id
                  );

                  return (
                    <div
                      key={col.id}
                      className={`flex flex-col rounded-2xl border p-3 ${col.accentClass}`}
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-extrabold text-[#2D2640]">
                            {col.label}
                          </h4>
                          <p className="text-[11px] text-[#2D2640]/65">
                            {col.subtitle}
                          </p>
                        </div>
                        <span className="rounded-full bg-white/90 px-2 py-0.5 font-mono text-xs font-bold text-[#4B3C9E]">
                          {colItems.length}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {colItems.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-[#2D2640]/15 bg-white/40 p-4 text-center text-xs text-[#2D2640]/50">
                            Belum ada item di kolom ini
                          </div>
                        ) : (
                          colItems.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-xl border border-[#6D5BD0]/15 bg-white p-3 shadow-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="rounded-md bg-[#FAF3E7] px-2 py-0.5 text-[10px] font-bold text-[#4B3C9E]">
                                  {item.source}
                                </span>
                                <div className="flex items-center gap-1">
                                  <span
                                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                      IMPACT_BADGE_CLASS[item.businessImpact]
                                    }`}
                                  >
                                    {item.businessImpact} Impact
                                  </span>
                                  <span className="rounded-md bg-[#2D2640]/8 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#2D2640]">
                                    {item.effort} pts
                                  </span>
                                </div>
                              </div>

                              <h5 className="mt-1.5 text-xs font-bold text-[#2D2640]">
                                {item.title}
                              </h5>
                              <p className="mt-1 text-[11px] leading-relaxed text-[#2D2640]/70">
                                {item.description}
                              </p>

                              {/* Quick Move Priority Buttons */}
                              <div className="mt-2.5 grid grid-cols-3 gap-1 border-t border-[#6D5BD0]/10 pt-2">
                                {PRIORITY_COLUMNS.map((targetCol) => {
                                  const active = col.id === targetCol.id;
                                  return (
                                    <button
                                      key={targetCol.id}
                                      type="button"
                                      onClick={() =>
                                        handleMovePriority(
                                          item.id,
                                          targetCol.id
                                        )
                                      }
                                      className={`cursor-pointer rounded-lg px-1.5 py-1 text-[10px] font-bold transition-colors ${
                                        active
                                          ? 'bg-[#6D5BD0] text-[#FAF3E7]'
                                          : 'bg-[#FAF3E7] text-[#2D2640]/75 hover:bg-[#93B8E8]/35'
                                      }`}
                                    >
                                      {targetCol.id === 'must_have'
                                        ? 'Must'
                                        : targetCol.id === 'should_have'
                                          ? 'Should'
                                          : 'Discovery'}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Submit Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6D5BD0]/20 bg-white/90 px-4 py-3">
                <p className="text-xs text-[#2D2640]/75">
                  Mengirim Sprint Plan akan memajukan waktu kerja{' '}
                  <span className="font-bold text-[#4B3C9E]">+120 menit</span>{' '}
                  dan membuka catatan pembelajaran di PM Academy.
                </p>
                <button
                  type="button"
                  onClick={handleSubmitSprintPlan}
                  className="cursor-pointer rounded-xl bg-[#6D5BD0] px-5 py-2.5 text-xs font-extrabold text-[#FAF3E7] shadow-md transition-colors hover:bg-[#4B3C9E] sm:text-sm"
                >
                  Submit Sprint Plan
                </button>
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: PM Academy */}
          {activeTab === 'academy' && (
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-base font-extrabold text-[#2D2640]">
                  PM Academy — Knowledge Cards
                </h3>
                <p className="text-xs text-[#2D2640]/70">
                  Selesaikan kasus di Product Backlog Board untuk membuka kartu
                  pembelajaran dan ringkasan trade-off keputusanmu.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {chapter1Tasks.academyCards.map((card) => {
                  const isUnlocked = card.unlockFlags.some((flag) =>
                    Boolean(storyFlags[flag])
                  );

                  if (!isUnlocked) {
                    return (
                      <div
                        key={card.id}
                        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#6D5BD0]/25 bg-white/50 p-5 text-center"
                      >
                        <span className="text-xl" aria-hidden="true">
                          🔒
                        </span>
                        <h4 className="mt-2 text-sm font-bold text-[#4B3C9E]/80">
                          {card.title}
                        </h4>
                        <p className="mt-1 text-xs text-[#2D2640]/60">
                          Selesaikan studi kasus terkait di Backlog Board untuk
                          membuka kartu ini.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={card.id}
                      className="flex flex-col rounded-2xl border border-[#6D5BD0]/25 bg-white p-4 shadow-xs"
                    >
                      <span className="w-fit rounded-full bg-[#93B8E8]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#4B3C9E]">
                        {card.category}
                      </span>
                      <h4 className="mt-2 text-sm font-extrabold text-[#2D2640]">
                        {card.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#2D2640]/80">
                        {card.summary}
                      </p>
                      <ul className="mt-3 space-y-1.5 border-t border-[#6D5BD0]/10 pt-2.5 text-[11px] text-[#2D2640]/75">
                        {card.keyPrinciples.map((principle, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="font-bold text-[#6D5BD0]">•</span>
                            <span>{principle}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Player Decision Trade-Off History */}
              <div className="rounded-2xl border border-[#93B8E8]/50 bg-white/85 p-4">
                <h4 className="text-xs font-bold tracking-wide text-[#4B3C9E] uppercase">
                  Refleksi Trade-Off Keputusanmu
                </h4>
                {Object.keys(completedTasks).length === 0 ? (
                  <p className="mt-2 text-xs text-[#2D2640]/65">
                    Belum ada kasus yang diselesaikan. Submit Sprint Plan di tab
                    Product Backlog Board untuk melihat analisis trade-off.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {Object.values(completedTasks).map((res) => (
                      <div
                        key={res.caseId}
                        className="rounded-xl border border-[#6D5BD0]/15 bg-[#FAF3E7]/80 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#2D2640]">
                            {res.caseTitle}
                          </span>
                          <span className="rounded-full bg-[#6D5BD0] px-2.5 py-0.5 text-[10px] font-bold text-[#FAF3E7]">
                            Grade {res.grade} · {res.score}/100
                          </span>
                        </div>
                        <ul className="mt-2 space-y-1 text-xs text-[#2D2640]/80">
                          {res.tradeOffNotes.map((note, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="font-bold text-[#6D5BD0]">•</span>
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
