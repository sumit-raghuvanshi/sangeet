'use client';
import { trpc } from '@/utils/trpc';
import { useState, useEffect } from 'react';
import type { UserStatus } from '@vibesyrc/shared';

export interface PresenceUser {
  userId: string;
  username: string;
  status: UserStatus;
  mood: string;
  updatedAt: Date;
}

export function useGroupPresence(groupId: string) {
  const [presenceMap, setPresenceMap] = useState<Map<string, PresenceUser>>(new Map());

  trpc.subscription.presenceUpdates.useSubscription(
    { groupId },
    {
      onData: (payload: { userId: string; username: string; status: UserStatus; mood: string; updatedAt: string }) => {
        setPresenceMap((prev) => {
          const next = new Map(prev);
          next.set(payload.userId, {
            userId: payload.userId,
            username: payload.username,
            status: payload.status,
            mood: payload.mood,
            updatedAt: new Date(payload.updatedAt),
          });
          return next;
        });
      },
      enabled: !!groupId,
    }
  );

  const get = (userId: string) => presenceMap.get(userId) ?? null;
  return { presenceMap, get };
}