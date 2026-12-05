import type { NpcId } from './dialogue';

export type RelationshipStage =
  | 'Stranger'
  | 'Acquaintance'
  | 'Friendship'
  | 'Closer Connection'
  | 'Romantic Tension'
  | 'Partner'
  | 'Close Ally';

export interface NpcRelationshipState {
  friendship: number;
  emotionalConnection: number;
  lastHangoutDay: number | null;
  lastTalkDay?: number | null;
}

export interface RelationshipDelta {
  npcId: NpcId;
  friendship?: number;
  emotionalConnection?: number;
}

export interface CharacterProfile {
  id: NpcId;
  name: string;
  role: string;
  personality: string;
  bio: string;
  avatarInitials: string;
  avatarColor: string;
  accentColor: string;
  spriteColors: {
    shirt: string;
    hair: string;
  };
  officePosition: {
    col: number;
    row: number;
  };
  hangoutSpot: string;
}

export interface CharactersData {
  characters: CharacterProfile[];
}

export function getRelationshipStage(
  state: NpcRelationshipState
): RelationshipStage {
  const { friendship, emotionalConnection } = state;

  if (emotionalConnection >= 60 && friendship >= 60) {
    return 'Romantic Tension';
  }
  if (emotionalConnection >= 35 || friendship >= 65) {
    return 'Closer Connection';
  }
  if (friendship >= 35) {
    return 'Friendship';
  }
  if (friendship >= 15) {
    return 'Acquaintance';
  }
  return 'Stranger';
}
