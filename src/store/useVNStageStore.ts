import { create } from 'zustand';
import type { NpcId } from '../types/dialogue';
import type { SmartphoneTab } from '../types/smartphone';
import type { BackgroundId, StageActor } from '../types/vn';

interface VNStageVisualState {
  backgroundOverride: BackgroundId | null;
  actors: StageActor[];
  activeSpeakerId: NpcId | 'protagonist' | 'narrator' | null;
  requestedSmartphoneTab: SmartphoneTab | null;
  setStageVisual: (payload: {
    backgroundOverride: BackgroundId | null;
    actors: StageActor[];
    activeSpeakerId: NpcId | 'protagonist' | 'narrator' | null;
  }) => void;
  clearStageVisual: () => void;
  requestSmartphoneTab: (tab: SmartphoneTab | null) => void;
}

export const useVNStageStore = create<VNStageVisualState>((set) => ({
  backgroundOverride: null,
  actors: [],
  activeSpeakerId: null,
  requestedSmartphoneTab: null,
  setStageVisual: ({ backgroundOverride, actors, activeSpeakerId }) =>
    set({ backgroundOverride, actors, activeSpeakerId }),
  clearStageVisual: () =>
    set({ backgroundOverride: null, actors: [], activeSpeakerId: null }),
  requestSmartphoneTab: (tab) => set({ requestedSmartphoneTab: tab }),
}));
