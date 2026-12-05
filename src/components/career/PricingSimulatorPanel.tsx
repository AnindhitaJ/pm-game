import { useState } from 'react';
import { soundManager } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';

type FreeTierMode = 'generous_core' | 'strict_paywall';
type ProPriceId = '49k' | '99k' | '199k';

const PRICE_OPTIONS: {
  id: ProPriceId;
  label: string;
  desc: string;
  retention: number;
  conversion: number;
  satisfaction: number;
}[] = [
  {
    id: '49k',
    label: 'Rp 49.000 / bulan',
    desc: 'Sangat terjangkau untuk warung kecil, margin tipis tapi adopsi Pro cepat.',
    retention: 86,
    conversion: 84,
    satisfaction: 90,
  },
  {
    id: '99k',
    label: 'Rp 99.000 / bulan (Sweet Spot)',
    desc: 'Seimbang untuk toko sembako & kafe F&B dengan laporan laba-rugi & multi-kasir.',
    retention: 84,
    conversion: 78,
    satisfaction: 85,
  },
  {
    id: '199k',
    label: 'Rp 199.000 / bulan',
    desc: 'Pendapatan per akun tinggi, namun terlalu mahal bagi mayoritas warung kecil.',
    retention: 62,
    conversion: 48,
    satisfaction: 58,
  },
];

export function PricingSimulatorPanel() {
  const storyFlags = useGameStore((s) => s.storyFlags);
  const applyDialogueEffects = useGameStore((s) => s.applyDialogueEffects);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );

  const alreadyDone = Boolean(storyFlags.l27_completed);
  const [freeTier, setFreeTier] = useState<FreeTierMode>(
    (storyFlags.l27_free_tier as FreeTierMode) ?? 'generous_core'
  );
  const [proPrice, setProPrice] = useState<ProPriceId>(
    (storyFlags.l27_pro_price as ProPriceId) ?? '99k'
  );

  const chosenPrice =
    PRICE_OPTIONS.find((p) => p.id === proPrice) ?? PRICE_OPTIONS[1];
  const retention = Math.min(
    99,
    Math.max(30, chosenPrice.retention + (freeTier === 'generous_core' ? 6 : -18))
  );
  const conversion = Math.min(
    99,
    Math.max(30, chosenPrice.conversion + (freeTier === 'generous_core' ? 4 : -6))
  );
  const satisfaction = Math.min(
    99,
    Math.max(
      30,
      chosenPrice.satisfaction + (freeTier === 'generous_core' ? 6 : -22)
    )
  );

  const handleSubmit = () => {
    if (alreadyDone) return;
    soundManager.playSfx('level_up');
    const isBalanced =
      freeTier === 'generous_core' && (proPrice === '49k' || proPrice === '99k');

    applyDialogueEffects({
      metrics: {
        productQuality: isBalanced ? 7 : 2,
        stakeholderTrust: isBalanced ? 10 : 4,
        companyPerformance: isBalanced ? 10 : 4,
        playerReputation: isBalanced ? 9 : 4,
      },
      storyFlags: {
        l27_free_tier: freeTier,
        l27_pro_price: proPrice,
        kc_freemium_pricing: true,
        l27_completed: true,
      },
      advanceTime: 60,
    });

    completeLevelWithSummary(
      {
        levelCompleted: 27,
        title: 'Level 27 Complete — Pricing Dilemma',
        subtitle: isBalanced
          ? `Struktur Freemium + Kataloka Pro (${chosenPrice.label}) disetujui Sarah! Kartu Freemium Monetization Strategy kini terbuka di PM Academy.`
          : `Struktur harga terkunci. Catatan: paywall terlalu ketat atau harga terlalu tinggi dapat menurunkan kepuasan UMKM secara drastis.`,
        xpReward: 270,
        coinsReward: 270,
        unlockedLevel: 28,
      },
      'l27_completed'
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-[#93B8E8]/60 bg-white/90 p-4">
        <h4 className="text-xs font-extrabold tracking-wide text-[#4B3C9E] uppercase">
          Pricing Simulator — Freemium vs Kataloka Pro (Lv. 27)
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/85 sm:text-sm">
          Tentukan batas fitur gratis dan harga paket <strong>Kataloka Pro</strong>{' '}
          agar bisnis tetap sehat tanpa mengusir pemilik warung kecil.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
          <h5 className="text-xs font-extrabold text-[#4B3C9E] uppercase">
            1. Batas Paket Gratis (Freemium)
          </h5>
          <div className="mt-2.5 flex flex-col gap-2">
            {(
              [
                {
                  id: 'generous_core',
                  title: 'Kasir & Stok Offline Gratis Selamanya',
                  desc: 'Fitur analitik laba-rugi, multi-cabang & ekspor pajak masuk Kataloka Pro.',
                },
                {
                  id: 'strict_paywall',
                  title: 'Batasi 30 Transaksi/Hari untuk Gratis',
                  desc: 'Memaksa warung ramai cepat upgrade ke Pro agar bisa lanjut berjualan.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={alreadyDone}
                onClick={() => {
                  soundManager.playSfx('click');
                  setFreeTier(opt.id);
                }}
                className={`rounded-xl border-2 p-3 text-left transition-all ${
                  freeTier === opt.id
                    ? 'border-[#4B3C9E] bg-[#E8DDF3]/55'
                    : alreadyDone
                      ? 'cursor-not-allowed border-[#2D2640]/10 bg-white/50 opacity-60'
                      : 'cursor-pointer border-[#2D2640]/15 bg-[#FAF3E7]/50 hover:border-[#6D5BD0]/50'
                }`}
              >
                <div className="text-xs font-extrabold text-[#2D2640]">
                  {opt.title}
                </div>
                <p className="mt-0.5 text-[11px] text-[#2D2640]/75">
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
          <h5 className="text-xs font-extrabold text-[#4B3C9E] uppercase">
            2. Harga Paket Kataloka Pro
          </h5>
          <div className="mt-2.5 flex flex-col gap-2">
            {PRICE_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={alreadyDone}
                onClick={() => {
                  soundManager.playSfx('click');
                  setProPrice(p.id);
                }}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  proPrice === p.id
                    ? 'border-[#4B3C9E] bg-[#E8DDF3]/55'
                    : alreadyDone
                      ? 'cursor-not-allowed border-[#2D2640]/10 bg-white/50 opacity-60'
                      : 'cursor-pointer border-[#2D2640]/15 bg-[#FAF3E7]/50 hover:border-[#6D5BD0]/50'
                }`}
              >
                <div className="text-xs font-extrabold text-[#4B3C9E]">
                  {p.label}
                </div>
                <p className="mt-0.5 text-[11px] text-[#2D2640]/75">{p.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
        <h5 className="text-xs font-extrabold text-[#4B3C9E] uppercase">
          Proyeksi Dampak Bisnis & Pengguna
        </h5>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Retention', val: retention },
            { label: 'Pro Conversion', val: conversion },
            { label: 'Customer Satisfaction', val: satisfaction },
          ].map((m) => (
            <div key={m.label} className="rounded-xl bg-[#FAF3E7] p-3">
              <div className="flex justify-between text-xs font-bold text-[#2D2640]">
                <span>{m.label}</span>
                <span className="font-mono text-[#4B3C9E]">{m.val}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E8DDF3]">
                <div
                  className="h-full rounded-full bg-[#6D5BD0] transition-all"
                  style={{ width: `${m.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
        <p className="text-xs text-[#2D2640]/80">
          {alreadyDone
            ? 'Struktur harga Kataloka Pro sudah terkunci dan disetujui CEO.'
            : 'Kunci strategi harga untuk menyelesaikan Level 27 (+60 menit).'}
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
            ? '✓ Strategi Harga Terkunci'
            : '💎 Kunci Struktur Harga Pro'}
        </button>
      </div>
    </div>
  );
}
