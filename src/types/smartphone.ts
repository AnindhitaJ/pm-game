import type { LocationId } from './game';

export type SmartphoneTab =
  | 'katachat'
  | 'contacts'
  | 'shop'
  | 'calendar'
  | 'notes';

export type ChatThreadId =
  | 'hr_kataloka'
  | 'kataloka_team'
  | 'olivia_chen'
  | 'daniel_carter';

export interface MessageUnlockCondition {
  requiredFlags?: string[];
  location?: LocationId;
  minDay?: number;
}

export interface ChatMessageTemplate {
  id: string;
  threadId: ChatThreadId;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  unlockCondition?: MessageUnlockCondition;
}

export interface ChatMessageState {
  id: string;
  threadId: ChatThreadId;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface ChatThreadTemplate {
  id: ChatThreadId;
  title: string;
  subtitle: string;
  isGroup: boolean;
  avatarInitials: string;
  avatarColor: string;
}

export interface CalendarScheduleItem {
  id: string;
  time: string;
  title: string;
  locationLabel: string;
  completedFlag?: string;
}

export interface ChapterMilestoneItem {
  id: string;
  levelRange: string;
  title: string;
  topic: string;
  minLevel: number;
}

export interface KnowledgeCardItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  takeaways: string[];
  unlockFlag?: string;
}

export interface ChapterMessagesData {
  chapter: number;
  threads: ChatThreadTemplate[];
  messages: ChatMessageTemplate[];
  dailySchedule: CalendarScheduleItem[];
  milestones: ChapterMilestoneItem[];
  knowledgeCards: KnowledgeCardItem[];
}
