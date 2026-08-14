import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { prisma } from '../lib/prisma.js';
import type { AuthedSocket } from '../websockets/middleware/auth.js';

export interface TRPCContext {
  userId: string;
  username: string;
  prisma: typeof prisma;
  socket?: AuthedSocket;
}

export function createWSContext(socket: AuthedSocket): TRPCContext {
  return {
    userId: socket.userId,
    username: socket.username,
    prisma,
    socket,
  };
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.cause?.['zodError'] ?? null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx });
});