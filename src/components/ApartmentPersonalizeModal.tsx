import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import type { PlayerGender } from '../types/player';
import { PlayerAvatarPreview } from './PlayerAvatarPreview';

export function ApartmentPersonalizeModal() {
  const isOpen = useGameStore((s) => s.isWardrobeOpen);
  const setWardrobeOpen = useGameStore((s) => s.setWardrobeOpen);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const updatePlayerProfile = useGameStore((s) => s.updatePlayerProfile);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setWardrobeOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setWardrobeOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#241E30]/65 p-4 backdrop-blur-xs"
      onClick={() => setWardrobeOpen(false)}
    >
      <div
        className="pixel-panel w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#E8DDF3] pb-3">
          <div>
            <h2 className="text-lg font-black text-[#55505D]">
              Cermin & Profil — Harmoni Residence
            </h2>
            <p className="text-xs text-[#55505D]/70">
              Ubah nama atau ganti protagonis kapan saja.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWardrobeOpen(false)}
            className="cursor-pointer border-2 border-[#55505D] bg-[#E8DDF3] px-2.5 py-0.5 text-sm font-black text-[#7252A5] hover:bg-[#E8B8C6]"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="pixel-card flex flex-col items-center p-3.5">
            <PlayerAvatarPreview
              profile={playerProfile}
              expression="smile"
              size="lg"
            />
            <span className="mt-2 text-xs font-extrabold text-[#55505D]">
              {playerProfile.name}
            </span>
          </div>

          <div className="flex w-full flex-1 flex-col gap-3.5">
            <div>
              <label className="text-xs font-extrabold text-[#7252A5]">
                Nama Karakter
              </label>
              <input
                type="text"
                maxLength={20}
                value={playerProfile.name}
                onChange={(e) => updatePlayerProfile({ name: e.target.value })}
                className="mt-1 w-full border-2 border-[#7252A5]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#55505D] focus:border-[#7252A5] focus:outline-none"
              />
            </div>

            <div>
              <h3 className="text-xs font-extrabold text-[#7252A5]">
                Protagonis
              </h3>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(['Female', 'Male'] as PlayerGender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updatePlayerProfile({ gender: g })}
                    className={`pixel-btn cursor-pointer py-2 text-xs font-extrabold ${
                      playerProfile.gender === g
                        ? 'bg-[#7252A5] text-[#FFF5E8]'
                        : 'bg-white text-[#55505D] hover:bg-[#E8DDF3]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setWardrobeOpen(false)}
            className="pixel-btn cursor-pointer bg-[#7252A5] px-5 py-2 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
