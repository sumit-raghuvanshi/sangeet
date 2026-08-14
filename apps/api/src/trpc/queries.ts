import { z } from 'zod';
import { protectedProcedure, router } from './init.js';
import { prisma } from '../lib/prisma.js';
import { MemberRole } from '@vibesyrc/shared';

export const queryRouter = router({
  groupMembers: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      const membership = await prisma.groupMember.findUnique({
        where: { groupId_userId: { groupId: input.groupId, userId: ctx.userId } },
        select: { role: true },
      });
      if (!membership) throw new Error('Not a member');

      const members = await prisma.groupMember.findMany({
        where: { groupId: input.groupId },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true, status: true } },
        },
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
      });
      return members.map(m => ({
        userId: m.user.id,
        username: m.user.username,
        displayName: m.user.displayName,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
        status: m.user.status,
      }));
    }),

  groupMessages: protectedProcedure
    .input(z.object({
      groupId: z.string().uuid(),
      cursor: z.string().uuid().optional(),
      limit: z.number().int().positive().max(100).default(50),
    }))
    .query(async ({ input }) => {
      const messages = await prisma.message.findMany({
        where: { groupId: input.groupId },
        orderBy: { createdAt: 'desc' },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
      });
      let nextCursor: string | undefined;
      if (messages.length > input.limit) {
        const next = messages.pop()!;
        nextCursor = next.id;
      }
      return {
        items: messages.map(m => ({
          id: m.id, groupId: m.groupId, userId: m.userId,
          username: m.user.username, displayName: m.user.displayName,
          avatarUrl: m.user.avatarUrl, content: m.content, type: m.type,
          metadata: m.metadata, replyToId: m.replyToId,
          createdAt: m.createdAt.toISOString(),
        })),
        nextCursor,
      };
    }),

  getLeaderboard: protectedProcedure
    .input(z.object({
      period: z.enum(['daily', 'weekly']).default('daily'),
      limit: z.number().int().positive().max(50).default(10),
    }))
    .query(async ({ input }) => {
      const { getTop } = await import('../services/voiceRedis.js');
      const rows = await getTop(input.period, input.limit);
      return rows.map(r => ({ ...r, submissionsCount: 0 }));
    }),
});