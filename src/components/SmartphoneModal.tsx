import { useEffect, useState } from 'react';
import rawShopData from '../data/apartment_shop.json';
import {
  getCharacterBustAsset,
  SHOP_DECOR_MANIFEST,
} from '../data/assetManifest';
import rawMessagesData from '../data/chapter1_messages.json';
import rawCharactersData from '../data/characters.json';
import { isHangoutTimeAllowed, useGameStore } from '../store/useGameStore';
import { useVNStageStore } from '../store/useVNStageStore';
import type { NpcId } from '../types/dialogue';
import type { ApartmentShopData, DecorItemId } from '../types/player';
import {
  getRelationshipStage,
  type CharactersData,
  type RelationshipStage,
} from '../types/relationship';
import type {
  ChapterMessagesData,
  ChatThreadId,
  SmartphoneTab,
} from '../types/smartphone';
import { PixelImage } from './common/PixelImage';

const chapter1Messages = rawMessagesData as ChapterMessagesData;
const charactersData = rawCharactersData as CharactersData;
const shopData = rawShopData as ApartmentShopData;

const HR_REPLY_OPTIONS = [
  'Sudah terima! Terima kasih banyak, sampai jumpa besok pagi di Lobi Kataloka Digital.',
  'Siap, sudah saya catat di kalender. Ada dokumen tambahan yang perlu saya bawa besok?',
  'Terima kasih infonya! Tidak sabar mulai hari pertama bersama tim produk Kataloka.',
] as const;

const STAGE_BADGE_CLASS: Record<RelationshipStage, string> = {
  Stranger: 'bg-[#55505D]/12 text-[#55505D]',
  Acquaintance: 'bg-[#A8C5D5]/45 text-[#55505D]',
  Friendship: 'bg-[#E8DDF3] text-[#7252A5]',
  'Closer Connection': 'bg-[#E8B8C6]/65 text-[#55505D]',
  'Romantic Tension': 'bg-[#E8B8C6] text-[#7252A5]',
  Partner: 'bg-[#7252A5] text-[#FFF5E8]',
  'Close Ally': 'bg-[#A8C5D5] text-[#241E30]',
};

export function SmartphoneModal() {
  const isOpen = useGameStore((s) => s.isSmartphoneOpen);
  const setSmartphoneOpen = useGameStore((s) => s.setSmartphoneOpen);
  const day = useGameStore((s) => s.day);
  const time = useGameStore((s) => s.time);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const coins = useGameStore((s) => s.coins);
  const ownedDecor = useGameStore((s) => s.ownedDecor);
  const buyApartmentDecor = useGameStore((s) => s.buyApartmentDecor);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const relationships = useGameStore((s) => s.relationships);
  const hangoutWithNpc = useGameStore((s) => s.hangoutWithNpc);
  const messages = useGameStore((s) => s.messages);
  const unreadCount = useGameStore((s) => s.unreadCount);
  const markThreadAsRead = useGameStore((s) => s.markThreadAsRead);
  const replyHrOnboarding = useGameStore((s) => s.replyHrOnboarding);
  const playVNScript = useGameStore((s) => s.playVNScript);
  const setCareerDashboardOpen = useGameStore((s) => s.setCareerDashboardOpen);
  const requestedSmartphoneTab = useVNStageStore(
    (s) => s.requestedSmartphoneTab
  );
  const requestSmartphoneTab = useVNStageStore((s) => s.requestSmartphoneTab);

  const [activeTab, setActiveTab] = useState<SmartphoneTab>('katachat');
  const [selectedThreadId, setSelectedThreadId] = useState<ChatThreadId | null>(
    null
  );
  const [socialFeedback, setSocialFeedback] = useState<string | null>(null);
  const [shopFeedback, setShopFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && requestedSmartphoneTab) {
      setActiveTab(requestedSmartphoneTab);
      requestSmartphoneTab(null);
    }
  }, [isOpen, requestedSmartphoneTab, requestSmartphoneTab]);

  useEffect(() => {
    if (!isOpen) {
      setSocialFeedback(null);
      setShopFeedback(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSmartphoneOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setSmartphoneOpen]);

  useEffect(() => {
    if (isOpen && activeTab === 'katachat' && selectedThreadId) {
      const hasUnreadInThread = messages.some(
        (m) => m.threadId === selectedThreadId && !m.isRead
      );
      if (hasUnreadInThread) {
        markThreadAsRead(selectedThreadId);
      }
    }
  }, [isOpen, activeTab, selectedThreadId, messages, markThreadAsRead]);

  if (!isOpen) {
    return null;
  }

  const handleOpenThread = (threadId: ChatThreadId) => {
    setSelectedThreadId(threadId);
    markThreadAsRead(threadId);
  };

  const handleHangout = (npcId: NpcId, npcName: string, spot: string) => {
    const res = hangoutWithNpc(npcId);
    if (!res.ok) {
      setSocialFeedback(res.reason ?? 'Belum bisa hangout saat ini.');
      return;
    }
    setSocialFeedback(
      `Kamu meluangkan waktu santai bersama ${npcName} di ${spot} (+60 menit). Hubungan terasa semakin dekat!`
    );
  };

  const handleBuyDecor = (itemId: DecorItemId, itemName: string) => {
    const res = buyApartmentDecor(itemId);
    if (!res.ok) {
      setShopFeedback(res.reason ?? 'Pembelian gagal.');
      return;
    }
    setShopFeedback(
      `${itemName} berhasil dibeli dan langsung dipasang di Harmoni Residence!`
    );
  };

  const selectedThread = selectedThreadId
    ? chapter1Messages.threads.find((t) => t.id === selectedThreadId) ?? null
    : null;

  const threadMessages = selectedThreadId
    ? messages.filter((m) => m.threadId === selectedThreadId)
    : [];

  const canHangoutNow = isHangoutTimeAllowed(time);
  const showHrReplyOptions =
    selectedThreadId === 'hr_kataloka' && !storyFlags.hr_onboarding_replied;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#241E30]/65 p-4 backdrop-blur-xs"
      onClick={() => setSmartphoneOpen(false)}
    >
      {/* Frame Smartphone Pixel Art */}
      <div
        className="pixel-panel flex h-[610px] w-full max-w-[405px] flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Status Bar */}
        <div className="flex items-center justify-between bg-[#7252A5] px-4 py-3 text-xs font-extrabold text-[#FFF5E8]">
          <div className="flex items-center gap-2">
            <span>Day {day}</span>
            <span className="opacity-60">•</span>
            <span className="font-mono">{time}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="border border-[#FFF5E8]/40 bg-[#A88BCB]/40 px-2 py-0.5 text-[10px]">
              Arunika 5G
            </span>
            <button
              type="button"
              onClick={() => setSmartphoneOpen(false)}
              className="flex h-6 w-6 cursor-pointer items-center justify-center border border-[#FFF5E8]/50 bg-[#55505D]/30 text-sm hover:bg-[#E8B8C6] hover:text-[#55505D]"
              aria-label="Tutup Smartphone"
            >
              ×
            </button>
          </div>
        </div>

        {/* App Header */}
        <div className="border-b-2 border-[#E8DDF3] bg-[#FFF5E8] px-4 py-3">
          {activeTab === 'katachat' && selectedThread ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedThreadId(null)}
                className="pixel-btn cursor-pointer bg-[#E8DDF3] px-2.5 py-1 text-xs font-extrabold text-[#7252A5]"
              >
                ← Kembali
              </button>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-black text-[#55505D]">
                  {selectedThread.title}
                </h3>
                <p className="truncate text-[11px] text-[#55505D]/65">
                  {selectedThread.subtitle}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-[#55505D]">
                  {activeTab === 'katachat' && 'KataChat'}
                  {activeTab === 'contacts' && 'Contacts & Connections'}
                  {activeTab === 'shop' && shopData.shopName}
                  {activeTab === 'calendar' && 'Calendar & Milestones'}
                  {activeTab === 'notes' && 'PM Notes'}
                </h3>
                <p className="text-[11px] text-[#55505D]/70">
                  {activeTab === 'katachat' &&
                    'Pesan HR, tim Kataloka Digital & arahan tugas'}
                  {activeTab === 'contacts' &&
                    '6 rekan inti Kataloka Digital — bangun relasi perlahan'}
                  {activeTab === 'shop' &&
                    `Dekorasi Harmoni Residence · Saldo: ${coins} Coins`}
                  {activeTab === 'calendar' &&
                    `Jadwal harian & progres Chapter 1 (Lv. ${currentLevel})`}
                  {activeTab === 'notes' &&
                    'Knowledge Cards Product Management'}
                </p>
              </div>
              {activeTab === 'katachat' && unreadCount > 0 && (
                <span className="border border-[#55505D] bg-[#E8B8C6] px-2 py-0.5 text-[10px] font-extrabold text-[#55505D]">
                  {unreadCount} baru
                </span>
              )}
            </div>
          )}
        </div>

        {/* Konten Utama */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {/* TAB 1: KataChat */}
          {activeTab === 'katachat' && !selectedThread && (
            <div className="flex flex-col gap-2.5">
              {chapter1Messages.threads.map((thread) => {
                const threadMsgs = messages.filter(
                  (m) => m.threadId === thread.id
                );
                const latestMsg = threadMsgs[threadMsgs.length - 1];
                const threadUnread = threadMsgs.filter((m) => !m.isRead).length;

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => handleOpenThread(thread.id)}
                    className="pixel-card flex w-full cursor-pointer items-center gap-3 bg-white p-3 text-left transition-colors hover:bg-[#E8DDF3]/45"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#55505D] text-sm font-black text-[#FFF5E8]"
                      style={{ backgroundColor: thread.avatarColor }}
                    >
                      {thread.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-extrabold text-[#55505D]">
                          {thread.title}
                        </span>
                        {latestMsg && (
                          <span className="shrink-0 font-mono text-[10px] text-[#55505D]/55">
                            {latestMsg.timestamp}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#55505D]/75">
                        {latestMsg
                          ? `${latestMsg.senderName}: ${latestMsg.text}`
                          : 'Belum ada pesan.'}
                      </p>
                    </div>
                    {threadUnread > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center border border-[#55505D] bg-[#7252A5] px-1.5 text-[10px] font-extrabold text-[#FFF5E8]">
                        {threadUnread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'katachat' && selectedThread && (
            <div className="flex flex-col gap-2.5">
              {threadMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="border-2 border-[#E8DDF3] bg-white p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-[#7252A5]">
                        {msg.senderName}
                      </span>
                      <span className="bg-[#A8C5D5]/35 px-1.5 py-0.5 text-[10px] font-bold text-[#55505D]">
                        {msg.senderRole}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#55505D]/50">
                      {msg.timestamp}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#55505D]">
                    {msg.text}
                  </p>
                </div>
              ))}

              {/* Tombol langsung menuju Level 05 dari KataChat Daniel Carter (dengan validasi Case 1) */}
              {selectedThreadId === 'daniel_carter' &&
                Boolean(storyFlags.l4_completed) &&
                !storyFlags.l5_completed && (
                  <div className="mt-2 border-2 border-[#7252A5] bg-[#E8B8C6]/35 p-3">
                    {!storyFlags.case_1_done ? (
                      <>
                        <p className="text-[11px] font-extrabold text-[#55505D]">
                          🔒 Selesaikan dulu Case 1 di Kataloka Workspace
                          (Laptop) sebelum menemui Daniel!
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSmartphoneOpen(false);
                            setCareerDashboardOpen(true);
                          }}
                          className="pixel-btn mt-2 w-full cursor-pointer bg-[#7252A5] py-2 text-xs font-extrabold text-[#FFF5E8]"
                        >
                          💻 Buka Laptop (Kerjakan Case 1)
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-[11px] font-extrabold text-[#55505D]">
                          Daniel menunggu keputusanmu soal Promo Flash Sale:
                        </p>
                        <button
                          type="button"
                          onClick={() => playVNScript('level05_first_request')}
                          className="pixel-btn mt-2 w-full cursor-pointer bg-[#7252A5] py-2 text-xs font-extrabold text-[#FFF5E8]"
                        >
                          Temui Daniel & Bahas Sekarang (Level 05) →
                        </button>
                      </>
                    )}
                  </div>
                )}

              {/* 3 Opsi Balasan Onboarding HR Kataloka Digital */}
              {showHrReplyOptions && (
                <div className="mt-2 border-2 border-[#7252A5] bg-[#E8DDF3]/60 p-3">
                  <div className="text-[11px] font-extrabold text-[#7252A5]">
                    Pilih balasan ke HR Kataloka Digital (membuka jadwal Selasa):
                  </div>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {HR_REPLY_OPTIONS.map((option, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => replyHrOnboarding(option)}
                        className="pixel-btn cursor-pointer bg-white px-3 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#7252A5] hover:text-[#FFF5E8]"
                      >
                        {idx + 1}. {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Contacts & Connections (dengan Portrait PNG asli 6 NPC) */}
          {activeTab === 'contacts' && (
            <div className="flex flex-col gap-2.5">
              {socialFeedback && (
                <div className="border-2 border-[#7252A5] bg-[#E8B8C6]/35 px-3 py-2 text-xs font-bold text-[#55505D]">
                  {socialFeedback}
                </div>
              )}

              {canHangoutNow ? (
                <div className="border-2 border-[#7252A5]/40 bg-[#E8DDF3]/55 px-3 py-2 text-[11px] font-semibold text-[#55505D]">
                  ✨ Waktunya santai! Ajak rekan kerjamu hangout (1×/hari per
                  orang) untuk meningkatkan <strong>Friendship</strong> &amp;{' '}
                  <strong>kedekatan</strong>.
                </div>
              ) : (
                <div className="border-2 border-[#A8C5D5] bg-[#A8C5D5]/20 px-3 py-2 text-[11px] text-[#55505D]">
                  Ajak rekan kerjamu <strong>Makan Siang / Hangout</strong>{' '}
                  untuk menaikkan hubungan pada jam{' '}
                  <span className="font-mono font-extrabold text-[#7252A5]">
                    12:00–13:59
                  </span>{' '}
                  atau{' '}
                  <span className="font-mono font-extrabold text-[#7252A5]">
                    17:00–21:00
                  </span>
                  .
                </div>
              )}

              {charactersData.characters.map((ch) => {
                const relState = relationships[ch.id] ?? {
                  friendship: 5,
                  emotionalConnection: 0,
                  lastHangoutDay: null,
                };
                const baseStage = getRelationshipStage(relState);
                const stage: RelationshipStage =
                  storyFlags.partner_npc_id === ch.id
                    ? 'Partner'
                    : storyFlags.close_ally_npc_id === ch.id
                      ? 'Close Ally'
                      : baseStage;
                const alreadyHungOutToday = relState.lastHangoutDay === day;
                const portrait = getCharacterBustAsset(ch.id, 'smile');

                return (
                  <div key={ch.id} className="pixel-card bg-white p-3">
                    <div className="flex items-start gap-3">
                      <PixelImage
                        src={portrait.src}
                        alt={ch.name}
                        fallbackLabel={ch.avatarInitials}
                        fallbackAccent={ch.avatarColor}
                        variant="avatar"
                        className="h-12 w-12 shrink-0 border-2 border-[#7252A5] bg-[#E8DDF3] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-sm font-black text-[#55505D]">
                            {ch.name}
                          </span>
                          <span
                            className={`border border-[#55505D]/30 px-2 py-0.5 text-[10px] font-extrabold ${STAGE_BADGE_CLASS[stage]}`}
                          >
                            {stage}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-[#7252A5]">
                          {ch.role} ·{' '}
                          <span className="font-normal text-[#55505D]/70">
                            {ch.personality}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#55505D]/80">
                          {ch.bio}
                        </p>

                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            disabled={!canHangoutNow || alreadyHungOutToday}
                            onClick={() =>
                              handleHangout(ch.id, ch.name, ch.hangoutSpot)
                            }
                            className={`pixel-btn px-3 py-1 text-[11px] font-extrabold ${
                              !canHangoutNow || alreadyHungOutToday
                                ? 'cursor-not-allowed bg-[#55505D]/10 text-[#55505D]/40'
                                : 'cursor-pointer bg-[#7252A5] text-[#FFF5E8] hover:bg-[#5D4189]'
                            }`}
                          >
                            {alreadyHungOutToday
                              ? 'Sudah Hangout Hari Ini'
                              : 'Ajak Makan Siang / Ngopi'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: Arunika Central Shop */}
          {activeTab === 'shop' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between border-2 border-[#7252A5]/40 bg-white px-3 py-2 text-xs">
                <span className="font-bold text-[#55505D]">
                  Saldo Coins Kamu
                </span>
                <span className="font-mono text-sm font-black text-[#7252A5]">
                  {coins} Coins
                </span>
              </div>

              {shopFeedback && (
                <div className="border-2 border-[#7252A5] bg-[#A8C5D5]/30 px-3 py-2 text-xs font-bold text-[#55505D]">
                  {shopFeedback}
                </div>
              )}

              {shopData.items.map((item) => {
                const isOwned = ownedDecor.includes(item.id);
                const canAfford = coins >= item.price;

                return (
                  <div key={item.id} className="pixel-card bg-white p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#7252A5]/40 bg-[#FFF5E8] p-1">
                          <PixelImage
                            src={SHOP_DECOR_MANIFEST[item.id].src}
                            alt={item.name}
                            fallbackLabel={item.name}
                            fallbackAccent={item.primaryColor}
                            variant="item"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#55505D]">
                            {item.name}
                          </h4>
                          <span className="text-[10px] font-bold text-[#7252A5]">
                            {item.category}
                          </span>
                        </div>
                      </div>
                      <span className="border border-[#7252A5]/40 bg-[#FFF5E8] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#7252A5]">
                        {item.price} Coins
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#55505D]/80">
                      {item.description}
                    </p>

                    <div className="mt-2.5 flex justify-end">
                      <button
                        type="button"
                        disabled={isOwned || !canAfford}
                        onClick={() => handleBuyDecor(item.id, item.name)}
                        className={`pixel-btn px-3 py-1 text-[11px] font-extrabold ${
                          isOwned
                            ? 'cursor-default bg-[#A8C5D5]/40 text-[#55505D]'
                            : canAfford
                              ? 'cursor-pointer bg-[#7252A5] text-[#FFF5E8] hover:bg-[#5D4189]'
                              : 'cursor-not-allowed bg-[#55505D]/10 text-[#55505D]/40'
                        }`}
                      >
                        {isOwned
                          ? 'Terpasang di Apartment'
                          : canAfford
                            ? 'Beli & Pasang'
                            : 'Coins Kurang'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: Calendar */}
          {activeTab === 'calendar' && (
            <div className="flex flex-col gap-4">
              {Boolean(storyFlags.hr_onboarding_replied) && (
                <section className="border-2 border-[#7252A5] bg-[#E8DDF3]/60 p-3">
                  <h4 className="text-[11px] font-black tracking-wide text-[#7252A5] uppercase">
                    📅 Jadwal Hari Selasa — Onboarding (Unlocked)
                  </h4>
                  <p className="mt-1 text-xs font-bold text-[#55505D]">
                    09:00 · Penyambutan di Lobi Kataloka Digital bersama Sarah
                    Williams & Olivia Chen
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#55505D]/75">
                    10:30 · Product Walkthrough Kataloka Bisnis di Ruang Rapat
                  </p>
                </section>
              )}

              <section>
                <h4 className="mb-2 text-xs font-black tracking-wide text-[#7252A5] uppercase">
                  Jadwal Harian (Day {day})
                </h4>
                <div className="flex flex-col gap-2">
                  {chapter1Messages.dailySchedule.map((item) => {
                    const isDone = item.completedFlag
                      ? Boolean(storyFlags[item.completedFlag])
                      : false;

                    return (
                      <div
                        key={item.id}
                        className={`flex items-start gap-2.5 border-2 p-2.5 ${
                          isDone
                            ? 'border-[#A8C5D5] bg-[#A8C5D5]/25'
                            : 'border-[#E8DDF3] bg-white'
                        }`}
                      >
                        <span className="border border-[#7252A5]/40 bg-[#E8DDF3] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#7252A5]">
                          {item.time}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-bold ${
                              isDone
                                ? 'text-[#55505D]/55 line-through'
                                : 'text-[#55505D]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#55505D]/65">
                            {item.locationLabel}
                          </p>
                        </div>
                        {isDone && (
                          <span className="bg-[#7252A5] px-1.5 py-0.5 text-[10px] font-extrabold text-[#FFF5E8]">
                            ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section>
                <h4 className="mb-2 text-xs font-black tracking-wide text-[#7252A5] uppercase">
                  Target Milestone Chapter 1
                </h4>
                <div className="flex flex-col gap-2">
                  {chapter1Messages.milestones.map((ms) => {
                    const isActive = currentLevel >= ms.minLevel;
                    return (
                      <div
                        key={ms.id}
                        className={`border-2 p-2.5 ${
                          isActive
                            ? 'border-[#7252A5]/45 bg-white'
                            : 'border-[#55505D]/15 bg-white/50 opacity-70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#55505D]">
                            {ms.title}
                          </span>
                          <span className="bg-[#E8B8C6]/60 px-2 py-0.5 text-[10px] font-extrabold text-[#55505D]">
                            {ms.levelRange}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#55505D]/75">
                          {ms.topic}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: Notes (Knowledge Cards) */}
          {activeTab === 'notes' && (
            <div className="flex flex-col gap-3">
              {chapter1Messages.knowledgeCards.map((card) => {
                const isUnlocked =
                  !card.unlockFlag || Boolean(storyFlags[card.unlockFlag]);

                if (!isUnlocked) {
                  return (
                    <div
                      key={card.id}
                      className="border-2 border-dashed border-[#7252A5]/40 bg-white/60 p-3.5 text-center"
                    >
                      <span className="text-xs font-extrabold text-[#7252A5]">
                        🔒 Knowledge Card Terkunci
                      </span>
                      <p className="mt-1 text-[11px] text-[#55505D]/65">
                        Selesaikan sesi PM Academy / interaksi tim untuk membuka
                        catatan ini.
                      </p>
                    </div>
                  );
                }

                return (
                  <div key={card.id} className="pixel-card bg-white p-3.5">
                    <span className="bg-[#A8C5D5]/45 px-2 py-0.5 text-[10px] font-extrabold text-[#55505D]">
                      {card.category}
                    </span>
                    <h4 className="mt-1.5 text-sm font-black text-[#55505D]">
                      {card.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#55505D]/85">
                      {card.summary}
                    </p>
                    <ul className="mt-2 space-y-1 border-t-2 border-[#E8DDF3] pt-2">
                      {card.takeaways.map((tip, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-1.5 text-[11px] text-[#55505D]/80"
                        >
                          <span className="font-black text-[#7252A5]">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar (5 Tab) */}
        <div className="grid grid-cols-5 border-t-2 border-[#7252A5] bg-white p-1.5">
          {(
            [
              { id: 'katachat', label: 'Chat', badge: unreadCount },
              { id: 'contacts', label: 'Team', badge: 0 },
              { id: 'shop', label: 'Shop', badge: 0 },
              { id: 'calendar', label: 'Cal', badge: 0 },
              { id: 'notes', label: 'Notes', badge: 0 },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'katachat') {
                    setSelectedThreadId(null);
                  }
                }}
                className={`relative flex cursor-pointer items-center justify-center gap-1 py-2 text-[11px] font-extrabold transition-colors ${
                  isSelected
                    ? 'bg-[#7252A5] text-[#FFF5E8]'
                    : 'text-[#55505D] hover:bg-[#E8DDF3]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span
                    className={`px-1 text-[10px] font-black ${
                      isSelected
                        ? 'bg-[#E8B8C6] text-[#55505D]'
                        : 'bg-[#7252A5] text-[#FFF5E8]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
