import { z } from 'zod';

export const QueuedTrackSchema = z.object({
  trackId: z.string(),
  title: z.string(),
  artist: z.string(),
  artworkUrl: z.string().url(),
  durationMs: z.number().int().positive(),
  addedBy: z.string().uuid(),
  addedAt: z.number().int().positive(),
  score: z.number().int().default(0),
  voters: z.record(z.string().uuid(), z.enum(['up', 'down'])).default({}),
});
export type QueuedTrack = z.infer<typeof QueuedTrackSchema>;

export const QueueUpdatePayloadSchema = z.object({
  roomId: z.string().uuid(),
  tracks: z.array(QueuedTrackSchema),
  nowPlaying: QueuedTrackSchema.nullable(),
});
export type QueueUpdatePayload = z.infer<typeof QueueUpdatePayloadSchema>;