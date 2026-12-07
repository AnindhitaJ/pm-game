import { useState } from 'react';
import { soundManager } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';

type VariantId = 'guided_checklist' | 'sample_warung' | 'instant_promo';
type SplitMode = 'ab_50_50' | 'full_rollout';

const VARIANTS: {
  id: VariantId;
  title: string;
  desc: string;
  retention: number;
  conversion: number;
  satisfaction: number;
}[] = [
  {
    id: 'guided_checklist',
    title: 'Varian A: Guided 3-Step Checklist',
    desc: 'Panduan 3 langkah singkat: tambah 1 barang, coba 1 transaksi, aktifkan sinkronisasi offline.',
    retention: 82,
    conversion: 76,
    satisfaction: 88,
  },
  {
    id: 'sample_warung',
    title: 'Varian B: Interactive Sample Warung',
    desc: 'Pengguna baru langsung masuk mode latihan berisi 5 contoh barang sembako siap klik.',
    retention: 88,
    conversion: 81,
    satisfaction: 91,
  },
  {
    id: 'instant_promo',
    title: 'Varian C: Pop-up Diskon Langsung',
    desc: 'Menawarkan kupon langganan Pro 50% tepat setelah login pertama sebelum mencoba kasir.',
    retention: 58,
    conversion: 68,
    satisfaction: 54,
  },
];

export function AbTestSimulatorPanel() {
  const storyFlags = useGameStore((s) => s.storyFlags);
  const applyDialogueEffects = useGameStore((s) => s.applyDialogueEffects);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );

  const alreadyDone = Boolean(storyFlags.l23_completed);
  const [variant, setVariant] = useState<VariantId>(
    (storyFlags.l23_ab_variant as VariantId) ?? 'sample_warung'
  );
  const [splitMode, setSplitMode] = useState<SplitMode>(
    (storyFlags.l23_ab_split as SplitMode) ?? 'ab_50_50'
  );

  const selected = VARIANTS.find((v) => v.id === variant) ?? VARIANTS[0];
  const retentionScore = Math.min(
    99,
    selected.retention + (splitMode === 'ab_50_50' ? 4 : -6)
  );
  const conversionScore = Math.min(
    99,
    selected.conversion + (splitMode === 'ab_50_50' ? 3 : -4)
  );
  const satisfactionScore = Math.min(
    99,
    selected.satisfaction + (splitMode === 'ab_50_50' ? 4 : -8)
  );

  const handleSubmit = () => {
    if (alreadyDone) return;
    soundManager.playSfx('level_up');
    const isStrong =
      splitMode === 'ab_50_50' && variant !== 'instant_promo';

    applyDialogueEffects({
      metrics: {
        productQuality: isStrong ? 4 : 1,
        teamTrust: isStrong ? 4 : 1,
        companyPerformance: isStrong ? 4 : 2,
        playerReputation: isStrong ? 4 : 2,
      },
      storyFlags: {
        l23_ab_variant: variant,
        l23_ab_split: splitMode,
        l23_completed: true,
      },
      advanceTime: 60,
    });

    completeLevelWithSummary(
      {
        levelCompleted: 23,
        title: 'Level 23 Complete — A/B Experiment',
        subtitle: isStrong
          ? `Eksperimen ${selected.title} (50/50 Split) berhasil menaikkan proyeksi Day-7 Retention ke ${retentionScore}% dengan risiko terkendali!`
          : `Eksperimen selesai dijalankan. Catatan: pengujian 50/50 split dan onboarding bernilai guna memberi sinyal retensi paling akurat.`,
        xpReward: 250,
        coinsReward: 250,
        unlockedLevel: 24,
      },
      'l23_completed'
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-[#93B8E8]/60 bg-white/90 p-4">
        <h4 className="text-xs font-extrabold tracking-wide text-[#4B3C9E] uppercase">
          A/B Test Simulator — Eksperimen Onboarding UMKM (Lv. 23)
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/85 sm:text-sm">
          Pilih varian eksperimen onboarding dan metode distribusi pengguna,
          lalu amati proyeksi dampaknya terhadap <strong>Retention</strong>,{' '}
          <strong>Conversion</strong>, dan{' '}
          <strong>Customer Satisfaction</strong>.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {VARIANTS.map((v) => {
          const active = variant === v.id;
          return (
            <button
              key={v.id}
              type="button"
              disabled={alreadyDone}
              onClick={() => {
                soundManager.playSfx('click');
                setVariant(v.id);
              }}
              className={`flex flex-col rounded-2xl border-2 p-3.5 text-left transition-all ${
                active
                  ? 'border-[#6D5BD0] bg-white shadow-xs'
                  : alreadyDone
                    ? 'cursor-not-allowed border-[#2D2640]/10 bg-white/50 opacity-60'
                    : 'cursor-pointer border-[#2D2640]/15 bg-white/75 hover:border-[#6D5BD0]/45'
              }`}
            >
              <span className="text-xs font-extrabold text-[#4B3C9E]">
                {v.title}
              </span>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#2D2640]/80">
                {v.desc}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
          <h5 className="text-xs font-extrabold text-[#4B3C9E] uppercase">
            Metode Pengujian
          </h5>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'ab_50_50', label: '50/50 Control Split (Terkontrol)' },
                { id: 'full_rollout', label: '100% Rollout Tanpa Kontrol' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={alreadyDone}
                onClick={() => {
                  soundManager.playSfx('click');
                  setSplitMode(m.id);
                }}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors ${
                  splitMode === m.id
                    ? 'border-[#4B3C9E] bg-[#4B3C9E] text-[#FAF3E7]'
                    : alreadyDone
                      ? 'cursor-not-allowed border-[#2D2640]/10 bg-[#FAF3E7]/50 text-[#2D2640]/45'
                      : 'cursor-pointer border-[#6D5BD0]/25 bg-[#FAF3E7] text-[#2D2640] hover:bg-[#E8DDF3]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
          <h5 className="text-xs font-extrabold text-[#4B3C9E] uppercase">
            Proyeksi Dampak Eksperimen
          </h5>
          <div className="mt-2.5 space-y-2 text-xs">
            {[
              { label: 'Day-7 Retention', val: retentionScore },
              { label: 'Activation Conversion', val: conversionScore },
              { label: 'Customer Satisfaction', val: satisfactionScore },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between font-bold text-[#2D2640]">
                  <span>{row.label}</span>
                  <span className="font-mono text-[#4B3C9E]">{row.val}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E8DDF3]">
                  <div
                    className="h-full rounded-full bg-[#6D5BD0] transition-all"
                    style={{ width: `${row.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
        <p className="text-xs text-[#2D2640]/80">
          {alreadyDone
            ? 'Hasil eksperimen A/B sudah terkunci dan disinkronkan dengan tim Growth.'
            : 'Jalankan eksperimen untuk mengunci konfigurasi dan menyelesaikan Level 23 (+60 menit).'}
        </p>
        <button
          type="button"
          disabled={alreadyDone}
          onClick={handleSubmit}
          className={`rounded-xl px-5 py-2.5 text-xs font-extrabold ${
            alreadyDone
              ? 'cursor-not-allowed bg-[#6D5BD0]/20 text-[#4B3C9E]'
              : 'cursor-pointer bg-[#4B3C9E] text-[#FAF3E7] hover:bg-[#6D5BD0]'
          }`}
        >
          {alreadyDone
            ? '✓ Eksperimen Sudah Dijalankan'
            : '🧪 Jalankan A/B Experiment'}
        </button>
      </div>
    </div>
  );
}
