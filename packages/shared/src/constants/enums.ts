export const UserStatus = {
  offline: 'offline',
  online: 'online',
  listening: 'listening',
  in_group: 'in_group',
  gaming: 'gaming',
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export const GroupType = {
  tone_matched: 'tone_matched',
  private: 'private',
  fanbase: 'fanbase',
  roots_trails: 'roots_trails',
} as const;
export type GroupType = (typeof GroupType)[keyof typeof GroupType];

export const GroupVisibility = {
  public: 'public',
  unlisted: 'unlisted',
  private: 'private',
} as const;
export type GroupVisibility = (typeof GroupVisibility)[keyof typeof GroupVisibility];

export const MemberRole = {
  owner: 'owner',
  admin: 'admin',
  moderator: 'moderator',
  member: 'member',
  guest: 'guest',
} as const;
export type MemberRole = (typeof MemberRole)[keyof typeof MemberRole];

export const MatchmakingStatus = {
  waiting: 'waiting',
  matched: 'matched',
  expired: 'expired',
  cancelled: 'cancelled',
} as const;
export type MatchmakingStatus = (typeof MatchmakingStatus)[keyof typeof MatchmakingStatus];

export const GameType = {
  basketball_8bit: 'basketball_8bit',
  snake: 'snake',
  trivia_multiplayer: 'trivia_multiplayer',
} as const;
export type GameType = (typeof GameType)[keyof typeof GameType];

export const GameSessionStatus = {
  waiting: 'waiting',
  active: 'active',
  paused: 'paused',
  finished: 'finished',
} as const;
export type GameSessionStatus = (typeof GameSessionStatus)[keyof typeof GameSessionStatus];

export const MessageType = {
  text: 'text',
  reaction: 'reaction',
  soundboard: 'soundboard',
  meme: 'meme',
  system: 'system',
  drawing: 'drawing',
} as const;
export type MessageType = (typeof MessageType)[keyof typeof MessageType];

export const NotificationType = {
  match_found: 'match_found',
  group_invite: 'group_invite',
  game_invite: 'game_invite',
  mention: 'mention',
  reaction: 'reaction',
  friend_request: 'friend_request',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];