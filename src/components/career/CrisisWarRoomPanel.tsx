import { useEffect, useState } from 'react';
import { soundManager } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';

type CrisisActionId = 'isolate_db' | 'rollback_deploy' | 'broadcast_status';

interface CrisisAction {
  id: CrisisActionId;
  title: string;
  owner: string;
  desc: string;
}

const CRISIS_ACTIONS: CrisisAction[] = [
  {
    id: 'isolate_db',
    title: 'Isolate Database & Hentikan Skrip Migrasi',
    owner: 'Kevin Park (Tech Lead)',
    desc: 'Menghentikan kebocoran koneksi database seketika agar data transaksi warung tidak korup.',
  },
  {
    id: 'rollback_deploy',
    title: 'Rollback Deploy ke Versi Stabil Sebelumnya',
    owner: 'Kevin Park (Tech Lead)',
    desc: 'Mengembalikan layanan sinkronisasi ke build aman sehingga kasir bisa kembali normal dalam 5 menit.',
  },
  {
    id: 'broadcast_status',
    title: 'Broadcast Status Transparan ke UMKM',
    owner: 'Nina (Customer Success Lead)',
    desc: 'Mengabari pemilik warung bahwa data offline mereka aman dan pemulihan sedang berlangsung.',
  },
];

export function CrisisWarRoomPanel() {
  const storyFlags = useGameStore((s) => s.storyFlags);
  const applyDialogueEffects = useGameStore((s) => s.applyDialogueEffects);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );

  const alreadyDone = Boolean(storyFlags.l34_completed);
  const [selectedOrder, setSelectedOrder] = useState<CrisisActionId[]>(
    alreadyDone ? ['isolate_db', 'rollback_deploy', 'broadcast_status'] : []
  );
  const [secondsLeft, setSecondsLeft] = useState(90);

  useEffect(() => {
    if (alreadyDone) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [alreadyDone]);

  const handleToggleAction = (id: CrisisActionId) => {
    if (alreadyDone) return;
    soundManager.playSfx('click');
    setSelectedOrder((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExecuteTriage = () => {
    if (alreadyDone || selectedOrder.length < 3) return;
    soundManager.playSfx('level_up');

    const isOptimal =
      (selectedOrder[0] === 'isolate_db' &&
        selectedOrder[1] === 'rollback_deploy') ||
      (selectedOrder[0] === 'rollback_deploy' &&
        selectedOrder[1] === 'isolate_db');

    applyDialogueEffects({
      metrics: isOptimal
        ? {
            productQuality: 4,
            teamTrust: 10,
            stakeholderTrust: 6,
            playerReputation: 10,
          }
        : {
            productQuality: -4,
            teamTrust: 4,
            stakeholderTrust: -2,
            playerReputation: 4,
          },
      storyFlags: {
        l34_triage_optimal: isOptimal,
        l34_completed: true,
      },
      advanceTime: 60,
    });

    completeLevelWithSummary(
      {
        levelCompleted: 34,
        title: 'Level 34 Complete — Outage Teratasi!',
        subtitle: isOptimal
          ? 'Eksekusi War Room sempurna! Kamu mengamankan database & melakukan rollback lebih dulu sebelum menyiarkan pembaruan status ke ribuan UMKM.'
          : 'Layanan berhasil pulih! Catatan: pada insiden kritis, hentikan kerusakan sistem (Isolate/Rollback) sebelum broadcast agar estimasi pemulihan lebih akurat.',
        xpReward: 300,
        coinsReward: 350,
        unlockedLevel: 35,
      },
      'l34_completed'
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D96B8A] bg-[#E5A9B8]/25 p-4">
        <div>
          <h4 className="text-xs font-extrabold tracking-wide text-[#7A203E] uppercase">
            🚨 Crisis War Room — Incident Triage (Lv. 34)
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#2D2640]/90 sm:text-sm">
            Server sinkronisasi tumbang di jam sibuk! Klik{' '}
            <strong>3 tindakan darurat</strong> sesuai urutan prioritas terbaik
            (1 → 2 → 3) untuk menekan kerugian produk &amp; kepercayaan UMKM.
          </p>
        </div>
        <div className="rounded-xl border-2 border-[#7A203E] bg-white px-3.5 py-2 text-center">
          <div className="text-[10px] font-bold text-[#7A203E] uppercase">
            SLA Window
          </div>
          <div className="font-mono text-lg font-black text-[#7A203E]">
            {alreadyDone
              ? 'RESOLVED'
              : `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`}
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {CRISIS_ACTIONS.map((act) => {
          const orderIdx = selectedOrder.indexOf(act.id);
          const isPicked = orderIdx !== -1;
          return (
            <button
              key={act.id}
              type="button"
              disabled={alreadyDone}
              onClick={() => handleToggleAction(act.id)}
              className={`flex items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-all ${
                isPicked
                  ? 'border-[#4B3C9E] bg-white shadow-xs'
                  : alreadyDone
                    ? 'cursor-not-allowed border-[#2D2640]/10 bg-white/50 opacity-65'
                    : 'cursor-pointer border-[#2D2640]/15 bg-white/80 hover:border-[#6D5BD0]/50'
              }`}
            >
              <div>
                <h5 className="text-sm font-extrabold text-[#2D2640]">
                  {act.title}
                </h5>
                <p className="text-[11px] font-bold text-[#4B3C9E]">
                  PIC: {act.owner}
                </p>
                <p className="mt-1 text-xs text-[#2D2640]/80">{act.desc}</p>
              </div>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-sm font-black ${
                  isPicked
                    ? 'border-[#4B3C9E] bg-[#4B3C9E] text-white'
                    : 'border-[#2D2640]/25 bg-[#FAF3E7] text-[#2D2640]/40'
                }`}
              >
                {isPicked ? orderIdx + 1 : '—'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6D5BD0]/25 bg-white p-4">
        <p className="text-xs text-[#2D2640]/80">
          {alreadyDone
            ? 'Insiden sudah teratasi dan dicatat untuk sesi Blameless Post-Mortem di Level 35.'
            : `Urutan dipilih: ${selectedOrder.length}/3 tindakan.`}
        </p>
        <div className="flex items-center gap-2">
          {!alreadyDone && selectedOrder.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedOrder([])}
              className="cursor-pointer rounded-xl border border-[#2D2640]/25 px-3 py-2 text-xs font-bold text-[#2D2640]/75 hover:bg-[#FAF3E7]"
            >
              Reset Urutan
            </button>
          )}
          <button
            type="button"
            disabled={alreadyDone || selectedOrder.length < 3}
            onClick={handleExecuteTriage}
            className={`rounded-xl px-5 py-2.5 text-xs font-extrabold ${
              alreadyDone || selectedOrder.length < 3
                ? 'cursor-not-allowed bg-[#2D2640]/15 text-[#2D2640]/45'
                : 'cursor-pointer bg-[#7A203E] text-white hover:bg-[#5E172E]'
            }`}
          >
            {alreadyDone
              ? '✓ Insiden Teratasi'
              : '⚡ Eksekusi Urutan Triage'}
          </button>
        </div>
      </div>
    </div>
  );
}
