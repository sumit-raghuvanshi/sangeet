import { z } from 'zod';

export const DrawingSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  canvasState: z.unknown().default({}),
  isActive: z.boolean().default(true),
  createdById: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Drawing = z.infer<typeof DrawingSchema>;

export const DrawingStrokeSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  strokeData: z.unknown(),
  sequenceNum: z.number().int(),
  createdAt: z.date(),
});
export type DrawingStroke = z.infer<typeof DrawingStrokeSchema>;