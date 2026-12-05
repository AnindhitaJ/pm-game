import { useEffect, useState } from 'react';
import {
  getRandomCharacterName,
  isPresetCharacterName,
} from '../data/characterNames';
import { LOCATION_LABELS } from '../data/constants';
import { readSavedSnapshot, useGameStore } from '../store/useGameStore';
import {
  DEFAULT_PLAYER_PROFILE,
  type PlayerGender,
  type PlayerProfile,
} from '../types/player';
import { PlayerAvatarPreview } from './PlayerAvatarPreview';

export function CharacterCreationModal() {
  const introPhase = useGameStore((s) => s.introPhase);
  const startOpeningCinematic = useGameStore((s) => s.startOpeningCinematic);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);

  const [draft, setDraft] = useState<PlayerProfile>(() => ({
    ...DEFAULT_PLAYER_PROFILE,
    name: getRandomCharacterName(DEFAULT_PLAYER_PROFILE.gender),
  }));

  useEffect(() => {
    if (introPhase === 'character_creation') {
      setDraft((prev) => ({
        ...prev,
        name: getRandomCharacterName(prev.gender),
      }));
    }
  }, [introPhase]);

  if (
    introPhase === 'playing' ||
    introPhase === 'opening_cinematic' ||
    introPhase === 'teaser_trailer'
  ) {
    return null;
  }

  const savedSnapshot = readSavedSnapshot();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#241E30]/80 p-4 backdrop-blur-xs">
      {introPhase === 'title' ? (
        <div className="pixel-panel animate-vn-bust w-full max-w-lg p-7 text-center sm:p-9">
          <span className="inline-block border-2 border-[#55505D] bg-[#E8DDF3] px-3 py-1 text-[11px] font-extrabold tracking-widest text-[#7252A5] uppercase">
            Chapter 1 · First Day, New Life
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-[#55505D] sm:text-3xl">
            Product Days
          </h1>
          <p className="mt-1.5 text-sm font-extrabold text-[#7252A5]">
            Build Your Career. Find Your Story.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#55505D]/80 sm:text-sm">
            Mulai perjalananmu di kota <strong>Arunika</strong> sebagai Product
            Manager baru di <strong>Kataloka Digital</strong>. Kembangkan
            aplikasi <strong>Kataloka Bisnis</strong> untuk UMKM, bangun relasi
            tim, dan personalisasi ruang tinggalmu.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            {savedSnapshot && (
              <button
                type="button"
                onClick={continueSavedGame}
                className="pixel-btn w-full cursor-pointer bg-[#7252A5] px-5 py-3 text-sm font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
              >
                <div>Continue Game — {savedSnapshot.playerProfile.name}</div>
                <div className="mt-0.5 text-[11px] font-medium text-[#FFF5E8]/85">
                  Day {savedSnapshot.day} · {savedSnapshot.time} · Lv.{' '}
                  {savedSnapshot.currentLevel} ·{' '}
                  {LOCATION_LABELS[savedSnapshot.location]}
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={startOpeningCinematic}
              className={`pixel-btn w-full cursor-pointer px-5 py-3 text-sm font-extrabold ${
                savedSnapshot
                  ? 'bg-[#FFF5E8] text-[#7252A5] hover:bg-[#E8DDF3]'
                  : 'bg-[#7252A5] text-[#FFF5E8] hover:bg-[#5D4189]'
              }`}
            >
              New Game — Mulai Cerita di Arunika
            </button>
          </div>
        </div>
      ) : (
        <div className="pixel-panel animate-vn-bust flex w-full max-w-lg flex-col overflow-hidden">
          <div className="bg-[#7252A5] px-5 py-3.5 text-[#FFF5E8]">
            <h2 className="text-base font-extrabold sm:text-lg">
              Pilih Karakter — Kataloka Digital
            </h2>
            <p className="text-xs text-[#FFF5E8]/80">
              Pilih protagonis dan masukkan namamu untuk mulai di Kota Arunika
            </p>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:p-6">
            {/* Pilihan Protagonis: Kiri Cewek, Kanan Cowok */}
            <div className="grid grid-cols-2 gap-3.5">
              {(['Female', 'Male'] as PlayerGender[]).map((g) => {
                const isSelected = draft.gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        gender: g,
                        name:
                          prev.gender !== g &&
                          (!prev.name.trim() ||
                            isPresetCharacterName(prev.name))
                            ? getRandomCharacterName(g, prev.name)
                            : prev.name,
                      }))
                    }
                    className={`flex cursor-pointer flex-col items-center border-2 p-4 transition-all ${
                      isSelected
                        ? 'border-[#7252A5] bg-[#E8DDF3]/55 shadow-[3px_3px_0_#7252A5]'
                        : 'border-[#55505D]/25 bg-white/80 opacity-80 hover:border-[#7252A5]/60 hover:opacity-100'
                    }`}
                  >
                    <PlayerAvatarPreview
                      profile={{ ...draft, gender: g }}
                      expression="smile"
                      size="lg"
                    />
                    <span className="mt-2.5 text-sm font-black text-[#55505D]">
                      {g === 'Female' ? 'Female PM' : 'Male PM'}
                    </span>
                    <span
                      className={`mt-1 px-2 py-0.5 text-[10px] font-extrabold ${
                        isSelected
                          ? 'bg-[#7252A5] text-[#FFF5E8]'
                          : 'bg-[#E8DDF3]/70 text-[#7252A5]'
                      }`}
                    >
                      {isSelected ? '✓ Terpilih' : 'Pilih'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Input Nama Karakter + Tombol Acak */}
            <div>
              <label className="text-xs font-extrabold text-[#7252A5]">
                Nama Karakter
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Masukkan namamu..."
                  className="w-full border-2 border-[#7252A5]/45 bg-white px-3 py-2.5 text-sm font-bold text-[#55505D] focus:border-[#7252A5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      name: getRandomCharacterName(prev.gender, prev.name),
                    }))
                  }
                  className="pixel-btn shrink-0 cursor-pointer bg-[#E8DDF3] px-3.5 py-2 text-xs font-extrabold text-[#7252A5] hover:bg-[#7252A5] hover:text-[#FFF5E8]"
                  title="Acak nama dari 100 pilihan"
                >
                  🎲 Acak
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end border-t-2 border-[#E8DDF3] bg-white/90 px-5 py-3">
            <button
              type="button"
              onClick={() => startNewGame(draft)}
              className="pixel-btn cursor-pointer bg-[#7252A5] px-6 py-2.5 text-sm font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
            >
              Masuk ke Harmoni Residence →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
