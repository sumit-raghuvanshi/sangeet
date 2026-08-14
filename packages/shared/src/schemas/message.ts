import { z } from 'zod';
import { MessageType } from '../constants/enums.js';
import { LIMITS } from '../constants/limits.js';

export const MessageSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  content: z.string().max(LIMITS.messageContent.max),
  type: z.nativeEnum(MessageType).default(MessageType.text),
  metadata: z.record(z.unknown()).default({}),
  replyToId: z.string().uuid().nullable(),
  isDeleted: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Message = z.infer<typeof MessageSchema>;

export const CreateMessageInputSchema = MessageSchema.omit({
  id: true, createdAt: true, updatedAt: true,
}).extend({
  groupId: z.string().uuid(),
  userId: z.string().uuid().optional(),
});
export type CreateMessageInput = z.infer<typeof CreateMessageInputSchema>;

export const MessageReactionSchema = z.object({
  id: z.string().uuid(),
  messageId: z.string().uuid(),
  userId: z.string().uuid(),
  reactionType: z.string(),
  createdAt: z.date(),
});
export type MessageReaction = z.infer<typeof MessageReactionSchema>;