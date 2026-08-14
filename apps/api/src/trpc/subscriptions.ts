import { observable } from '@trpc/server/observable';
import { protectedProcedure, router } from './init.js';
import { pubClient } from '../websockets/server.js';
import { z } from 'zod';
import { BasketballState } from '@vibesyrc/shared';

function fromSocketEvent<T>(eventName: string, filter?: (payload: T) => boolean) {
  return observable<T>((emit) => {
    const handler = (payload: T) => { if (!filter || filter(payload)) emit.next(payload); };
    pubClient.on(eventName, handler);
    return () => pubClient.off(eventName, handler);
  });
}

export const subscriptionRouter = router({
  messageUpdates: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .subscription(({ input }) =>
      fromSocketEvent<any>('message:new', (p) => p.groupId === input.groupId)
    ),

  reactionUpdates: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .subscription(({ input }) =>
      fromSocketEvent<any>('reaction:new', (p) => p.groupId === input.groupId)
    ),

  presenceUpdates: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .subscription(({ input }) =>
      fromSocketEvent<any>('presence:update', (p) => p.groupId === input.groupId)
    ),

  basketballState: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .subscription(({ input }) =>
      fromSocketEvent<BasketballState>('basketball:state', (p) => true)
    ),

  queueUpdates: protectedProcedure
    .input(z.object({ groupId: z.string().uuid() }))
    .subscription(({ input }) =>
      fromSocketEvent<any>('queue:updated', (p) => p.groupId === input.groupId)
    ),

  leaderboardUpdates: protectedProcedure
    .subscription(() =>
      observable<any>((emit) => {
        const listener = (msg: string) => { try { emit.next(JSON.parse(msg)); } catch {} };
        pubClient.subscribe('voice:events');
        pubClient.on('message', listener);
        return () => { pubClient.off('message', listener); pubClient.unsubscribe('voice:events'); };
      })
    ),
});