import type { PMMetricKey } from './game';
import type { RelationshipDelta } from './relationship';

export type NpcId =
  | 'olivia_chen'
  | 'kevin_park'
  | 'sarah_williams'
  | 'maya_putri'
  | 'daniel_carter'
  | 'nina'
  | 'first_demo';

export type StoryFlagValue = boolean | string | number;

export interface DialogueEffect {
  metrics?: Partial<Record<PMMetricKey, number>>;
  storyFlags?: Record<string, StoryFlagValue>;
  /** Minutes to advance the in-game controlled clock (e.g., 15, 30) */
  advanceTime?: number;
  relationship?: RelationshipDelta;
}

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId?: string | null;
  effects?: DialogueEffect;
}

export interface PortraitPlaceholder {
  initials: string;
  bgColor: string;
  accentColor: string;
}

export interface DialogueNode {
  id: string;
  speakerName: string;
  speakerRole: string;
  text: string;
  choices?: DialogueChoice[];
  nextNodeId?: string | null;
}

export interface NpcDialogueTree {
  npcId: NpcId;
  npcName: string;
  npcRole: string;
  portrait: PortraitPlaceholder;
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
}

export interface ChapterDialoguesData {
  chapter: number;
  dialogues: Partial<Record<NpcId, NpcDialogueTree>>;
}

export interface MetricChangeToast {
  id: string;
  metricKey: PMMetricKey;
  delta: number;
}
