import { useCallback, useEffect, useState } from 'react';
import rawChapter1Data from '../data/chapter1_dialogues.json';
import { VN_SCRIPTS } from '../data/chapters';
import { PM_METRIC_LABELS } from '../data/constants';
import { useGameStore } from '../store/useGameStore';
import { useVNStageStore } from '../store/useVNStageStore';
import type {
  ChapterDialoguesData,
  DialogueChoice,
  MetricChangeToast,
} from '../types/dialogue';
import type { PMMetricKey } from '../types/game';
import type { CharacterExpression, StageActor, VNScriptChoice } from '../types/vn';
import { PlayerAvatarPreview } from './PlayerAvatarPreview';

const chapter1Data = rawChapter1Data as ChapterDialoguesData;
const TYPEWRITER_SPEED_MS = 18;
const TOAST_DURATION_MS = 3200;
const AUTO_ADVANCE_DELAY_MS = 1700;

export function DialogueBox() {
  const activeScriptId = useGameStore((s) => s.activeScriptId);
  const activeDialogueNpcId = useGameStore((s) => s.activeDialogueNpcId);
  const playerProfile = useGameStore((s) => s.playerProfile);
  const dialogueHistory = useGameStore((s) => s.dialogueHistory);

  const applyDialogueEffects = useGameStore((s) => s.applyDialogueEffects);
  const closeDialogue = useGameStore((s) => s.closeDialogue);
  const closeVNScript = useGameStore((s) => s.closeVNScript);
  const finishOpeningCinematic = useGameStore((s) => s.finishOpeningCinematic);
  const setStarterDecor = useGameStore((s) => s.setStarterDecor);
  const setStoryFlag = useGameStore((s) => s.setStoryFlag);
  const completeLevelWithSummary = useGameStore(
    (s) => s.completeLevelWithSummary
  );
  const appendHistory = useGameStore((s) => s.appendHistory);

  const setStageVisual = useVNStageStore((s) => s.setStageVisual);
  const clearStageVisual = useVNStageStore((s) => s.clearStageVisual);

  const [currentLineId, setCurrentLineId] = useState<string | null>(null);
  const [displayedChars, setDisplayedChars] = useState(0);
  const [toasts, setToasts] = useState<MetricChangeToast[]>([]);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const activeScript = activeScriptId ? VN_SCRIPTS[activeScriptId] ?? null : null;
  const activeNpcTree = activeDialogueNpcId
    ? chapter1Data.dialogues[activeDialogueNpcId] ?? null
    : null;

  // Initialize starting node whenever script or NPC dialogue changes
  useEffect(() => {
    if (activeScript) {
      setCurrentLineId(activeScript.startLineId);
      setDisplayedChars(0);
      setIsAutoMode(false);
    } else if (activeNpcTree) {
      setCurrentLineId(activeNpcTree.startNodeId);
      setDisplayedChars(0);
      setIsAutoMode(false);
    } else {
      setCurrentLineId(null);
      setDisplayedChars(0);
      setIsAutoMode(false);
      clearStageVisual();
    }
  }, [activeScript, activeNpcTree, clearStageVisual]);

  const scriptLine =
    activeScript && currentLineId
      ? activeScript.lines[currentLineId] ?? null
      : null;
  const npcNode =
    activeNpcTree && currentLineId
      ? activeNpcTree.nodes[currentLineId] ?? null
      : null;

  const fullText = scriptLine?.text ?? npcNode?.text ?? '';
  const speakerName = scriptLine?.speakerName ?? npcNode?.speakerName ?? '';
  const speakerRole = scriptLine?.speakerRole ?? npcNode?.speakerRole ?? '';
  const isTyping = displayedChars < fullText.length;

  // Sync VNStage background & character busts reactively
  useEffect(() => {
    if (scriptLine && activeScript) {
      // Untuk Look Around & Unpack Box di apartment, biarkan mengikuti waktu siang/malam saat ini
      const keepCurrentRoomTimeBg =
        activeScript.id === 'l1_look_around' ||
        activeScript.id === 'l1_unpack_box';

      setStageVisual({
        backgroundOverride: keepCurrentRoomTimeBg
          ? null
          : scriptLine.backgroundId ?? activeScript.defaultBackgroundId,
        actors: scriptLine.actors ?? [],
        activeSpeakerId: scriptLine.activeSpeakerId ?? 'narrator',
      });
      return;
    }

    if (npcNode && activeDialogueNpcId) {
      const hasChoices = Boolean(npcNode.choices && npcNode.choices.length > 0);
      const isClosing = !npcNode.nextNodeId && !hasChoices;
      const expression: CharacterExpression = hasChoices
        ? 'thinking'
        : isClosing
          ? 'smile'
          : 'neutral';

      const actors: StageActor[] =
        activeDialogueNpcId === 'first_demo'
          ? [
              {
                characterId: 'olivia_chen',
                expression: npcNode.speakerName.includes('Olivia')
                  ? expression
                  : 'smile',
                slot: 'left',
              },
              {
                characterId: 'sarah_williams',
                expression: npcNode.speakerName.includes('Sarah')
                  ? expression
                  : 'smile',
                slot: 'right',
              },
            ]
          : [
              {
                characterId: activeDialogueNpcId,
                expression,
                slot: 'center',
              },
            ];

      setStageVisual({
        backgroundOverride: null,
        actors,
        activeSpeakerId:
          activeDialogueNpcId === 'first_demo'
            ? npcNode.speakerName.includes('Sarah')
              ? 'sarah_williams'
              : 'olivia_chen'
            : activeDialogueNpcId,
      });
      return;
    }

    clearStageVisual();
  }, [
    scriptLine,
    activeScript,
    npcNode,
    activeDialogueNpcId,
    setStageVisual,
    clearStageVisual,
  ]);

  // Append line to History Log when displayed
  useEffect(() => {
    if (fullText && speakerName) {
      appendHistory({
        speakerName,
        speakerRole: speakerRole || undefined,
        text: fullText,
      });
    }
  }, [fullText, speakerName, speakerRole, appendHistory]);

  // Typewriter effect (tanpa suara blip)
  useEffect(() => {
    if (!fullText || displayedChars >= fullText.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDisplayedChars((c) => Math.min(c + 1, fullText.length));
    }, TYPEWRITER_SPEED_MS);
    return () => window.clearTimeout(timer);
  }, [fullText, displayedChars]);

  const pushMetricToasts = useCallback(
    (metrics?: Partial<Record<PMMetricKey, number>>) => {
      if (!metrics) return;
      const entries = Object.entries(metrics).filter(
        ([, delta]) => typeof delta === 'number' && delta !== 0
      ) as [PMMetricKey, number][];
      if (entries.length === 0) return;

      const batchId = Date.now();
      const newToasts: MetricChangeToast[] = entries.map(
        ([metricKey, delta], idx) => ({
          id: `${batchId}-${metricKey}-${idx}`,
          metricKey,
          delta,
        })
      );
      setToasts((prev) => [...prev, ...newToasts]);
      window.setTimeout(() => {
        const removeIds = new Set(newToasts.map((t) => t.id));
        setToasts((prev) => prev.filter((t) => !removeIds.has(t.id)));
      }, TOAST_DURATION_MS);
    },
    []
  );

  const finishCurrentScript = useCallback(() => {
    if (!activeScript) {
      closeVNScript();
      return;
    }

    if (activeScript.levelCompleteReward) {
      completeLevelWithSummary(
        activeScript.levelCompleteReward,
        activeScript.onCompleteFlag
      );
      return;
    }

    if (activeScript.onCompleteFlag) {
      setStoryFlag(activeScript.onCompleteFlag, true);
    }
    closeVNScript();
  }, [
    activeScript,
    closeVNScript,
    completeLevelWithSummary,
    setStoryFlag,
  ]);

  const handleContinue = useCallback(() => {
    if (isTyping) {
      setDisplayedChars(fullText.length);
      return;
    }

    if (scriptLine && activeScript) {
      if (scriptLine.effects) {
        applyDialogueEffects(scriptLine.effects);
        pushMetricToasts(scriptLine.effects.metrics);
      }
      if (scriptLine.nextLineId && activeScript.lines[scriptLine.nextLineId]) {
        setCurrentLineId(scriptLine.nextLineId);
        setDisplayedChars(0);
      } else {
        finishCurrentScript();
      }
      return;
    }

    if (npcNode && activeNpcTree) {
      if (npcNode.nextNodeId && activeNpcTree.nodes[npcNode.nextNodeId]) {
        setCurrentLineId(npcNode.nextNodeId);
        setDisplayedChars(0);
      } else {
        closeDialogue();
      }
    }
  }, [
    isTyping,
    fullText.length,
    scriptLine,
    activeScript,
    npcNode,
    activeNpcTree,
    applyDialogueEffects,
    pushMetricToasts,
    finishCurrentScript,
    closeDialogue,
  ]);

  // Auto-advance timer when Auto mode is enabled & no choices pending
  const hasActiveChoices = Boolean(
    (scriptLine?.choices && scriptLine.choices.length > 0) ||
      (npcNode?.choices && npcNode.choices.length > 0)
  );

  useEffect(() => {
    if (!isAutoMode || isTyping || hasActiveChoices || !fullText || showHistory) {
      return;
    }
    const timer = window.setTimeout(() => {
      handleContinue();
    }, AUTO_ADVANCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [
    isAutoMode,
    isTyping,
    hasActiveChoices,
    fullText,
    showHistory,
    handleContinue,
  ]);

  const handleSkip = () => {
    if (isTyping) {
      setDisplayedChars(fullText.length);
      return;
    }

    if (scriptLine && activeScript) {
      let cursor = scriptLine;
      let steps = 0;
      while (
        cursor &&
        (!cursor.choices || cursor.choices.length === 0) &&
        cursor.nextLineId &&
        activeScript.lines[cursor.nextLineId] &&
        steps < 20
      ) {
        if (cursor.effects) {
          applyDialogueEffects(cursor.effects);
        }
        cursor = activeScript.lines[cursor.nextLineId];
        steps += 1;
      }

      if (cursor && cursor.id !== scriptLine.id) {
        setCurrentLineId(cursor.id);
        setDisplayedChars(cursor.text.length);
      } else if (!cursor.choices || cursor.choices.length === 0) {
        finishCurrentScript();
      }
      return;
    }

    if (npcNode && activeNpcTree) {
      let cursor = npcNode;
      let steps = 0;
      while (
        cursor &&
        (!cursor.choices || cursor.choices.length === 0) &&
        cursor.nextNodeId &&
        activeNpcTree.nodes[cursor.nextNodeId] &&
        steps < 20
      ) {
        cursor = activeNpcTree.nodes[cursor.nextNodeId];
        steps += 1;
      }
      if (cursor && cursor.id !== npcNode.id) {
        setCurrentLineId(cursor.id);
        setDisplayedChars(cursor.text.length);
      } else if (!cursor.choices || cursor.choices.length === 0) {
        closeDialogue();
      }
    }
  };

  const handleScriptChoice = (choice: VNScriptChoice) => {
    if (choice.starterDecor) {
      setStarterDecor(choice.starterDecor);
    }
    if (choice.effects) {
      applyDialogueEffects(choice.effects);
      pushMetricToasts(choice.effects.metrics);
    }

    if (activeScript?.id === 'opening_cinematic') {
      finishOpeningCinematic(choice.introMindset ?? 'determined');
      return;
    }

    if (choice.nextLineId && activeScript?.lines[choice.nextLineId]) {
      setCurrentLineId(choice.nextLineId);
      setDisplayedChars(0);
    } else {
      finishCurrentScript();
    }
  };

  const handleNpcChoice = (choice: DialogueChoice) => {
    if (choice.effects) {
      applyDialogueEffects(choice.effects);
      pushMetricToasts(choice.effects.metrics);
    }
    if (choice.nextNodeId && activeNpcTree?.nodes[choice.nextNodeId]) {
      setCurrentLineId(choice.nextNodeId);
      setDisplayedChars(0);
    } else {
      closeDialogue();
    }
  };

  const isVisible = Boolean(scriptLine || npcNode);

  return (
    <>
      {/* Toast halus perubahan metrik PM */}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed right-4 top-24 z-40 flex flex-col items-end gap-1.5">
          {toasts.map((toast) => {
            const isPositive = toast.delta > 0;
            return (
              <div
                key={toast.id}
                className={`border-2 px-3 py-1 text-xs font-extrabold shadow-[3px_3px_0px_#55505D] ${
                  isPositive
                    ? 'border-[#7252A5] bg-[#FFF5E8] text-[#7252A5]'
                    : 'border-[#A77E62] bg-[#E8B8C6] text-[#55505D]'
                }`}
              >
                {isPositive ? `+${toast.delta}` : toast.delta}{' '}
                {PM_METRIC_LABELS[toast.metricKey]}
              </div>
            );
          })}
        </div>
      )}

      {/* History Log Overlay */}
      {showHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241E30]/75 p-4"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="pixel-panel flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#7252A5] px-4 py-3 text-[#FFF5E8]">
              <h3 className="text-sm font-extrabold tracking-wide uppercase">
                📜 Dialogue History Log
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="cursor-pointer border border-[#FFF5E8]/40 px-2 py-0.5 text-xs font-bold hover:bg-[#E8B8C6] hover:text-[#55505D]"
              >
                Tutup ×
              </button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {dialogueHistory.length === 0 ? (
                <p className="text-xs text-[#55505D]/65">
                  Belum ada riwayat percakapan.
                </p>
              ) : (
                dialogueHistory.map((item) => (
                  <div
                    key={item.id}
                    className="border-2 border-[#E8DDF3] bg-white/90 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#7252A5]">
                        {item.speakerName}
                      </span>
                      {item.speakerRole && (
                        <span className="bg-[#E8DDF3] px-1.5 py-0.5 text-[10px] font-bold text-[#55505D]">
                          {item.speakerRole}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#55505D]">
                      {item.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Kotak Dialog Visual Novel (Gaya Full Pixel Art) */}
      {isVisible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-5">
          <div className="pixel-panel pointer-events-auto w-full max-w-4xl p-4 sm:p-5">
            {/* Header Bar: Speaker Name + VN Controls (Auto / Skip / History) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#E8DDF3] pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border-2 border-[#55505D] bg-[#7252A5] px-3 py-0.5 text-xs font-black text-[#FFF5E8] sm:text-sm">
                  {speakerName}
                </span>
                {speakerRole && (
                  <span className="border border-[#7252A5]/40 bg-[#E8DDF3] px-2 py-0.5 text-[11px] font-bold text-[#7252A5]">
                    {speakerRole}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsAutoMode((v) => !v)}
                  className={`cursor-pointer border-2 border-[#55505D] px-2.5 py-0.5 text-[11px] font-extrabold transition-colors ${
                    isAutoMode
                      ? 'bg-[#7252A5] text-[#FFF5E8]'
                      : 'bg-[#FFF5E8] text-[#55505D] hover:bg-[#E8DDF3]'
                  }`}
                >
                  {isAutoMode ? 'Auto: ON' : 'Auto'}
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="cursor-pointer border-2 border-[#55505D] bg-[#FFF5E8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#55505D] hover:bg-[#E8B8C6]"
                >
                  Skip »
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistory(true)}
                  className="cursor-pointer border-2 border-[#55505D] bg-[#FFF5E8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#55505D] hover:bg-[#A8C5D5]/50"
                >
                  History
                </button>
              </div>
            </div>

            {/* Teks Dialog */}
            <div
              onClick={() => {
                if (isTyping) setDisplayedChars(fullText.length);
              }}
              className="mt-2.5 min-h-[4.25rem] cursor-pointer border-2 border-[#E8DDF3] bg-white/80 px-4 py-3 text-sm leading-relaxed font-medium text-[#55505D] sm:text-[15px]"
              title={isTyping ? 'Klik untuk menampilkan seluruh teks' : undefined}
            >
              {fullText.slice(0, displayedChars)}
              {isTyping && (
                <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-[#7252A5] align-middle" />
              )}
            </div>

            {/* Pilihan Jawaban atau Tombol Lanjut */}
            <div className="mt-3">
              {!isTyping && scriptLine?.choices && scriptLine.choices.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#7252A5]">
                    <PlayerAvatarPreview profile={playerProfile} size="sm" />
                    <span>Pilihan {playerProfile.name}:</span>
                  </div>
                  {scriptLine.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleScriptChoice(choice)}
                      className="pixel-btn group flex w-full cursor-pointer items-start gap-2.5 bg-white px-3.5 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#7252A5] hover:text-[#FFF5E8] sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-[#55505D] bg-[#E8B8C6] text-[10px] font-black text-[#55505D] group-hover:bg-[#FFF5E8]">
                        {idx + 1}
                      </span>
                      <span>{choice.label}</span>
                    </button>
                  ))}
                </div>
              ) : !isTyping && npcNode?.choices && npcNode.choices.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#7252A5]">
                    <PlayerAvatarPreview profile={playerProfile} size="sm" />
                    <span>Respon {playerProfile.name}:</span>
                  </div>
                  {npcNode.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleNpcChoice(choice)}
                      className="pixel-btn group flex w-full cursor-pointer items-start gap-2.5 bg-white px-3.5 py-2 text-left text-xs font-bold text-[#55505D] hover:bg-[#7252A5] hover:text-[#FFF5E8] sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-[#55505D] bg-[#E8B8C6] text-[10px] font-black text-[#55505D] group-hover:bg-[#FFF5E8]">
                        {idx + 1}
                      </span>
                      <span>{choice.label}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#55505D]/60">
                    {isTyping
                      ? 'Klik teks untuk mempercepat...'
                      : isAutoMode
                        ? 'Auto-advance aktif...'
                        : 'Klik Lanjut untuk meneruskan'}
                  </span>
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="pixel-btn cursor-pointer bg-[#7252A5] px-5 py-1.5 text-xs font-extrabold text-[#FFF5E8] hover:bg-[#5D4189] sm:text-sm"
                  >
                    {isTyping
                      ? 'Lewati'
                      : (scriptLine?.nextLineId ?? npcNode?.nextNodeId)
                        ? 'Lanjut →'
                        : 'Selesai'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
