export type VenueId = 'taman' | 'mall' | 'lapangan';

export type AuraStatus = 'open' | 'activity' | 'vibing';

export type HairStyle = 'bob' | 'spiky' | 'ponytail' | 'curly' | 'wavy' | 'fade';

export type AccessoryType = 'none' | 'glasses' | 'headphones' | 'cap' | 'beanie';

export type MiniGameType = 'toss' | 'trivia' | 'hunt';

export interface AvatarAppearance {
  skinTone: string;
  hairColor: string;
  hairStyle: HairStyle;
  outfitColor: string;
  accentColor: string;
  pantsColor: string;
  accessory: AccessoryType;
}

export interface PlayerProfile {
  nickname: string;
  age: number;
  bio: string;
  interests: string[];
  aura: AuraStatus;
  appearance: AvatarAppearance;
  createdAt: number;
}

export interface VenueTrivia {
  id: string;
  question: string;
  options: string[];
  hint: string;
  funFact: string;
}

export interface VenueVoucher {
  id: string;
  tenant: string;
  title: string;
  code: string;
  discount: string;
  expiresIn: string;
  accentColor: string;
}

export interface MeetingLandmark {
  id: string;
  name: string;
  description: string;
  coordinatesLabel: string;
}

export interface VenueConfig {
  id: VenueId;
  name: string;
  zoneLabel: string;
  subtitle: string;
  locationLabel: string;
  description: string;
  accentColor: string;
  secondaryColor: string;
  glowColor: string;
  bgGradient: [string, string];
  fogColor: string;
  groundColor: string;
  ambientLight: number;
  particleType: 'fireflies' | 'bokeh' | 'sparks';
  throwableLabel: string;
  throwableEmoji: string;
  huntObjectName: string;
  huntObjectColor: string;
  trivia: VenueTrivia[];
  voucherPool: VenueVoucher[];
  landmarks: MeetingLandmark[];
  activeUsersCount: number;
}

export interface NPCProfile {
  id: string;
  venueId: VenueId;
  nickname: string;
  fullName: string;
  age: number;
  roleTag: string;
  aura: AuraStatus;
  interests: string[];
  zoneBadge: string;
  bio: string;
  portraitBg: [string, string];
  appearance: AvatarAppearance;
  /** Randomized world coordinates in meters relative to center (0,0). */
  basePosition: [number, number];
  /** Privacy radius offset in meters (PRD: 5–15 m). */
  privacyOffsetMeters: number;
  /** Apparent distance label range shown before Mutual Check-In. */
  distanceRangeLabel: string;
  /** Preferred trivia option index for compatibility feedback. */
  triviaPickIndex: number;
  /** Natural Indonesian chat replies keyed by trigger. */
  greetingLine: string;
  miniGameReply: Record<MiniGameType, string>;
  chatReplies: string[];
  meetReply: string;
  acceptsThrowChance: number;
}

export interface ChatMessage {
  id: string;
  sender: 'player' | 'npc' | 'system';
  text: string;
  timestamp: number;
}

export interface MatchState {
  npcId: string;
  venueId: VenueId;
  unlocked: boolean;
  miniGamesCompleted: MiniGameType[];
  messages: ChatMessage[];
  /** Count of player messages exchanged (5 unlocks full reveal). */
  playerMessageCount: number;
  /** 0 to 100 progress for Blur-to-Clear photo reveal. */
  revealProgress: number;
  mutualCheckIn: {
    active: boolean;
    landmarkId?: string;
    confirmedAt?: number;
  };
  lastActivityAt: number;
  unreadCount: number;
}

export interface CollectedVoucher extends VenueVoucher {
  venueId: VenueId;
  partnerNickname: string;
  collectedAt: number;
}

export interface SessionKPIs {
  icebreakersSent: number;
  icebreakersAccepted: number;
  sessionStartMs: number;
  venueTimeMs: Record<VenueId, number>;
  mutualCheckIns: number;
  vouchersCount: number;
}

export type SafetyScenario = 'normal' | 'curfew' | 'residential';

export interface ActiveThrowEffect {
  id: string;
  targetNpcId: string;
  emoji: string;
  color: string;
  caught: boolean;
  startedAt: number;
}
