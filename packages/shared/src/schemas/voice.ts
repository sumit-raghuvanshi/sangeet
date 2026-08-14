import { z } from 'zod';

export const VoiceSubmissionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  username: z.string(),
  avatarUrl: z.string().url().nullable(),
  audioUrl: z.string().url(),
  durationMs: z.number().int().positive(),
  title: z.string(),
  genre: z.string().optional(),
  upvotesCount: z.number().int().default(0),
  createdAt: z.string().datetime(),
  hasVoted: z.boolean().optional(),
});
export type VoiceSubmission = z.infer<typeof VoiceSubmissionSchema>;

export const LeaderboardEntrySchema = z.object({
  userId: z.string().uuid(),
  username: z.string(),
  avatarUrl: z.string().url().nullable(),
  totalUpvotes: z.number().int(),
  submissionsCount: z.number().int(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;