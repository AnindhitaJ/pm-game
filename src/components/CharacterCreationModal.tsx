import { useState } from 'react';
import { LOCATION_LABELS } from '../data/constants';
import { readSavedSnapshot, useGameStore } from '../store/useGameStore';
import {
  DEFAULT_PLAYER_PROFILE,
  type PlayerGender,
  type PlayerProfile,
} from '../types/player';
import type { CharacterExpression } from '../types/vn';
import { PlayerAvatarPreview } from './PlayerAvatarPreview';

const PREVIEW_EXPRESSIONS: { id: CharacterExpression; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'smile', label: 'Smile' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'surprised', label: 'Surprised' },
];

export function CharacterCreationModal() {
  const introPhase = useGameStore((s) => s.introPhase);
  const startOpeningCinematic = useGameStore((s) => s.startOpeningCinematic);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);

  const [draft, setDraft] = useState<PlayerProfile>({
    ...DEFAULT_PLAYER_PROFILE,
  });
  const [previewExp, setPreviewExp] = useState<CharacterExpression>('smile');

  if (introPhase === 'playing' || introPhase === 'opening_cinematic') {
    return null;
  }

  const savedSnapshot = readSavedSnapshot();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#241E30]/80 p-4 backdrop-blur-xs">
      {introPhase === 'title' ? (
        <div className="pixel-panel animate-vn-bust w-full max-w-lg p-7 text-center sm:p-9">
          <span className="inline-block border-2 border-[#55505D] bg-[#E8DDF3] px-3 py-1 text-[11px] font-extrabold tracking-widest text-[#7252A5] uppercase">
            Cozy Modern Pixel Art VN · Chapter 1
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
        <div className="pixel-panel animate-vn-bust flex w-full max-w-xl flex-col overflow-hidden">
          <div className="bg-[#7252A5] px-5 py-3.5 text-[#FFF5E8]">
            <h2 className="text-base font-extrabold sm:text-lg">
              Pilih Karakter — Kataloka Digital
            </h2>
            <p className="text-xs text-[#FFF5E8]/80">
              Tentukan nama dan protagonis untuk perjalananmu di Kota Arunika
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              {/* Preview Portrait Statis Asli */}
              <div className="pixel-card flex flex-col items-center p-4 sm:w-52 sm:shrink-0">
                <PlayerAvatarPreview
                  profile={draft}
                  expression={previewExp}
                  size="lg"
                />
                <p className="mt-3 text-base font-black text-[#55505D]">
                  {draft.name.trim() || 'Alex'}
                </p>
                <p className="text-xs font-bold text-[#7252A5]">
                  Product Manager · {draft.gender}
                </p>

                {/* Preview 4 Ekspresi */}
                <div className="mt-3 grid w-full grid-cols-2 gap-1">
                  {PREVIEW_EXPRESSIONS.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => setPreviewExp(exp.id)}
                      className={`cursor-pointer border px-1.5 py-0.5 text-[10px] font-bold ${
                        previewExp === exp.id
                          ? 'border-[#55505D] bg-[#7252A5] text-[#FFF5E8]'
                          : 'border-[#7252A5]/30 bg-white text-[#55505D] hover:bg-[#E8DDF3]'
                      }`}
                    >
                      {exp.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Nama & Gender */}
              <div className="flex w-full flex-1 flex-col gap-4">
                <div>
                  <label className="text-xs font-extrabold text-[#7252A5]">
                    Nama Karakter
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Masukkan namamu..."
                    className="mt-1.5 w-full border-2 border-[#7252A5]/45 bg-white px-3 py-2.5 text-sm font-bold text-[#55505D] focus:border-[#7252A5] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#7252A5]">
                    Pilih Protagonis
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                    {(['Female', 'Male'] as PlayerGender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, gender: g }))
                        }
                        className={`pixel-btn cursor-pointer py-2.5 text-xs font-extrabold ${
                          draft.gender === g
                            ? 'bg-[#7252A5] text-[#FFF5E8]'
                            : 'bg-white text-[#55505D] hover:bg-[#E8DDF3]'
                        }`}
                      >
                        {g === 'Female' ? 'Female PM' : 'Male PM'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-2 border-[#E8DDF3] bg-white/75 p-3 text-xs leading-relaxed text-[#55505D]/80">
                  Kamu akan memulai karir sebagai{' '}
                  <strong className="text-[#7252A5]">Product Manager</strong> di{' '}
                  <strong>Kataloka Digital</strong> dan tinggal di{' '}
                  <strong>Harmoni Residence</strong>.
                </div>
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
