import { z } from 'zod';
import { UserStatus } from '../constants/enums.js';
import { LIMITS } from '../constants/limits.js';

export const ToneSignatureSchema = z.object({
  bass: z.number().min(0).max(1),
  energy: z.number().min(0).max(1),
  valence: z.number().min(0).max(1),
  tempo: z.number().positive().optional(),
  danceability: z.number().min(0).max(1).optional(),
  acousticness: z.number().min(0).max(1).optional(),
});
export type ToneSignature = z.infer<typeof ToneSignatureSchema>;

export const MusicProfileSchema = z.object({
  topGenres: z.array(z.string()).max(20).default([]),
  toneSignature: ToneSignatureSchema.optional(),
  favoriteArtists: z.array(z.string()).max(50).default([]),
  recentTracks: z.array(z.object({ id: z.string(), playedAt: z.string().datetime() })).max(100).default([]),
  audioFeaturesAvg: z.object({
    danceability: z.number().min(0).max(1).optional(),
    energy: z.number().min(0).max(1).optional(),
    valence: z.number().min(0).max(1).optional(),
    tempo: z.number().positive().optional(),
    bassHeaviness: z.number().min(0).max(1).optional(),
  }).optional(),
});
export type MusicProfile = z.infer<typeof MusicProfileSchema>;

export const UserPreferencesSchema = z.object({
  theme: z.enum(['dark', 'light', 'system']).default('dark'),
  notifications: z.object({
    match: z.boolean().default(true),
    chat: z.boolean().default(true),
    gameInvite: z.boolean().default(true),
  }).default({}),
  privacy: z.object({
    showListening: z.boolean().default(true),
    allowInvites: z.enum(['everyone', 'friends', 'none']).default('friends'),
  }).default({}),
});
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  clerkId: z.string().min(1),
  username: z.string().min(LIMITS.username.min).max(LIMITS.username.max).regex(LIMITS.username.pattern),
  displayName: z.string().min(LIMITS.displayName.min).max(LIMITS.displayName.max).nullable(),
  bio: z.string().max(LIMITS.bio.max).nullable(),
  avatarUrl: z.string().url().nullable(),
  bannerUrl: z.string().url().nullable(),
  musicProfile: MusicProfileSchema.default({}),
  preferences: UserPreferencesSchema.default({}),
  status: z.nativeEnum(UserStatus).default(UserStatus.offline),
  currentTrackId: z.string().nullable(),
  currentGroupId: z.string().uuid().nullable(),
  lastSeen: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type User = z.infer<typeof UserSchema>;

export const CreateUserInputSchema = UserSchema.omit({
  id: true, createdAt: true, updatedAt: true, lastSeen: true,
}).extend({ clerkId: z.string().min(1) });
export type CreateUserInput = z.infer<typeof CreateUserInputSchema>;

export const UpdateUserProfileSchema = z.object({
  displayName: z.string().min(LIMITS.displayName.min).max(LIMITS.displayName.max).optional(),
  bio: z.string().max(LIMITS.bio.max).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  bannerUrl: z.string().url().optional().nullable(),
  musicProfile: MusicProfileSchema.partial().optional(),
  preferences: UserPreferencesSchema.partial().optional(),
});
export type UpdateUserProfile = z.infer<typeof UpdateUserProfileSchema>;