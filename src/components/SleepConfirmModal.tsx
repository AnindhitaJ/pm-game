import { useGameStore } from '../store/useGameStore';

export function SleepConfirmModal() {
  const isOpen = useGameStore((s) => s.isSleepModalOpen);
  const setSleepModalOpen = useGameStore((s) => s.setSleepModalOpen);
  const sleepAndStartNewDay = useGameStore((s) => s.sleepAndStartNewDay);
  const day = useGameStore((s) => s.day);
  const time = useGameStore((s) => s.time);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#241E30]/65 p-4 backdrop-blur-xs"
      onClick={() => setSleepModalOpen(false)}
    >
      <div
        className="pixel-panel w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inline-flex items-center gap-2 border-2 border-[#7252A5]/40 bg-[#E8B8C6]/45 px-3 py-1 text-xs font-extrabold text-[#55505D]">
          <span>Harmoni Residence</span>
          <span>•</span>
          <span className="font-mono">{time}</span>
        </div>

        <h2 className="mt-3 text-lg font-black text-[#55505D]">
          Istirahat & Akhiri Day {day}?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#55505D]/80">
          Kamu akan tidur dan memulai{' '}
          <span className="font-extrabold text-[#7252A5]">Day {day + 1}</span>{' '}
          pada pukul{' '}
          <span className="font-mono font-extrabold text-[#7252A5]">07:00</span>.
          Progres percakapan dan metrik PM akan tersimpan otomatis.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setSleepModalOpen(false)}
            className="pixel-btn cursor-pointer bg-white px-4 py-2 text-xs font-bold text-[#55505D] hover:bg-[#E8DDF3] sm:text-sm"
          >
            Belum Dulu
          </button>
          <button
            type="button"
            onClick={sleepAndStartNewDay}
            className="pixel-btn cursor-pointer bg-[#7252A5] px-4 py-2 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189] sm:text-sm"
          >
            Tidur & Mulai Day {day + 1}
          </button>
        </div>
      </div>
    </div>
  );
}
