import { z } from 'zod';
import { GroupType, GroupVisibility, MemberRole } from '../constants/enums.js';
import { LIMITS } from '../constants/limits.js';
import { ToneSignatureSchema } from './user.js';

export const ToneCriteriaSchema = z.object({
  targetGenres: z.array(z.string()).max(10).default([]),
  bassRange: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]).default([0, 1]),
  energyRange: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]).default([0, 1]),
  valenceRange: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]).optional(),
  minMatchScore: z.number().min(0).max(1).default(0.75),
});
export type ToneCriteria = z.infer<typeof ToneCriteriaSchema>;

export const PlaybackStateSchema = z.object({
  position: z.number().nonnegative().default(0),
  isPlaying: z.boolean().default(false),
  syncedAt: z.string().datetime().optional(),
  trackId: z.string().optional(),
});
export type PlaybackState = z.infer<typeof PlaybackStateSchema>;

export const GroupSchema = z.object({
  id: z.string().uuid(),
  type: z.nativeEnum(GroupType),
  visibility: z.nativeEnum(GroupVisibility).default(GroupVisibility.public),
  name: z.string().min(LIMITS.groupName.min).max(LIMITS.groupName.max),
  slug: z.string().min(LIMITS.groupSlug.min).max(LIMITS.groupSlug.max).regex(LIMITS.groupSlug.pattern).nullable(),
  description: z.string().max(LIMITS.groupDescription.max).nullable(),
  avatarUrl: z.string().url().nullable(),
  bannerUrl: z.string().url().nullable(),
  toneCriteria: ToneCriteriaSchema.nullable(),
  referenceId: z.string().nullable(),
  referenceType: z.enum(['artist', 'genre', 'topic']).nullable(),
  maxMembers: z.number().int().positive().max(LIMITS.maxGroupMembers.max).default(LIMITS.maxGroupMembers.default),
  isNsfw: z.boolean().default(false),
  allowGuests: z.boolean().default(true),
  requireApproval: z.boolean().default(false),
  currentTrackId: z.string().nullable(),
  playbackState: PlaybackStateSchema.nullable(),
  memberCount: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
  createdById: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Group = z.infer<typeof GroupSchema>;

export const CreateGroupInputSchema = GroupSchema.omit({
  id: true, createdAt: true, updatedAt: true, memberCount: true, playbackState: true,
}).extend({
  slug: z.string().min(LIMITS.groupSlug.min).max(LIMITS.groupSlug.max).regex(LIMITS.groupSlug.pattern).optional(),
});
export type CreateGroupInput = z.infer<typeof CreateGroupInputSchema>;

export const GroupMemberSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.nativeEnum(MemberRole).default(MemberRole.member),
  joinedAt: z.date(),
  lastReadAt: z.date(),
  isMuted: z.boolean().default(false),
  notificationsEnabled: z.boolean().default(true),
});
export type GroupMember = z.infer<typeof GroupMemberSchema>;

export const UpdateMemberRoleSchema = z.object({
  role: z.nativeEnum(MemberRole),
});
export type UpdateMemberRole = z.infer<typeof UpdateMemberRoleSchema>;