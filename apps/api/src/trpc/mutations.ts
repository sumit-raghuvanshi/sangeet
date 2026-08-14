import { z } from 'zod';
import { protectedProcedure, router } from './init.js';
import { prisma } from '../lib/prisma.js';
import { MessageType } from '@vibesyrc/shared/constants';
import { pubClient } from '../websockets/server.js';
import { env } from '../lib/env.js';
import { createPresignedPutUrl } from '../services/r2.js';
import { enqueueTrack, voteTrack, removeTrack, popNextTrack } from '../services/queueRedis.js';
import { storeSubmission, incrLeaderboard } from '../services/voiceRedis.js';

async function broadcast(channel: string, payload: unknown) {
  await pubClient.publish(channel, JSON.stringify(payload));
}

export const mutationRouter = router({
  sendMessage: protectedProcedure
    .input(z.object({
      groupId: z.string().uuid(),
      content: z.string().max(4000).optional(),
      type: z.nativeEnum(MessageType).default(MessageType.text),
      metadata: z.record(z.unknown()).optional(),
      replyToId: z.string().uuid().optional(),
      mediaType: z.enum(['image', 'audio']).optional(),
      mediaUrl: z.string().url().optional(),
      mediaKey: z.string().optional(),
      aspectRatio: z.number().positive().optional(),
      durationMs: z.number().int().positive().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const msg = await prisma.message.create({
        data: {
          groupId: input.groupId, userId: ctx.userId, content: input.content ?? '',
          type: input.type, metadata: input.metadata ?? {}, replyToId: input.replyToId,
          mediaType: input.mediaType, mediaUrl: input.mediaUrl, mediaKey: input.mediaKey,
          aspectRatio: input.aspectRatio, durationMs: input.durationMs,
        },
        include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
      });
      const payload = {
        id: msg.id, groupId: msg.groupId, userId: msg.userId,
        username: msg.user.username, displayName: msg.user.displayName,
        avatarUrl: msg.user.avatarUrl, content: msg.content, type: msg.type,
        metadata: msg.metadata, replyToId: msg.replyToId,
        mediaType: msg.mediaType, mediaUrl: msg.mediaUrl, mediaKey: msg.mediaKey,
        aspectRatio: msg.aspectRatio, durationMs: msg.durationMs,
        createdAt: msg.createdAt.toISOString(),
      };
      await broadcast(`msg:events:${input.groupId}`, payload);
      return payload;
    }),

  addReaction: protectedProcedure
    .input(z.object({ messageId: z.string().uuid(), groupId: z.string().uuid(), emoji: z.string().min(1).max(8) }))
    .mutation(async ({ input, ctx }) => {
      const reaction = await prisma.messageReaction.upsert({
        where: { messageId_userId_emoji: { messageId: input.messageId, userId: ctx.userId, emoji: input.emoji } },
        create: { messageId: input.messageId, userId: ctx.userId, emoji: input.emoji },
        update: {},
      });
      const agg = await prisma.messageReaction.groupBy({ by: ['emoji'], where: { messageId: input.messageId }, _count: { emoji: true } });
      const counts = Object.fromEntries(agg.map(a => [a.emoji, a._count.emoji]));
      await broadcast(`msg:events:${input.groupId}`, { type: 'reaction', messageId: input.messageId, groupId: input.groupId, counts, actorId: ctx.userId, emoji: input.emoji, added: true });
      return { messageId: input.messageId, counts };
    }),

  replyToMessage: protectedProcedure
    .input(z.object({ groupId: z.string().uuid(), content: z.string().min(1).max(4000), replyToId: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const msg = await prisma.message.create({
        data: { groupId: input.groupId, userId: ctx.userId, content: input.content, type: MessageType.text, metadata: {}, replyToId: input.replyToId },
        include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
      });
      const payload = { id: msg.id, groupId: msg.groupId, userId: msg.userId, username: msg.user.username, displayName: msg.user.displayName, avatarUrl: msg.user.avatarUrl, content: msg.content, type: msg.type, metadata: msg.metadata, replyToId: msg.replyToId, createdAt: msg.createdAt.toISOString() };
      await broadcast(`msg:events:${input.groupId}`, payload);
      return payload;
    }),

  getUploadUrl: protectedProcedure
    .input(z.object({ fileName: z.string().min(1).max(200), contentType: z.string().regex(/^(image\/|audio\/)/), maxSizeMb: z.number().int().positive().max(25).default(10) }))
    .mutation(async ({ input, ctx }) => {
      const { url, key } = await createPresignedPutUrl(ctx.userId, input.fileName, input.contentType);
      const publicUrl = `${env.R2_PUBLIC_BASE_URL}/${key}`;
      return { putUrl: url, publicUrl, key };
    }),

  addTrackToQueue: protectedProcedure
    .input(z.object({ groupId: z.string().uuid(), track: z.object({ trackId: z.string(), title: z.string(), artist: z.string(), artworkUrl: z.string().url(), durationMs: z.number().int().positive() }) }))
    .mutation(async ({ input, ctx }) => {
      const mem = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: input.groupId, userId: ctx.userId } } });
      if (!mem) throw new Error('FORBIDDEN');
      await enqueueTrack(input.groupId, { ...input.track, addedBy: ctx.userId, addedAt: Date.now(), score: 0 });
      return { ok: true };
    }),

  voteTrack: protectedProcedure
    .input(z.object({ groupId: z.string().uuid(), trackId: z.string(), direction: z.enum(['up', 'down']) }))
    .mutation(async ({ input, ctx }) => { await voteTrack(input.groupId, input.trackId, ctx.userId, input.direction); return { ok: true }; }),

  removeTrack: protectedProcedure
    .input(z.object({ groupId: z.string().uuid(), trackId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const mem = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: input.groupId, userId: ctx.userId } } });
      if (!mem || !['owner', 'admin', 'moderator'].includes(mem.role)) throw new Error('FORBIDDEN');
      await removeTrack(input.groupId, input.trackId);
      return { ok: true };
    }),

  advanceQueue: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .mutation(async ({ input }) => { const next = await popNextTrack(input.groupId); return { track: next }; }),

  uploadVoiceClip: protectedProcedure
    .input(z.object({ fileName: z.string(), contentType: z.string().regex(/^audio\//), title: z.string().min(1).max(120), genre: z.string().max(40).optional() }))
    .mutation(async ({ input, ctx }) => {
      const { putUrl, publicUrl, key } = await createPresignedPutUrl(ctx.userId, input.fileName, input.contentType);
      return { putUrl, publicUrl, key };
    }),

  finalizeVoiceUpload: protectedProcedure
    .input(z.object({ key: z.string(), publicUrl: z.string().url(), durationMs: z.number().int().positive(), title: z.string(), genre: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const sub = await prisma.voiceSubmission.create({
        data: { userId: ctx.userId, audioUrl: input.publicUrl, durationMs: input.durationMs, title: input.title, genre: input.genre },
        include: { user: { select: { username: true, avatarUrl: true } } },
      });
      const full = { id: sub.id, userId: sub.userId, username: sub.user.username, avatarUrl: sub.user.avatarUrl, audioUrl: sub.audioUrl, durationMs: sub.durationMs, title: sub.title, genre: sub.genre, upvotesCount: 0, createdAt: sub.createdAt.toISOString() };
      await storeSubmission(full);
      await incrLeaderboard(sub.userId, sub.user.username, sub.user.avatarUrl, 0);
      await broadcast('voice:new', full);
      return full;
    }),

  voteVoiceClip: protectedProcedure
    .input(z.object({ submissionId: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.voiceSubmission.update({ where: { id: input.submissionId }, data: { upvotesCount: { increment: 1 } } });
      const subRaw = await import('../services/voiceRedis.js').then(m => m.pubClient.hget('voice:submissions', input.submissionId));
      if (!subRaw) throw new Error('SUB_NOT_FOUND');
      const sub = JSON.parse(subRaw);
      await incrLeaderboard(sub.userId, sub.username, sub.avatarUrl, 1);
      const updated = await prisma.voiceSubmission.findUnique({ where: { id: input.submissionId }, select: { upvotesCount: true } });
      return { upvotesCount: updated!.upvotesCount };
    }),
});