import type { PMMetricKey } from './game';

export type BacklogPriority = 'must_have' | 'should_have' | 'later_discovery';

export type RequestSource = 'UMKM' | 'Growth' | 'Tech' | 'CS' | 'Stakeholder';

export type ImpactLevel = 'High' | 'Medium' | 'Low';

export type BacklogItemType = 'feature' | 'bugfix' | 'discovery';

export interface BacklogItem {
  id: string;
  title: string;
  description: string;
  source: RequestSource;
  type: BacklogItemType;
  effort: number;
  businessImpact: ImpactLevel;
  recommendedPriority: BacklogPriority;
  rationale: string;
}

export interface CareerCaseRewards {
  xp: number;
  coins: number;
  skillPoints: number;
}

export interface CareerCaseDefinition {
  id: string;
  levelRange: string;
  title: string;
  subtitle: string;
  brief: string;
  sprintCapacity: number;
  timeCostMinutes: number;
  storyFlagOnComplete: string;
  targetLevelOnComplete: number;
  baseRewards: CareerCaseRewards;
  items: BacklogItem[];
}

export interface AcademyCard {
  id: string;
  title: string;
  category: string;
  summary: string;
  keyPrinciples: string[];
  unlockFlags: string[];
}

export interface ChapterTasksData {
  chapter: number;
  cases: CareerCaseDefinition[];
  academyCards: AcademyCard[];
}

export interface CompletedTaskResult {
  caseId: string;
  caseTitle: string;
  score: number;
  grade: 'S' | 'A' | 'B' | 'C';
  usedEffort: number;
  maxEffort: number;
  tradeOffNotes: string[];
  metricDeltas: Partial<Record<PMMetricKey, number>>;
  rewards: CareerCaseRewards;
  completedAtDay: number;
}
