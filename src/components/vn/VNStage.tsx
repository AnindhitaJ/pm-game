import { useEffect, useState } from 'react';
import rawCharactersData from '../../data/characters.json';
import {
  BACKGROUND_MANIFEST,
  getCharacterBustAsset,
  getProtagonistBustAsset,
  resolveBackgroundForState,
  SHOP_DECOR_MANIFEST,
  STARTER_DECOR_MANIFEST,
} from '../../data/assetManifest';
import { soundManager, type BgmMood } from '../../game/audio/soundManager';
import { useGameStore } from '../../store/useGameStore';
import { needsSleepForLevel } from '../../data/storySchedule';
import { useVNStageStore } from '../../store/useVNStageStore';
import type { CharactersData } from '../../types/relationship';
import { PixelImage } from '../common/PixelImage';

const charactersData = rawCharactersData as CharactersData;

export function VNStage() {
  const hasStartedGame = useGameStore((s) => s.hasStartedGame);
  const introPhase = useGameStore((s) => s.introPhase);
  const location = useGameStore((s) => s.location);
  const day = useGameStore((s) => s.day);
  const time = useGameStore((s) => s.time);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const relationships = useGameStore((s) => s.relationships);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const starterDecor = useGameStore((s) => s.starterDecor);
  const ownedDecor = useGameStore((s) => s.ownedDecor);
  const unreadCount = useGameStore((s) => s.unreadCount);
  const activeScriptId = useGameStore((s) => s.activeScriptId);
  const activeDialogueNpcId = useGameStore((s) => s.activeDialogueNpcId);

  const playVNScript = useGameStore((s) => s.playVNScript);
  const openDialogue = useGameStore((s) => s.openDialogue);
  const setLocation = useGameStore((s) => s.setLocation);
  const travelToOffice = useGameStore((s) => s.travelToOffice);
  const travelToApartment = useGameStore((s) => s.travelToApartment);
  const setSmartphoneOpen = useGameStore((s) => s.setSmartphoneOpen);
  const setWardrobeOpen = useGameStore((s) => s.setWardrobeOpen);
  const setCareerDashboardOpen = useGameStore((s) => s.setCareerDashboardOpen);
  const setSleepModalOpen = useGameStore((s) => s.setSleepModalOpen);
  const setEndingModalOpen = useGameStore((s) => s.setEndingModalOpen);

  const backgroundOverride = useVNStageStore((s) => s.backgroundOverride);
  const actors = useVNStageStore((s) => s.actors);
  const activeSpeakerId = useVNStageStore((s) => s.activeSpeakerId);
  const requestSmartphoneTab = useVNStageStore((s) => s.requestSmartphoneTab);

  const openHangoutMenu = () => {
    soundManager.playSfx('click');
    setShowTalkMenu(false);
    setShowTravelMenu(false);
    setGateNotice(null);
    requestSmartphoneTab('contacts');
    setSmartphoneOpen(true);
  };
  const [showTalkMenu, setShowTalkMenu] = useState(false);
  const [showTravelMenu, setShowTravelMenu] = useState(false);
  const [gateNotice, setGateNotice] = useState<{
    message: string;
    actionType: 'smartphone' | 'laptop' | 'apartment';
  } | null>(null);

  const isConversationActive = Boolean(activeScriptId || activeDialogueNpcId);

  useEffect(() => {
    if (isConversationActive || location !== 'business_district') {
      setShowTalkMenu(false);
      setShowTravelMenu(false);
    }
  }, [isConversationActive, location]);

  useEffect(() => {
    if (unreadCount === 0 && gateNotice?.actionType === 'smartphone') {
      setGateNotice(null);
    }
  }, [unreadCount, gateNotice]);

  useEffect(() => {
    setGateNotice(null);
  }, [location, day]);

  const guardUnreadChat = (
    action: () => void,
    requireHrReply = false
  ): void => {
    if (requireHrReply && !storyFlags.hr_onboarding_replied) {
      soundManager.playSfx('katachat_ping');
      setGateNotice({
        message:
          'Balas pesan onboarding HR Kataloka Digital di Smartphone (KataChat) dulu sebelum lanjut!',
        actionType: 'smartphone',
      });
      return;
    }

    if (unreadCount > 0) {
      soundManager.playSfx('katachat_ping');
      setGateNotice({
        message: `Masih ada ${unreadCount} pesan belum dibaca di KataChat! Cek Smartphone (Tab / M) dulu sebelum lanjut.`,
        actionType: 'smartphone',
      });
      return;
    }

    soundManager.playSfx('click');
    setGateNotice(null);
    action();
  };

  const guardWorkspaceTask = (
    requiredFlag: string,
    taskLabel: string,
    action: () => void
  ): void => {
    if (!storyFlags[requiredFlag]) {
      soundManager.playSfx('katachat_ping');
      setGateNotice({
        message: `Selesaikan tugas ${taskLabel} di Kataloka Workspace (Laptop) terlebih dahulu sebelum lanjut!`,
        actionType: 'laptop',
      });
      return;
    }
    guardUnreadChat(action);
  };

  const guardDaytimeScene = (
    _cutoffHour: number,
    _activityLabel: string,
    action: () => void
  ): void => {
    action();
  };
  const activeBackgroundId =
    backgroundOverride ?? resolveBackgroundForState(location, time);
  const bgDescriptor = BACKGROUND_MANIFEST[activeBackgroundId];
  const [renderedBgSrc, setRenderedBgSrc] = useState<string>(bgDescriptor.src);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setRenderedBgSrc(bgDescriptor.src);
    img.src = bgDescriptor.src;
  }, [bgDescriptor.src]);

  const showApartmentDecor =
    hasStartedGame &&
    location === 'harmoni_residence' &&
    !backgroundOverride;

  const isFirstDemoReady =
    currentLevel >= 10 && !storyFlags.chapter1_demo_done;
  const currentHour = Number(time.split(':')[0] ?? '9');
  const isLateNight = currentHour >= 21;
  const isChapter1Complete = Boolean(storyFlags.chapter5_finale_done);
  const mustSleepNow =
    !isChapter1Complete && needsSleepForLevel(currentLevel, storyFlags);
  const canHangoutNow = Boolean(storyFlags.l2_completed);
  const isLunchHangout = currentHour >= 12 && currentHour < 14;

  // Sinkronisasi BGM suasana otomatis
  useEffect(() => {
    if (!hasStartedGame) return;
    const hour = Number(time.split(':')[0] ?? '9');
    let mood: BgmMood = 'startup_office';
    if (location === 'city_street' || hour >= 18) {
      mood = 'evening_city';
    } else if (location === 'harmoni_residence') {
      mood = 'morning_apartment';
    }
    soundManager.playBgm(mood);
  }, [hasStartedGame, location, time]);

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#241E30]">
      {/* 16:9 Visual Novel Stage Container */}
      <div className="relative h-full w-full overflow-hidden">
        {/* LAYER 1: Background dengan fallback layer sebelumnya agar bebas kedip saat loading */}
        <img
          src={renderedBgSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ imageRendering: 'pixelated' }}
        />
        <div
          key={activeBackgroundId}
          className="animate-vn-fade absolute inset-0 h-full w-full"
        >
          <PixelImage
            src={bgDescriptor.src}
            alt={bgDescriptor.label}
            fallbackLabel={bgDescriptor.label}
            fallbackSublabel={bgDescriptor.sublabel}
            fallbackAccent={bgDescriptor.accentColor}
            variant="background"
            className="h-full w-full object-cover"
          />
          {/* Vignette halus untuk keterbacaan UI */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241E30]/60 via-transparent to-[#241E30]/25" />
        </div>

        {/* LAYER 1.5: Dekorasi Apartment PNG Transparan (menyatu natural tanpa kotak/stiker) */}
        {showApartmentDecor && (
          <div className="pointer-events-none absolute inset-0 z-10">
            {starterDecor && (() => {
              const item = STARTER_DECOR_MANIFEST[starterDecor];
              const isNightBg = activeBackgroundId === 'apartment/main-night.png';
              return (
                <div
                  className={`animate-vn-bust absolute ${item.positionClass}`}
                >
                  <PixelImage
                    src={item.src}
                    alt={item.label}
                    fallbackLabel={item.label}
                    fallbackAccent={item.accentColor}
                    variant="item"
                    className={`${item.sizeClass} h-auto object-contain drop-shadow-[0_4px_4px_rgba(36,30,48,0.35)] ${isNightBg ? 'brightness-85 saturate-90' : ''
                      }`}
                  />
                </div>
              );
            })()}

            {ownedDecor.map((decorId) => {
              const item = SHOP_DECOR_MANIFEST[decorId];
              if (!item) return null;
              const isNightBg = activeBackgroundId === 'apartment/main-night.png';
              return (
                <div
                  key={decorId}
                  className={`animate-vn-bust absolute ${item.positionClass}`}
                >
                  <PixelImage
                    src={item.src}
                    alt={item.label}
                    fallbackLabel={item.label}
                    fallbackAccent={item.accentColor}
                    variant="item"
                    className={`${item.sizeClass} h-auto object-contain drop-shadow-[0_5px_5px_rgba(36,30,48,0.38)] ${isNightBg ? 'brightness-85 saturate-90' : ''
                      }`}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* LAYER 2: Character Busts (768x1024) dengan Dimming Karakter Diam */}
        {actors.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[180px] z-10 flex items-end justify-center px-4 sm:bottom-[195px]">
            <div className="relative flex w-full max-w-5xl items-end justify-center gap-6 sm:gap-16">
              {actors.map((actor) => {
                const isSpeaking =
                  !activeSpeakerId ||
                  activeSpeakerId === 'narrator' ||
                  activeSpeakerId === actor.characterId;

                const asset =
                  actor.characterId === 'protagonist'
                    ? getProtagonistBustAsset(
                      playerProfile.gender,
                      actor.expression,
                      playerProfile.name
                    )
                    : getCharacterBustAsset(actor.characterId, actor.expression);

                const slotOrder =
                  actor.slot === 'left'
                    ? 'order-1'
                    : actor.slot === 'right'
                      ? 'order-3'
                      : 'order-2';

                return (
                  <div
                    key={`${actor.characterId}-${actor.slot}`}
                    className={`${slotOrder} animate-vn-bust flex flex-col items-center transition-all duration-300 ${isSpeaking
                      ? 'z-20 scale-100 opacity-100 brightness-100'
                      : 'z-10 scale-95 opacity-60 brightness-75'
                      }`}
                  >
                    <PixelImage
                      src={asset.src}
                      alt={asset.label}
                      fallbackLabel={asset.label}
                      fallbackSublabel={asset.sublabel}
                      fallbackAccent={asset.accentColor}
                      variant="bust"
                      className="h-[260px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(36,30,48,0.45)] sm:h-[340px]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LAYER 3: Navigation & Scene Actions (bersih, tidak menutupi latar ruangan) */}
        {hasStartedGame &&
          introPhase === 'playing' &&
          !isConversationActive && (
            <div className="pointer-events-none fixed inset-x-0 bottom-16 z-10 flex flex-col items-center gap-2.5 px-4">
              {/* Notifikasi Validasi Chat / Tugas Laptop Belum Selesai */}
              {gateNotice && (
                <div className="pixel-panel animate-vn-bust pointer-events-auto flex flex-wrap items-center justify-center gap-3 border-[#7252A5] bg-[#E8B8C6] px-4 py-2 text-xs font-extrabold text-[#55505D]">
                  <span>
                    {gateNotice.actionType === 'laptop'
                      ? '💻'
                      : gateNotice.actionType === 'apartment'
                        ? '🌙'
                        : '📩'}{' '}
                    {gateNotice.message}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playSfx('click');
                      const target = gateNotice.actionType;
                      setGateNotice(null);
                      if (target === 'laptop') {
                        setCareerDashboardOpen(true);
                      } else if (target === 'apartment') {
                        travelToApartment();
                      } else {
                        setSmartphoneOpen(true);
                      }
                    }}
                    className="pixel-btn cursor-pointer bg-[#7252A5] px-2.5 py-1 text-[11px] font-extrabold text-[#FFF5E8]"
                  >
                    {gateNotice.actionType === 'laptop'
                      ? '💻 Buka Laptop'
                      : gateNotice.actionType === 'apartment'
                        ? '🏠 Pulang ke Apartment'
                        : '📱 Buka KataChat'}
                  </button>
                  {gateNotice.actionType === 'apartment' && canHangoutNow && (
                    <button
                      type="button"
                      onClick={openHangoutMenu}
                      className="pixel-btn cursor-pointer bg-[#FFF5E8] px-2.5 py-1 text-[11px] font-extrabold text-[#7252A5] hover:bg-[#E8DDF3]"
                    >
                      ☕ Ajak Hangout Dulu
                    </button>
                  )}
                </div>
              )}

              {/* Popover Pilih Rekan Tim (hanya muncul saat klik "Talk to Team") */}
              {location === 'business_district' && showTalkMenu && (
                <div className="pixel-panel animate-vn-bust pointer-events-auto w-full max-w-2xl p-3">
                  <div className="mb-2 flex items-center justify-between border-b-2 border-[#E8DDF3] pb-1.5">
                    <div>
                      <span className="text-xs font-black text-[#7252A5] uppercase">
                        💬 Ngobrol dengan Tim
                      </span>
                      <p className="text-[10px] font-semibold text-[#55505D]/70">
                        Sapa rekan kerjamu di sela waktu kerja (1× per orang tiap hari).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTalkMenu(false)}
                      className="cursor-pointer border border-[#55505D] bg-[#E8DDF3] px-2 py-0.5 text-[10px] font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
                    >
                      Tutup ×
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {charactersData.characters.map((ch) => {
                      const asset = getCharacterBustAsset(ch.id, 'neutral');
                      const highlightDemo =
                        isFirstDemoReady &&
                        (ch.id === 'olivia_chen' || ch.id === 'sarah_williams');
                      const talkedToday =
                        !highlightDemo &&
                        relationships[ch.id]?.lastTalkDay === day;

                      return (
                        <button
                          key={ch.id}
                          type="button"
                          disabled={talkedToday}
                          onClick={() => {
                            if (talkedToday) return;
                            soundManager.playSfx('click');
                            setShowTalkMenu(false);
                            openDialogue(highlightDemo ? 'first_demo' : ch.id);
                          }}
                          className={`pixel-btn flex items-center gap-2 px-2.5 py-1.5 text-left ${talkedToday
                            ? 'cursor-not-allowed bg-[#E8DDF3]/45 opacity-60'
                            : 'cursor-pointer bg-white hover:bg-[#E8DDF3]'
                            }`}
                        >
                          <PixelImage
                            src={asset.src}
                            alt={ch.name}
                            fallbackLabel={ch.avatarInitials}
                            fallbackAccent={ch.avatarColor}
                            variant="avatar"
                            className="h-10 w-10 shrink-0 border border-[#7252A5] bg-[#E8DDF3] object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-[#55505D]">
                              {ch.name.split(' ')[0]}
                            </div>
                            <div className="truncate text-[10px] font-bold text-[#7252A5]">
                              {highlightDemo
                                ? '★ First Demo'
                                : talkedToday
                                  ? 'Sudah Ngobrol ✓'
                                  : ch.role}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Popover Pindah Lokasi (rapi, hanya muncul saat klik "Pindah") */}
              {location === 'business_district' && showTravelMenu && (
                <div className="pixel-panel animate-vn-bust pointer-events-auto w-full max-w-md p-3">
                  <div className="mb-2 flex items-center justify-between border-b-2 border-[#E8DDF3] pb-1.5">
                    <span className="text-xs font-black text-[#7252A5] uppercase">
                      🗺️ Pindah Lokasi
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowTravelMenu(false)}
                      className="cursor-pointer border border-[#55505D] bg-[#E8DDF3] px-2 py-0.5 text-[10px] font-extrabold text-[#55505D]"
                    >
                      Tutup ×
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setShowTravelMenu(false);
                        setLocation('meeting_room');
                      }}
                      className="pixel-btn cursor-pointer bg-white px-3 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#E8DDF3]"
                    >
                      🗂️ Meeting Room
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setShowTravelMenu(false);
                        setLocation('warung_lunch');
                      }}
                      className="pixel-btn cursor-pointer bg-white px-3 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#E8DDF3]"
                    >
                      🍜 Warung Lunch
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setShowTravelMenu(false);
                        setLocation('city_street');
                      }}
                      className="pixel-btn cursor-pointer bg-white px-3 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#E8DDF3]"
                    >
                      🌃 Arunika Street
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setShowTravelMenu(false);
                        travelToApartment();
                      }}
                      className="pixel-btn cursor-pointer bg-[#E8DDF3] px-3 py-2 text-left text-xs font-extrabold text-[#7252A5] hover:bg-[#7252A5] hover:text-[#FFF5E8]"
                    >
                      🏠 Pulang ke Apartment
                    </button>
                  </div>
                </div>
              )}

              {/* Dock Aksi Ruangan */}
              <div className="pixel-panel pointer-events-auto flex flex-wrap items-center justify-center gap-2 px-3.5 py-2.5">
                {location === 'harmoni_residence' && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        playVNScript(
                          Number(time.split(':')[0]) >= 17
                            ? 'l1_look_around_night'
                            : 'l1_look_around'
                        )
                      }
                      className="pixel-btn cursor-pointer bg-[#E8DDF3] px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#A88BCB] hover:text-[#FFF5E8]"
                    >
                      👀 Look Around
                    </button>
                    <button
                      type="button"
                      onClick={() => playVNScript('l1_unpack_box')}
                      className="pixel-btn cursor-pointer bg-[#E8B8C6]/65 px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
                    >
                      📦 {starterDecor ? 'Ganti Starter Decor' : 'Unpack Moving Box'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSmartphoneOpen(true)}
                      className="pixel-btn cursor-pointer bg-[#A8C5D5]/65 px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#A8C5D5]"
                    >
                      📱 Check Smartphone
                    </button>
                    <button
                      type="button"
                      onClick={() => setWardrobeOpen(true)}
                      className="pixel-btn cursor-pointer bg-[#FFF5E8] px-3 py-1.5 text-xs font-extrabold text-[#7252A5] hover:bg-[#E8DDF3]"
                    >
                      🪞 Profil
                    </button>
                    {!storyFlags.l1_completed ? (
                      <button
                        type="button"
                        onClick={() =>
                          guardUnreadChat(
                            () => playVNScript('l1_get_rest'),
                            true
                          )
                        }
                        className={`pixel-btn cursor-pointer px-3.5 py-1.5 text-xs font-extrabold ${unreadCount > 0 || !storyFlags.hr_onboarding_replied
                          ? 'bg-[#A88BCB] text-[#FFF5E8]'
                          : 'bg-[#7252A5] text-[#FFF5E8] hover:bg-[#5D4189]'
                          }`}
                      >
                        🌙 Get Some Rest (Selesai Lv. 01)
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (mustSleepNow) {
                              soundManager.playSfx('katachat_ping');
                              setGateNotice({
                                message: `Hari ini sudah selesai! Istirahat dulu di apartemen untuk melanjutkan ke Day ${day + 1}.`,
                                actionType: 'apartment',
                              });
                              return;
                            }
                            travelToOffice();
                          }}
                          className={`pixel-btn cursor-pointer px-3.5 py-1.5 text-xs font-extrabold ${!mustSleepNow && !isLateNight && !isChapter1Complete
                            ? 'bg-[#7252A5] text-[#FFF5E8] ring-2 ring-[#E8B8C6] hover:bg-[#5D4189]'
                            : 'bg-[#FFF5E8] text-[#7252A5] hover:bg-[#E8DDF3]'
                            }`}
                        >
                          🏢 Go to Office
                          {!mustSleepNow && !isLateNight && !isChapter1Complete
                            ? ` (Tujuan Lv. ${String(currentLevel).padStart(2, '0')})`
                            : ''}
                        </button>
                        {canHangoutNow && (
                          <button
                            type="button"
                            onClick={openHangoutMenu}
                            className="pixel-btn cursor-pointer bg-[#E8B8C6]/80 px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
                          >
                            {isLunchHangout
                              ? '🍜 Ajak Makan Siang'
                              : '☕ Ajak Hangout'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSleepModalOpen(true)}
                          className={`pixel-btn cursor-pointer px-3 py-1.5 text-xs font-extrabold ${mustSleepNow || isLateNight
                            ? 'bg-[#7252A5] text-[#FFF5E8] ring-2 ring-[#E8B8C6]'
                            : 'bg-[#E8DDF3] text-[#55505D] hover:bg-[#A88BCB] hover:text-[#FFF5E8]'
                            }`}
                        >
                          🌙 {mustSleepNow ? `Tidur (Lanjut Day ${day + 1})` : 'Sleep'}
                        </button>
                      </>
                    )}
                  </>
                )}

                {location === 'business_district' && (() => {
                  // Tentukan 1 aksi utama yang paling direkomendasikan sekarang
                  let primaryAction: {
                    label: string;
                    onClick: () => void;
                    isLaptop?: boolean;
                  } | null = null;

                  if (unreadCount > 0) {
                    primaryAction = {
                      label: `▶ Baca ${unreadCount} Pesan Baru di KataChat`,
                      onClick: () => {
                        soundManager.playSfx('click');
                        setSmartphoneOpen(true);
                      },
                    };
                  } else if (mustSleepNow) {
                    primaryAction = {
                      label: `🌙 Hari Selesai — Pulang & Tidur (Lanjut Day ${day + 1})`,
                      onClick: () => {
                        soundManager.playSfx('click');
                        travelToApartment();
                        setSleepModalOpen(true);
                      },
                    };
                  } else if (!storyFlags.l2_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 02 — First Day',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'hari pertama di kantor', () =>
                            playVNScript('level02_first_day')
                          )
                        ),
                    };
                  } else if (!storyFlags.l3_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 03 — Meet the Product',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Product Walkthrough', () => {
                            setLocation('meeting_room');
                            playVNScript('level03_meet_product');
                          })
                        ),
                    };
                  } else if (!storyFlags.l4_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 04 — Understanding Users',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(
                            16,
                            'makan siang & kunjungan Warung Arunika',
                            () => {
                              setLocation('warung_lunch');
                              playVNScript('level04_understanding_users');
                            }
                          )
                        ),
                    };
                  } else if (!storyFlags.case_1_done) {
                    primaryAction = {
                      label: '▶ Tugas Laptop: Case 1 — User Requests',
                      onClick: () => {
                        soundManager.playSfx('click');
                        setCareerDashboardOpen(true);
                      },
                      isLaptop: true,
                    };
                  } else if (!storyFlags.l5_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 05 — The First Request',
                      onClick: () =>
                        guardWorkspaceTask(
                          'case_1_done',
                          'Case 1 (Understanding Users)',
                          () =>
                            guardDaytimeScene(
                              17,
                              'diskusi permintaan Daniel',
                              () => playVNScript('level05_first_request')
                            )
                        ),
                    };
                  } else if (!storyFlags.l6_completed) {
                    primaryAction = storyFlags.l6_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: Affinity Grouping (Lv. 06)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 06 — Too Many Ideas',
                        onClick: () =>
                          guardUnreadChat(() =>
                            guardDaytimeScene(
                              17,
                              'sesi brainstorming tim',
                              () => playVNScript('level06_too_many_ideas')
                            )
                          ),
                      };
                  } else if (!storyFlags.l7_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 07 — Meet the Team',
                      onClick: () =>
                        guardWorkspaceTask(
                          'l6_completed',
                          'Affinity Grouping (Lv. 06)',
                          () => playVNScript('level07_meet_team')
                        ),
                    };
                  } else if (!storyFlags.l8_completed && !storyFlags.case_2_done) {
                    primaryAction = storyFlags.l8_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: Sprint 1 Backlog (Case 2)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 08 — The First Backlog',
                        onClick: () =>
                          guardUnreadChat(() =>
                            guardDaytimeScene(17, 'rapat Sprint Planning', () => {
                              setLocation('meeting_room');
                              playVNScript('level08_first_backlog');
                            })
                          ),
                      };
                  } else if (!storyFlags.l9_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 09 — A Small Challenge',
                      onClick: () =>
                        guardWorkspaceTask(
                          'case_2_done',
                          'Case 2 (Sprint 1 Backlog)',
                          () =>
                            guardDaytimeScene(
                              17,
                              'rapat penanganan krisis',
                              () => playVNScript('level09_small_challenge')
                            )
                        ),
                    };
                  } else if (!storyFlags.case_3_done) {
                    primaryAction = {
                      label: '▶ Tugas Laptop: Case 3 — Pre-Demo Challenge',
                      onClick: () => {
                        soundManager.playSfx('click');
                        setCareerDashboardOpen(true);
                      },
                      isLaptop: true,
                    };
                  } else if (!storyFlags.chapter1_demo_done) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 10 — First Demo (Finale Ch. 1)',
                      onClick: () =>
                        guardWorkspaceTask(
                          'case_3_done',
                          'Case 3 (Pre-Demo Challenge)',
                          () =>
                            guardDaytimeScene(17, 'presentasi First Demo', () => {
                              setLocation('meeting_room');
                              playVNScript('level10_first_demo');
                            })
                        ),
                    };
                  } else if (!storyFlags.l11_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 11 — Sprint Kickoff (Ch. 2)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Sprint Kickoff Chapter 2', () => {
                            setLocation('meeting_room');
                            playVNScript('level11_sprint_kickoff');
                          })
                        ),
                    };
                  } else if (!storyFlags.l12_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 12 — Scope Creep',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'diskusi bersama Sarah', () =>
                            playVNScript('level12_scope_creep')
                          )
                        ),
                    };
                  } else if (!storyFlags.l13_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 13 — Design vs Tech',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'mediasi Design vs Tech', () => {
                            setLocation('meeting_room');
                            playVNScript('level13_design_vs_tech');
                          })
                        ),
                    };
                  } else if (!storyFlags.l14_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 14 — The Silent Bug',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'investigasi bug offline', () =>
                            playVNScript('level14_silent_bug')
                          )
                        ),
                    };
                  } else if (!storyFlags.l15_completed) {
                    primaryAction = {
                      label: "▶ Lanjut: Level 15 — Data Doesn't Lie",
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'evaluasi metrik produk', () => {
                            setLocation('meeting_room');
                            playVNScript('level15_data_doesnt_lie');
                          })
                        ),
                    };
                  } else if (!storyFlags.l16_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 16 — After Hours',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript(
                            playerProfile.gender === 'Male'
                              ? 'level16_after_hours_male'
                              : 'level16_after_hours_female'
                          )
                        ),
                    };
                  } else if (!storyFlags.l17_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 17 — User Testing Day',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(16, 'sesi User Testing di warung', () => {
                            setLocation('warung_lunch');
                            playVNScript('level17_user_testing');
                          })
                        ),
                    };
                  } else if (!storyFlags.l18_completed) {
                    primaryAction = storyFlags.l18_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: Go / No-Go Checklist (Lv. 18)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 18 — Launch Jitters',
                        onClick: () =>
                          guardUnreadChat(() =>
                            playVNScript('level18_launch_jitters')
                          ),
                      };
                  } else if (!storyFlags.l19_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 19 — Release Day',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'peluncuran Kataloka Bisnis v1.1', () =>
                            playVNScript('level19_release_day')
                          )
                        ),
                    };
                  } else if (!storyFlags.chapter2_retro_done) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 20 — Retrospective (Finale Ch. 2!)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Retrospective akhir bulan', () => {
                            setLocation('meeting_room');
                            playVNScript('level20_retrospective');
                          })
                        ),
                    };
                  } else if (!storyFlags.l21_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 21 — New Horizon (Ch. 3)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'rapat ekspansi Chapter 3', () => {
                            setLocation('meeting_room');
                            playVNScript('level21_new_horizon');
                          })
                        ),
                    };
                  } else if (!storyFlags.l22_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 22 — The Competitor',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'analisis kompetitor', () =>
                            playVNScript('level22_the_competitor')
                          )
                        ),
                    };
                  } else if (!storyFlags.l23_completed) {
                    primaryAction = storyFlags.l23_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: A/B Test Simulator (Lv. 23)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 23 — A/B Experiment',
                        onClick: () =>
                          guardUnreadChat(() =>
                            guardDaytimeScene(17, 'desain eksperimen A/B', () =>
                              playVNScript('level23_ab_experiment')
                            )
                          ),
                      };
                  } else if (!storyFlags.l24_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 24 — Technical Debt',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'negosiasi Technical Debt', () =>
                            playVNScript('level24_technical_debt')
                          )
                        ),
                    };
                  } else if (!storyFlags.l25_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 25 — Cross-Team Friction',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'mediasi Growth & CS', () => {
                            setLocation('meeting_room');
                            playVNScript('level25_cross_team_friction');
                          })
                        ),
                    };
                  } else if (!storyFlags.l26_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 26 — Mid-Chapter Break',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript(
                            playerProfile.gender === 'Male'
                              ? 'level26_mid_break_male'
                              : 'level26_mid_break_female'
                          )
                        ),
                    };
                  } else if (!storyFlags.l27_completed) {
                    primaryAction = storyFlags.l27_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: Pricing Simulator (Lv. 27)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 27 — Pricing Dilemma',
                        onClick: () =>
                          guardUnreadChat(() =>
                            guardDaytimeScene(17, 'diskusi strategi harga', () => {
                              setLocation('meeting_room');
                              playVNScript('level27_pricing_dilemma');
                            })
                          ),
                      };
                  } else if (!storyFlags.l28_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 28 — Feature Sunset',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript('level28_feature_sunset')
                        ),
                    };
                  } else if (!storyFlags.l29_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 29 — Stakeholder Pitch',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'persiapan investor pitch', () => {
                            setLocation('meeting_room');
                            playVNScript('level29_stakeholder_pitch');
                          })
                        ),
                    };
                  } else if (!storyFlags.chapter3_trial_done) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 30 — Product Lead Trial (Finale Ch. 3!)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Product Lead Trial', () => {
                            setLocation('meeting_room');
                            playVNScript('level30_product_lead_trial');
                          })
                        ),
                    };
                  } else if (!storyFlags.l31_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 31 — Squad Lead (Ch. 4)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'kickoff Squad Core UMKM', () => {
                            setLocation('meeting_room');
                            playVNScript('level31_squad_lead');
                          })
                        ),
                    };
                  } else if (!storyFlags.l32_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 32 — The Big Partnership',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'rapat kemitraan ritel', () => {
                            setLocation('meeting_room');
                            playVNScript('level32_big_partnership');
                          })
                        ),
                    };
                  } else if (!storyFlags.l33_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 33 — Burnout Warning',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript('level33_burnout_warning')
                        ),
                    };
                  } else if (!storyFlags.l34_completed) {
                    primaryAction = storyFlags.l34_intro_seen
                      ? {
                        label: '▶ Tugas Laptop: Crisis War Room (Lv. 34)',
                        onClick: () => {
                          soundManager.playSfx('click');
                          setCareerDashboardOpen(true);
                        },
                        isLaptop: true,
                      }
                      : {
                        label: '▶ Lanjut: Level 34 — Outage Alert!',
                        onClick: () =>
                          guardUnreadChat(() =>
                            guardDaytimeScene(17, 'respons outage', () =>
                              playVNScript('level34_outage_alert')
                            )
                          ),
                      };
                  } else if (!storyFlags.l35_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 35 — Post-Mortem',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Blameless Post-Mortem', () => {
                            setLocation('meeting_room');
                            playVNScript('level35_post_mortem');
                          })
                        ),
                    };
                  } else if (!storyFlags.l36_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 36 — Heart-to-Heart',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript(
                            playerProfile.gender === 'Male'
                              ? 'level36_heart_to_heart_male'
                              : 'level36_heart_to_heart_female'
                          )
                        ),
                    };
                  } else if (!storyFlags.l37_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 37 — User Churn Spike',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'rapat pemulihan churn', () =>
                            playVNScript('level37_churn_spike')
                          )
                        ),
                    };
                  } else if (!storyFlags.l38_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 38 — The Strategic Pivot',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'rapat Strategic Pivot', () => {
                            setLocation('meeting_room');
                            playVNScript('level38_strategic_pivot');
                          })
                        ),
                    };
                  } else if (!storyFlags.l39_completed) {
                    primaryAction = {
                      label: "▶ Lanjut: Level 39 — Mentor's Secret",
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'pertemuan di kafe bersama Olivia', () =>
                            playVNScript('level39_mentors_secret')
                          )
                        ),
                    };
                  } else if (!storyFlags.chapter4_townhall_done) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 40 — Town Hall (Finale Ch. 4!)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Town Hall & Promotion', () => {
                            setLocation('meeting_room');
                            playVNScript('level40_town_hall');
                          })
                        ),
                    };
                  } else if (!storyFlags.l41_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 41 — The Torch Passed (Ch. 5)',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'perencanaan Kataloka 2.0', () => {
                            setLocation('meeting_room');
                            playVNScript('level41_torch_passed');
                          })
                        ),
                    };
                  } else if (!storyFlags.l42_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 42 — Series A Pressure',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'rapat Series A', () => {
                            setLocation('meeting_room');
                            playVNScript('level42_series_a');
                          })
                        ),
                    };
                  } else if (!storyFlags.l43_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 43 — Ethical Crossroads',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'diskusi etika produk', () =>
                            playVNScript('level43_ethical_crossroads')
                          )
                        ),
                    };
                  } else if (!storyFlags.l44_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 44 — UMKM Summit',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'Arunika UMKM Summit', () =>
                            playVNScript('level44_umkm_summit')
                          )
                        ),
                    };
                  } else if (!storyFlags.l45_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 45 — Code Freeze',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript('level45_code_freeze')
                        ),
                    };
                  } else if (!storyFlags.l46_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 46 — Under the Arunika Sky',
                      onClick: () =>
                        guardUnreadChat(() =>
                          playVNScript(
                            playerProfile.gender === 'Male'
                              ? 'level46_arunika_sky_male'
                              : 'level46_arunika_sky_female'
                          )
                        ),
                    };
                  } else if (!storyFlags.l47_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 47 — Final Pitch Rehearsal',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'gladi bersih peluncuran 2.0', () => {
                            setLocation('meeting_room');
                            playVNScript('level47_pitch_rehearsal');
                          })
                        ),
                    };
                  } else if (!storyFlags.l48_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 48 — The Big Launch',
                      onClick: () =>
                        guardUnreadChat(() =>
                          guardDaytimeScene(17, 'peluncuran Kataloka Bisnis 2.0', () =>
                            playVNScript('level48_big_launch')
                          )
                        ),
                    };
                  } else if (!storyFlags.l49_completed) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 49 — A Quiet Morning',
                      onClick: () =>
                        guardUnreadChat(() => {
                          setLocation('harmoni_residence');
                          playVNScript('level49_quiet_morning');
                        }),
                    };
                  } else if (!storyFlags.chapter5_finale_done) {
                    primaryAction = {
                      label: '▶ Lanjut: Level 50 — Your Story as a PM (Grand Finale!)',
                      onClick: () =>
                        guardUnreadChat(() => {
                          setLocation('meeting_room');
                          playVNScript('level50_your_story');
                        }),
                    };
                  } else {
                    primaryAction = {
                      label: '🏆 Lihat Ending & Career Report Card',
                      onClick: () => {
                        soundManager.playSfx('click');
                        setEndingModalOpen(true);
                      },
                    };
                  }

                  return (
                    <>
                      {primaryAction && (
                        <button
                          type="button"
                          onClick={primaryAction.onClick}
                          className="pixel-btn cursor-pointer bg-[#7252A5] px-4 py-1.5 text-xs font-black text-[#FFF5E8] ring-2 ring-[#E8B8C6] hover:bg-[#5D4189]"
                        >
                          {primaryAction.label}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('click');
                          setShowTravelMenu(false);
                          setShowTalkMenu((v) => !v);
                        }}
                        className={`pixel-btn cursor-pointer px-3 py-1.5 text-xs font-extrabold ${showTalkMenu
                          ? 'bg-[#E8DDF3] text-[#7252A5]'
                          : 'bg-[#FFF5E8] text-[#55505D] hover:bg-[#E8DDF3]'
                          }`}
                      >
                        💬 Talk
                      </button>
                      {canHangoutNow && (
                        <button
                          type="button"
                          onClick={openHangoutMenu}
                          className="pixel-btn cursor-pointer bg-[#E8B8C6]/80 px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
                        >
                          {isLunchHangout
                            ? '🍜 Ajak Makan Siang'
                            : '☕ Ajak Hangout'}
                        </button>
                      )}
                      {!primaryAction?.isLaptop && (
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playSfx('click');
                            setCareerDashboardOpen(true);
                          }}
                          className="pixel-btn cursor-pointer bg-[#FFF5E8] px-3 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#E8DDF3]"
                        >
                          💻 Laptop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('click');
                          setShowTalkMenu(false);
                          setShowTravelMenu((v) => !v);
                        }}
                        className={`pixel-btn cursor-pointer px-3 py-1.5 text-xs font-extrabold ${showTravelMenu
                          ? 'bg-[#E8DDF3] text-[#7252A5]'
                          : 'bg-[#FFF5E8] text-[#55505D] hover:bg-[#E8DDF3]'
                          }`}
                      >
                        🗺️ Pindah
                      </button>
                    </>
                  );
                })()}

                {(location === 'meeting_room' ||
                  location === 'warung_lunch' ||
                  location === 'city_street') && (
                    <>
                      {location === 'meeting_room' && !storyFlags.l3_completed && (
                        <button
                          type="button"
                          onClick={() =>
                            guardUnreadChat(() =>
                              guardDaytimeScene(17, 'Product Walkthrough', () =>
                                playVNScript('level03_meet_product')
                              )
                            )
                          }
                          className="pixel-btn cursor-pointer bg-[#E8B8C6] px-3.5 py-1.5 text-xs font-extrabold text-[#55505D] hover:bg-[#7252A5] hover:text-[#FFF5E8]"
                        >
                          ▶ Lanjut: Level 03 — Product Walkthrough
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setLocation('business_district')}
                        className={`pixel-btn cursor-pointer px-3.5 py-1.5 text-xs font-extrabold ${!isLateNight && !isChapter1Complete
                          ? 'bg-[#7252A5] text-[#FFF5E8] ring-2 ring-[#E8B8C6] hover:bg-[#5D4189]'
                          : 'bg-[#E8DDF3] text-[#55505D] hover:bg-[#A88BCB] hover:text-[#FFF5E8]'
                          }`}
                      >
                        🏢 Kembali ke Ruang Kerja
                        {!isLateNight && !isChapter1Complete
                          ? ` (Tujuan Lv. ${String(currentLevel).padStart(2, '0')})`
                          : ''}
                      </button>
                      <button
                        type="button"
                        onClick={travelToApartment}
                        className={`pixel-btn cursor-pointer px-3 py-1.5 text-xs font-extrabold ${isLateNight
                          ? 'bg-[#7252A5] text-[#FFF5E8] ring-2 ring-[#E8B8C6]'
                          : 'bg-[#FFF5E8] text-[#7252A5] hover:bg-[#E8DDF3]'
                          }`}
                      >
                        🏠 Pulang ke Apartment{isLateNight ? ' (Sudah Malam)' : ''}
                      </button>
                    </>
                  )}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
