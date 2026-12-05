import { useEffect, useState } from 'react';
import { getCharacterBustAsset } from '../data/assetManifest';
import { soundManager } from '../game/audio/soundManager';
import { useGameStore } from '../store/useGameStore';
import type { NpcId } from '../types/dialogue';
import { PixelImage } from './common/PixelImage';

interface CastSpotlight {
  id: NpcId;
  name: string;
  role: string;
  hook: string;
  bg: string;
}

const CAST_SPOTLIGHT: CastSpotlight[] = [
  {
    id: 'sarah_williams',
    name: 'Sarah Williams',
    role: 'CEO · Kataloka Digital',
    hook: '"Visi besar itu mudah. Bisakah kamu membuktikannya di depan investor?"',
    bg: '/assets/backgrounds/meeting-room/day.png',
  },
  {
    id: 'olivia_chen',
    name: 'Olivia Chen',
    role: 'Head of Product',
    hook: '"Mentor terbaikmu di kantor... tapi menyimpan rahasia soal masa depan tim."',
    bg: '/assets/backgrounds/restaurant/cafe-day.png',
  },
  {
    id: 'kevin_park',
    name: 'Kevin Park',
    role: 'Tech Lead',
    hook: '"Di balik headphone dan baris kode, ia cuma butuh PM yang mau mendengar."',
    bg: '/assets/backgrounds/office/main-evening.png',
  },
  {
    id: 'maya_putri',
    name: 'Maya Putri',
    role: 'Product Designer',
    hook: '"Setiap piksel punya rasa—dari tawa di galeri seni hingga kecewa saat fitur dihapus."',
    bg: '/assets/backgrounds/office/main-day.png',
  },
  {
    id: 'daniel_carter',
    name: 'Daniel Carter',
    role: 'Growth Lead',
    hook: '"Target kuartal atau obrolan malam di Arunika? Mana yang lebih cepat?"',
    bg: '/assets/backgrounds/city/street-night.png',
  },
  {
    id: 'nina',
    name: 'Nina',
    role: 'Customer Success Lead',
    hook: '"Suara pertama dari ribuan pemilik warung kecil yang menaruh harapannya padamu."',
    bg: '/assets/backgrounds/restaurant/warung-lunch.png',
  },
];

// Total 6 scenes:
// 0: Mystic Messenger incoming chat hook
// 1: What does a PM do? (3 pillars)
// 2: Cast spotlight part 1 (Sarah, Olivia, Kevin)
// 3: Cast spotlight part 2 (Maya, Daniel, Nina)
// 4: Synopsis & Ending Hook
const TOTAL_SLIDES = 5;

export function MysticIntroTrailer() {
  const introPhase = useGameStore((s) => s.introPhase);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const finishTeaserTrailer = useGameStore((s) => s.finishTeaserTrailer);

  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (introPhase !== 'teaser_trailer') {
      setSlide(0);
      setPaused(false);
      return;
    }
    soundManager.playBgm('morning_apartment');
    soundManager.playSfx('katachat_ping');
  }, [introPhase]);

  useEffect(() => {
    if (introPhase !== 'teaser_trailer' || paused || slide >= TOTAL_SLIDES - 1) {
      return;
    }
    const durationMs = slide === 0 ? 4500 : 6200;
    const timer = window.setTimeout(() => {
      soundManager.playSfx('click');
      setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [introPhase, slide, paused]);

  if (introPhase !== 'teaser_trailer') {
    return null;
  }

  const handleFinish = () => {
    soundManager.playSfx('level_up');
    finishTeaserTrailer();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#1A1526] text-[#FFF5E8]">
      {/* Animated Background Layer */}
      <div className="pointer-events-none absolute inset-0 opacity-30 transition-all duration-700">
        <img
          src={
            slide === 0
              ? '/assets/backgrounds/city/street-night.png'
              : slide === 1
                ? '/assets/backgrounds/office/main-day.png'
                : slide === 2
                  ? '/assets/backgrounds/meeting-room/day.png'
                  : slide === 3
                    ? '/assets/backgrounds/restaurant/cafe-night.png'
                    : '/assets/backgrounds/apartment/main-day.png'
          }
          alt=""
          className="h-full w-full scale-105 object-cover blur-[2px] transition-all duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A1526]/85 via-[#241E30]/75 to-[#1A1526]/95" />
      </div>

      {/* Top Bar: Progress Dots & Skip */}
      <div className="relative z-10 flex w-full max-w-5xl items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2">
          <span className="border border-[#E8B8C6]/60 bg-[#7252A5]/70 px-2.5 py-0.5 text-[10px] font-black tracking-widest uppercase">
            Product Days · Opening PV
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlide(idx)}
                className={`h-2 cursor-pointer transition-all ${
                  idx === slide
                    ? 'w-7 bg-[#E8B8C6]'
                    : idx < slide
                      ? 'w-3 bg-[#A88BCB]'
                      : 'w-3 bg-white/25'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="cursor-pointer border border-white/30 bg-white/10 px-3 py-1 text-[11px] font-bold hover:bg-white/20"
          >
            {paused ? '▶ Auto' : '⏸ Pause'}
          </button>
          <button
            type="button"
            onClick={handleFinish}
            className="cursor-pointer border border-[#E8B8C6] bg-[#7252A5] px-3.5 py-1 text-[11px] font-extrabold hover:bg-[#5D4189]"
          >
            Skip Intro »
          </button>
        </div>
      </div>

      {/* Main Kinetic Stage */}
      <div className="relative z-10 flex w-full max-w-4xl flex-1 items-center justify-center px-5 py-4">
        {/* SLIDE 0: Mystic Messenger Incoming Ping Hook */}
        {slide === 0 && (
          <div
            key="slide-0"
            className="animate-vn-bust flex max-w-xl flex-col items-center text-center"
          >
            <div className="mb-4 flex h-16 w-16 animate-pulse items-center justify-center border-2 border-[#E8B8C6] bg-[#7252A5] text-2xl shadow-[0_0_24px_rgba(232,184,198,0.45)]">
              💬
            </div>
            <span className="text-xs font-extrabold tracking-[0.25em] text-[#E8B8C6] uppercase">
              Incoming KataChat · Kota Arunika
            </span>
            <h1 className="mt-3 text-2xl font-black leading-tight sm:text-4xl">
              Halo, <span className="text-[#E8B8C6]">{playerProfile.name}</span>.
              <br />
              Satu pesan baru baru saja masuk ke ponselmu.
            </h1>
            <div className="mt-5 w-full border-2 border-[#A88BCB] bg-[#241E30]/90 p-4 text-left shadow-lg">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#E8B8C6]">
                <span>Kataloka Digital — People Ops</span>
                <span className="font-mono">BARU SAJA</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#FFF5E8]/90 sm:text-sm">
                &ldquo;Selamat bergabung sebagai Product Manager baru kami.
                Ribuan pemilik warung menanti keputusanmu. Besok pagi pukul
                09:00, seluruh tim menunggumu...&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* SLIDE 1: Apa itu Game-nya & PM Ngapain? */}
        {slide === 1 && (
          <div
            key="slide-1"
            className="animate-vn-bust flex w-full flex-col items-center text-center"
          >
            <span className="text-xs font-extrabold tracking-[0.25em] text-[#A8C5D5] uppercase">
              Apa yang Dilakukan Seorang Product Manager?
            </span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              Bukan Sekadar Rapat — Keputusanmu Menggerakkan Perusahaan
            </h2>
            <div className="mt-6 grid w-full gap-3.5 sm:grid-cols-3">
              <div className="border-2 border-[#A8C5D5]/60 bg-[#241E30]/90 p-4 text-left">
                <div className="text-2xl">🧭</div>
                <h3 className="mt-2 text-sm font-black text-[#A8C5D5]">
                  1. Gali Masalah Nyata
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FFF5E8]/85">
                  Turun langsung ke warung &amp; kafe UMKM. Bedakan permintaan
                  fitur mentah dari masalah pengguna yang sebenarnya.
                </p>
              </div>
              <div className="border-2 border-[#E8B8C6]/60 bg-[#241E30]/90 p-4 text-left">
                <div className="text-2xl">⚖️</div>
                <h3 className="mt-2 text-sm font-black text-[#E8B8C6]">
                  2. Hadapi Krisis &amp; Trade-off
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FFF5E8]/85">
                  Susun Sprint Backlog di Laptop, tolak fitur mendadak CEO, dan
                  pimpin War Room saat server tumbang di jam sibuk.
                </p>
              </div>
              <div className="border-2 border-[#A88BCB]/60 bg-[#241E30]/90 p-4 text-left">
                <div className="text-2xl">💜</div>
                <h3 className="mt-2 text-sm font-black text-[#E8DDF3]">
                  3. Bangun Relasi &amp; Takdir
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#FFF5E8]/85">
                  Ngobrol 1-on-1 &amp; hangout sepulang kerja. Setiap pilihan
                  membentuk karirmu—dan siapa yang tetap di sisimu.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2: Cast Spotlight 1 (Sarah, Olivia, Kevin) */}
        {slide === 2 && (
          <div
            key="slide-2"
            className="animate-vn-bust flex w-full flex-col items-center text-center"
          >
            <span className="text-xs font-extrabold tracking-[0.25em] text-[#E8B8C6] uppercase">
              Temui Rekan Kerjamu · Bagian 1
            </span>
            <h2 className="mt-1.5 text-xl font-black sm:text-3xl">
              Para Penggerak di Balik Kataloka Digital
            </h2>
            <div className="mt-5 grid w-full gap-3.5 sm:grid-cols-3">
              {CAST_SPOTLIGHT.slice(0, 3).map((c) => {
                const bust = getCharacterBustAsset(c.id, 'smile');
                return (
                  <div
                    key={c.id}
                    className="flex flex-col items-center border-2 border-[#A88BCB] bg-[#241E30]/90 p-3.5 text-center"
                  >
                    <PixelImage
                      src={bust.src}
                      alt={c.name}
                      fallbackLabel={c.name}
                      variant="bust"
                      className="h-36 w-auto object-contain sm:h-40"
                    />
                    <div className="mt-2 text-sm font-black text-[#FFF5E8]">
                      {c.name}
                    </div>
                    <div className="text-[10px] font-extrabold text-[#E8B8C6] uppercase">
                      {c.role}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[#FFF5E8]/80 italic">
                      {c.hook}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SLIDE 3: Cast Spotlight 2 (Maya, Daniel, Nina) */}
        {slide === 3 && (
          <div
            key="slide-3"
            className="animate-vn-bust flex w-full flex-col items-center text-center"
          >
            <span className="text-xs font-extrabold tracking-[0.25em] text-[#E8B8C6] uppercase">
              Temui Rekan Kerjamu · Bagian 2
            </span>
            <h2 className="mt-1.5 text-xl font-black sm:text-3xl">
              Setiap Orang Punya Visi — dan Ceritanya Sendiri
            </h2>
            <div className="mt-5 grid w-full gap-3.5 sm:grid-cols-3">
              {CAST_SPOTLIGHT.slice(3, 6).map((c) => {
                const bust = getCharacterBustAsset(c.id, 'smile');
                return (
                  <div
                    key={c.id}
                    className="flex flex-col items-center border-2 border-[#A88BCB] bg-[#241E30]/90 p-3.5 text-center"
                  >
                    <PixelImage
                      src={bust.src}
                      alt={c.name}
                      fallbackLabel={c.name}
                      variant="bust"
                      className="h-36 w-auto object-contain sm:h-40"
                    />
                    <div className="mt-2 text-sm font-black text-[#FFF5E8]">
                      {c.name}
                    </div>
                    <div className="text-[10px] font-extrabold text-[#E8B8C6] uppercase">
                      {c.role}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[#FFF5E8]/80 italic">
                      {c.hook}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SLIDE 4: Synopsis & CTA */}
        {slide === 4 && (
          <div
            key="slide-4"
            className="animate-vn-bust flex max-w-2xl flex-col items-center text-center"
          >
            <span className="border border-[#E8B8C6] bg-[#E8B8C6]/20 px-3 py-0.5 text-[11px] font-black tracking-widest text-[#E8B8C6] uppercase">
              Sinopsis Perjalananmu
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Product Days
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#FFF5E8]/90 sm:text-sm">
              Dari kamar studio kecil di Harmoni Residence hingga panggung
              peluncuran nasional. Mampukah kamu menyeimbangkan{' '}
              <strong className="text-[#E8B8C6]">kualitas produk</strong>,{' '}
              <strong className="text-[#A8C5D5]">kepercayaan tim</strong>, dan{' '}
              <strong className="text-[#E8DDF3]">
                kisah hatimu di Kota Arunika
              </strong>
              ?
            </p>
            <div className="mt-5 grid w-full grid-cols-3 gap-2.5 text-center">
              <div className="border border-white/20 bg-white/10 p-2.5">
                <div className="font-mono text-base font-black text-[#E8B8C6]">
                  50 Levels
                </div>
                <div className="text-[10px] text-[#FFF5E8]/75">
                  5 Chapter Lengkap
                </div>
              </div>
              <div className="border border-white/20 bg-white/10 p-2.5">
                <div className="font-mono text-base font-black text-[#A8C5D5]">
                  4 Endings
                </div>
                <div className="text-[10px] text-[#FFF5E8]/75">
                  Karir &amp; Epilog Unik
                </div>
              </div>
              <div className="border border-white/20 bg-white/10 p-2.5">
                <div className="font-mono text-base font-black text-[#E8DDF3]">
                  6 Karakter
                </div>
                <div className="text-[10px] text-[#FFF5E8]/75">
                  Partner &amp; Close Ally
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFinish}
              className="pixel-btn mt-6 cursor-pointer bg-[#7252A5] px-7 py-3 text-sm font-black text-[#FFF5E8] ring-2 ring-[#E8B8C6] hover:bg-[#5D4189]"
            >
              ▶ Mulai Hari Pertama di Harmoni Residence
            </button>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 flex w-full max-w-4xl items-center justify-between px-5 pb-5">
        <button
          type="button"
          disabled={slide === 0}
          onClick={() => {
            soundManager.playSfx('click');
            setSlide((s) => Math.max(0, s - 1));
          }}
          className={`border border-white/30 px-4 py-1.5 text-xs font-bold ${
            slide === 0
              ? 'cursor-not-allowed opacity-30'
              : 'cursor-pointer bg-white/10 hover:bg-white/20'
          }`}
        >
          ← Sebelumnya
        </button>

        <span className="font-mono text-[11px] text-white/60">
          {slide + 1} / {TOTAL_SLIDES}
        </span>

        {slide < TOTAL_SLIDES - 1 ? (
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
            }}
            className="cursor-pointer border border-[#E8B8C6] bg-[#7252A5] px-4 py-1.5 text-xs font-extrabold hover:bg-[#5D4189]"
          >
            Lanjut →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="cursor-pointer border border-[#E8B8C6] bg-[#E8B8C6] px-4 py-1.5 text-xs font-black text-[#241E30] hover:bg-white"
          >
            Masuk Game →
          </button>
        )}
      </div>
    </div>
  );
}
