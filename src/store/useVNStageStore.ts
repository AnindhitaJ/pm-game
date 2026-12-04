import { create } from 'zustand';
import type { NpcId } from '../types/dialogue';
import type { BackgroundId, StageActor } from '../types/vn';

interface VNStageVisualState {
  backgroundOverride: BackgroundId | null;
  actors: StageActor[];
  activeSpeakerId: NpcId | 'protagonist' | 'narrator' | null;
  setStageVisual: (payload: {
    backgroundOverride: BackgroundId | null;
    actors: StageActor[];
    activeSpeakerId: NpcId | 'protagonist' | 'narrator' | null;
  }) => void;
  clearStageVisual: () => void;
}

export const useVNStageStore = create<VNStageVisualState>((set) => ({
  backgroundOverride: null,
  actors: [],
  activeSpeakerId: null,
  setStageVisual: ({ backgroundOverride, actors, activeSpeakerId }) =>
    set({ backgroundOverride, actors, activeSpeakerId }),
  clearStageVisual: () =>
    set({ backgroundOverride: null, actors: [], activeSpeakerId: null }),
}));
