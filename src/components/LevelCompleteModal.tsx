import { useGameStore } from '../store/useGameStore';

export function LevelCompleteModal() {
  const modal = useGameStore((s) => s.levelCompleteModal);
  const dismissLevelComplete = useGameStore((s) => s.dismissLevelComplete);

  if (!modal) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241E30]/75 p-4 backdrop-blur-xs">
      <div className="pixel-panel animate-vn-bust w-full max-w-lg p-6 text-center">
        <span className="inline-block border-2 border-[#55505D] bg-[#7252A5] px-3 py-1 text-[11px] font-extrabold tracking-widest text-[#FFF5E8] uppercase">
          {modal.isChapterComplete
            ? `★ Chapter ${Math.ceil(modal.levelCompleted / 10)} Complete! ★`
            : `Level ${String(modal.levelCompleted).padStart(2, '0')} Complete!`}
        </span>

        <h2 className="mt-3 text-xl font-black text-[#55505D]">
          {modal.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#55505D]/80 sm:text-sm">
          {modal.subtitle}
        </p>

        {/* Achievement Card */}
        {modal.achievementTitle && (
          <div className="mt-4 border-2 border-[#7252A5] bg-[#E8DDF3] p-3 text-left">
            <div className="text-[10px] font-extrabold tracking-wide text-[#7252A5] uppercase">
              🏆 Achievement Unlocked
            </div>
            <div className="mt-0.5 text-sm font-black text-[#55505D]">
              {modal.achievementTitle}
            </div>
            {modal.achievementDesc && (
              <div className="mt-0.5 text-xs text-[#55505D]/75">
                {modal.achievementDesc}
              </div>
            )}
          </div>
        )}

        {/* Rewards Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="border-2 border-[#55505D]/30 bg-white p-2">
            <div className="font-mono text-sm font-black text-[#7252A5]">
              +{modal.xpReward}
            </div>
            <div className="text-[10px] font-bold text-[#55505D]/70">XP</div>
          </div>
          <div className="border-2 border-[#55505D]/30 bg-white p-2">
            <div className="font-mono text-sm font-black text-[#A77E62]">
              +{modal.coinsReward}
            </div>
            <div className="text-[10px] font-bold text-[#55505D]/70">Coins</div>
          </div>
          <div className="border-2 border-[#55505D]/30 bg-white p-2">
            <div className="font-mono text-sm font-black text-[#7252A5]">
              {modal.isChapterComplete
                ? `Ch. ${Math.ceil(modal.levelCompleted / 10)} ✓`
                : `Lv. ${String(modal.unlockedLevel).padStart(2, '0')}`}
            </div>
            <div className="text-[10px] font-bold text-[#55505D]/70">
              {modal.isChapterComplete ? 'Selesai' : 'Unlocked'}
            </div>
          </div>
        </div>

        {modal.unlockedKnowledgeCard && (
          <div className="mt-3 border-2 border-[#A8C5D5] bg-[#A8C5D5]/25 px-3 py-2 text-xs font-bold text-[#55505D]">
            📘 Knowledge Card Terbuka: {modal.unlockedKnowledgeCard}
          </div>
        )}

        {/* Chapter 2 Teaser */}
        {modal.nextChapterTeaser && (
          <div className="mt-4 border-2 border-[#A77E62] bg-[#E8B8C6]/35 p-3.5 text-left">
            <div className="text-[10px] font-black tracking-widest text-[#7252A5] uppercase">
              ✨ Coming Next — Teaser
            </div>
            <div className="mt-0.5 text-sm font-black text-[#55505D]">
              {modal.nextChapterTeaser.title}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#55505D]/85">
              {modal.nextChapterTeaser.description}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={dismissLevelComplete}
          className="pixel-btn mt-5 w-full cursor-pointer bg-[#7252A5] px-5 py-2.5 text-sm font-extrabold text-[#FFF5E8] hover:bg-[#5D4189]"
        >
          {modal.isChapterComplete
            ? 'Lanjut Eksplorasi Kota Arunika →'
            : 'Lanjutkan →'}
        </button>
      </div>
    </div>
  );
}
