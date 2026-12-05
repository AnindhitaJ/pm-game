import { useState } from 'react';
import { soundManager } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';

interface ReleaseCheckItem {
  id: string;
  area: string;
  owner: string;
  status: 'PASS' | 'WARNING' | 'READY';
  summary: string;
  detail: string;
}

const RELEASE_CHECKS: ReleaseCheckItem[] = [
  {
    id: 'qa_regression',
    area: 'QA Regression & Offline Sync',
    owner: 'Kevin Park (Tech Lead)',
    status: 'PASS',
    summary: '98% automated test pass · Teruji di 12 model HP RAM 2 GB',
    detail:
      'Penyimpanan lokal transaksi offline, pemulihan antrean saat sinyal kembali, dan micro-feedback kasir sudah lolos uji regresi penuh.',
  },
  {
    id: 'api_security',
    area: 'Keamanan & Stabilitas API',
    owner: 'Kevin Park (Tech Lead)',
    status: 'WARNING',
    summary: '1 celah latensi ringan pada rate-limiter sinkronisasi massal',
    detail:
      'Jika lebih dari 500 warung melakukan sinkronisasi serentak di menit yang sama, antrean API bisa melambat 4–6 detik. Patch membutuhkan waktu 12–18 jam.',
  },
  {
    id: 'cs_readiness',
    area: 'Kesiapan Tim Customer Success',
    owner: 'Nina (CS Lead)',
    status: 'READY',
    summary: 'Panduan migrasi & FAQ v1.1 siap · Tim siaga pukul 08:00',
    detail:
      'Seluruh agen support sudah dibekali skrip bantuan cepat untuk pemilik warung dan daftar 6 user beta prioritas.',
  },
  {
    id: 'rollback_plan',
    area: 'Rollback Plan & Monitoring',
    owner: 'Olivia Chen & Kevin Park',
    status: 'READY',
    summary: 'Auto-alert error rate aktif · Rollback ke v1.0 dalam 5 menit',
    detail:
      'Dashboard pemantauan crash rate dan metrik retensi harian siap dipantau live selama 24 jam pertama setelah deploy.',
  },
];

const STATUS_BADGE_CLASS: Record<ReleaseCheckItem['status'], string> = {
  PASS: 'bg-[#4CAF7D]/20 text-[#226B46] border-[#4CAF7D]/50',
  WARNING: 'bg-[#E5A9B8]/45 text-[#7A203E] border-[#D96B8A]',
  READY: 'bg-[#93B8E8]/35 text-[#2C4B78] border-[#93B8E8]',
};

export function GoNoGoChecklistPanel() {
  const storyFlags = useGameStore((s) => s.storyFlags);
  const applyDialogueEffects = useGameStore((s) => s.applyDialogueEffects);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );

  const [reviewedIds, setReviewedIds] = useState<Record<string, boolean>>({});
  const alreadyDecided = Boolean(storyFlags.l18_completed);
  const savedDecision = storyFlags.l18_release_decision as
    | 'ship_now'
    | 'delay_24h'
    | undefined;

  const reviewedCount = RELEASE_CHECKS.filter((c) => reviewedIds[c.id]).length;
  const allReviewed = alreadyDecided || reviewedCount === RELEASE_CHECKS.length;

  const toggleReview = (id: string) => {
    if (alreadyDecided) return;
    soundManager.playSfx('click');
    setReviewedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDecision = (decision: 'ship_now' | 'delay_24h') => {
    if (alreadyDecided || !allReviewed) return;
    soundManager.playSfx('level_up');

    if (decision === 'delay_24h') {
      applyDialogueEffects({
        metrics: {
          productQuality: 10,
          teamTrust: 8,
          stakeholderTrust: 2,
          companyPerformance: 6,
          playerReputation: 8,
        },
        storyFlags: {
          l18_release_decision: 'delay_24h',
          l18_completed: true,
        },
        advanceTime: 60,
      });

      completeLevelWithSummary(
        {
          levelCompleted: 18,
          title: 'Level 18 Complete — Delay 24 Hours (Patch API)',
          subtitle:
            'Keputusan matang! Menunda rilis 24 jam untuk menambal celah rate-limiter API melindungi stabilitas ribuan warung dan meningkatkan kepercayaan tim engineering.',
          xpReward: 220,
          coinsReward: 220,
          unlockedLevel: 19,
        },
        'l18_completed'
      );
    } else {
      applyDialogueEffects({
        metrics: {
          productQuality: -2,
          teamTrust: 2,
          stakeholderTrust: 7,
          deliveryProgress: 10,
          companyPerformance: 5,
          playerReputation: 5,
        },
        storyFlags: {
          l18_release_decision: 'ship_now',
          l18_completed: true,
        },
        advanceTime: 60,
      });

      completeLevelWithSummary(
        {
          levelCompleted: 18,
          title: 'Level 18 Complete — Ship to Production!',
          subtitle:
            'Keputusan berani! Kamu memilih meluncurkan v1.1 tepat jadwal dengan pengawalan rollback plan 5 menit dan monitoring intensif bersama Kevin.',
          xpReward: 220,
          coinsReward: 220,
          unlockedLevel: 19,
        },
        'l18_completed'
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-[#93B8E8]/60 bg-white/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-extrabold tracking-wide text-[#4B3C9E] uppercase">
              Go / No-Go Release Checklist — Kataloka Bisnis v1.1 (Lv. 18)
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/85 sm:text-sm">
              Tinjau seluruh 4 indikator kesiapan rilis di bawah ini. Setelah
              semua ditinjau, tentukan keputusan final:{' '}
              <strong>Ship to Production</strong> sekarang atau{' '}
              <strong>Delay 24 Hours</strong> untuk menambal celah API terlebih
              dahulu.
            </p>
          </div>
          <span className="rounded-full bg-[#E8DDF3] px-3 py-1 font-mono text-xs font-extrabold text-[#4B3C9E]">
            {alreadyDecided
              ? '✓ Keputusan Terkunci'
              : `Ditinjau: ${reviewedCount}/${RELEASE_CHECKS.length}`}
          </span>
        </div>
      </div>

      {alreadyDecided && (
        <div className="rounded-2xl border-2 border-[#7252A5] bg-[#E8DDF3]/75 px-4 py-3 text-xs font-bold text-[#2D2640]">
          Keputusan final kamu:{' '}
          <strong className="text-[#4B3C9E]">
            {savedDecision === 'delay_24h'
              ? '🛡️ Delay 24 Hours (Patch API Dulu)'
              : '🚀 Ship to Production'}
          </strong>
          . Kamu sudah siap melanjutkan ke <strong>Level 19: Release Day</strong>
          !
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {RELEASE_CHECKS.map((item) => {
          const isChecked = alreadyDecided || Boolean(reviewedIds[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              disabled={alreadyDecided}
              onClick={() => toggleReview(item.id)}
              className={`flex flex-col rounded-2xl border-2 p-4 text-left transition-all ${
                isChecked
                  ? 'border-[#6D5BD0] bg-white shadow-xs'
                  : 'cursor-pointer border-[#2D2640]/15 bg-white/75 hover:border-[#6D5BD0]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${STATUS_BADGE_CLASS[item.status]}`}
                  >
                    {item.status}
                  </span>
                  <h5 className="mt-1.5 text-sm font-extrabold text-[#2D2640]">
                    {item.area}
                  </h5>
                  <p className="text-[11px] font-semibold text-[#4B3C9E]">
                    PIC: {item.owner}
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-black ${
                    isChecked
                      ? 'border-[#6D5BD0] bg-[#6D5BD0] text-white'
                      : 'border-[#2D2640]/30 bg-[#FAF3E7] text-transparent'
                  }`}
                >
                  ✓
                </span>
              </div>
              <p className="mt-2 text-xs font-bold text-[#2D2640]/90">
                {item.summary}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#2D2640]/70">
                {item.detail}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
        <p className="text-xs text-[#2D2640]/80">
          {alreadyDecided
            ? 'Keputusan rilis v1.1 sudah tercatat dan terkunci.'
            : allReviewed
              ? 'Semua item sudah ditinjau. Pilih keputusan rilis finalmu sekarang!'
              : 'Klik semua 4 kartu kesiapan rilis di atas untuk meninjau sebelum memutuskan.'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!allReviewed || alreadyDecided}
            onClick={() => handleDecision('delay_24h')}
            className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
              !allReviewed || alreadyDecided
                ? 'cursor-not-allowed bg-[#2D2640]/15 text-[#2D2640]/45'
                : 'cursor-pointer border-2 border-[#4B3C9E] bg-[#FAF3E7] text-[#4B3C9E] hover:bg-[#E8DDF3]'
            }`}
          >
            🛡️ Delay 24 Hours (Patch API)
          </button>
          <button
            type="button"
            disabled={!allReviewed || alreadyDecided}
            onClick={() => handleDecision('ship_now')}
            className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
              !allReviewed || alreadyDecided
                ? 'cursor-not-allowed bg-[#2D2640]/15 text-[#2D2640]/45'
                : 'cursor-pointer bg-[#4B3C9E] text-[#FAF3E7] shadow-sm hover:bg-[#6D5BD0]'
            }`}
          >
            🚀 Ship to Production
          </button>
        </div>
      </div>
    </div>
  );
}
