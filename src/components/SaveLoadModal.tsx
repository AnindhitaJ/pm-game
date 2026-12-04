import { useEffect, useState } from 'react';
import { LOCATION_LABELS } from '../data/constants';
import { readSavedSnapshot, useGameStore } from '../store/useGameStore';

export function SaveLoadModal() {
  const isOpen = useGameStore((s) => s.isSaveModalOpen);
  const setSaveModalOpen = useGameStore((s) => s.setSaveModalOpen);
  const saveToStorage = useGameStore((s) => s.saveToStorage);
  const loadFromStorage = useGameStore((s) => s.loadFromStorage);
  const resetGame = useGameStore((s) => s.resetGame);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStatusMessage(null);
      setConfirmReset(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSaveModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setSaveModalOpen]);

  if (!isOpen) {
    return null;
  }

  const savedSnapshot = readSavedSnapshot();

  const handleManualSave = () => {
    const ok = saveToStorage();
    setStatusMessage(
      ok
        ? 'Progres berhasil disimpan ke browser (localStorage).'
        : 'Gagal menyimpan progres.'
    );
  };

  const handleLoad = () => {
    const ok = loadFromStorage();
    if (!ok) {
      setStatusMessage('Belum ada data save yang tersimpan.');
    }
  };

  const formattedSavedAt = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#241E30]/65 p-4 backdrop-blur-xs"
      onClick={() => setSaveModalOpen(false)}
    >
      <div
        className="pixel-panel w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#E8DDF3] pb-3">
          <div>
            <h2 className="text-lg font-black text-[#55505D]">
              Save & Load Progres
            </h2>
            <p className="text-xs text-[#55505D]/70">
              Autosave aktif saat tidur, selesai kasus, & selesai dialog penting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSaveModalOpen(false)}
            className="cursor-pointer border-2 border-[#55505D] bg-[#E8DDF3] px-2.5 py-0.5 text-sm font-black text-[#7252A5] hover:bg-[#E8B8C6]"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        <div className="mt-4 border-2 border-[#A8C5D5] bg-white/90 p-3.5 text-xs">
          <div className="font-extrabold text-[#7252A5]">Slot LocalStorage</div>
          {savedSnapshot ? (
            <div className="mt-1.5 space-y-1 text-[#55505D]">
              <p>
                <span className="font-extrabold">Day {savedSnapshot.day}</span>{' '}
                ·{' '}
                <span className="font-mono font-extrabold">
                  {savedSnapshot.time}
                </span>{' '}
                · Lv. {savedSnapshot.currentLevel}
              </p>
              <p>{LOCATION_LABELS[savedSnapshot.location]}</p>
              <p className="text-[11px] text-[#55505D]/65">
                {savedSnapshot.xp} XP · {savedSnapshot.coins} Coins
                {formattedSavedAt ? ` · Disimpan ${formattedSavedAt}` : ''}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-[#55505D]/65">
              Belum ada data save tersimpan di browser ini.
            </p>
          )}
        </div>

        {statusMessage && (
          <div className="mt-3 border-2 border-[#7252A5]/40 bg-[#A8C5D5]/30 px-3 py-2 text-xs font-bold text-[#55505D]">
            {statusMessage}
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleManualSave}
            className="pixel-btn w-full cursor-pointer bg-[#7252A5] px-4 py-2.5 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189] sm:text-sm"
          >
            Simpan Progres Sekarang
          </button>

          <button
            type="button"
            disabled={!savedSnapshot}
            onClick={handleLoad}
            className={`pixel-btn w-full px-4 py-2.5 text-xs font-extrabold sm:text-sm ${
              savedSnapshot
                ? 'cursor-pointer bg-white text-[#7252A5] hover:bg-[#E8DDF3]'
                : 'cursor-not-allowed bg-white/50 text-[#55505D]/40'
            }`}
          >
            Muat Save Terakhir
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="pixel-btn mt-1 w-full cursor-pointer bg-[#E8B8C6]/50 px-4 py-2 text-xs font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
            >
              Reset Game ke Awal (Day 1)
            </button>
          ) : (
            <div className="mt-1 border-2 border-[#A77E62] bg-[#E8B8C6]/45 p-3">
              <p className="text-xs font-extrabold text-[#55505D]">
                Yakin ingin menghapus save dan mulai ulang dari awal?
              </p>
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer border border-[#55505D] bg-white px-3 py-1 text-xs font-bold text-[#55505D]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={resetGame}
                  className="cursor-pointer border border-[#55505D] bg-[#7252A5] px-3 py-1 text-xs font-extrabold text-[#FFF5E8]"
                >
                  Ya, Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
