'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { trpc } from '@/utils/trpc';
import { useSocket } from '@/context/SocketContext';
import type { QueueUpdatePayload, QueuedTrack } from '@vibesyrc/shared';

export function useQueue(roomId: string) {
  const socket = useSocket();
  const payloadRef = useRef<QueueUpdatePayload | null>(null);
  const [, force] = useState(0);

  trpc.subscription.queueUpdates.useSubscription(
    { roomId },
    { onData: (d) => { payloadRef.current = d; force(n => n + 1); }, enabled: !!roomId }
  );

  const addTrack = useCallback(async (track: Omit<QueuedTrack,'score'|'voters'|'addedBy'|'addedAt'>) => {
    const optimistic: QueuedTrack = { ...track, addedBy: 'me', addedAt: Date.now(), score: 0, voters: {} };
    if (payloadRef.current) {
      payloadRef.current = { ...payloadRef.current, tracks: [...payloadRef.current.tracks, optimistic] };
      force(n => n + 1);
    }
    await trpc.mutation.addTrackToQueue.mutateAsync({ roomId, track });
  }, [roomId]);

  const vote = useCallback(async (trackId: string, dir: 'up'|'down') => {
    const delta = dir === 'up' ? 1 : -1;
    if (payloadRef.current) {
      payloadRef.current = { ...payloadRef.current, tracks: payloadRef.current.tracks.map(t => t.trackId === trackId ? { ...t, score: t.score + delta } : t) };
      force(n => n + 1);
    }
    await trpc.mutation.voteTrack.mutateAsync({ roomId, trackId, direction: dir });
  }, [roomId]);

  const remove = useCallback(async (trackId: string) => {
    if (payloadRef.current) {
      payloadRef.current = { ...payloadRef.current, tracks: payloadRef.current.tracks.filter(t => t.trackId !== trackId) };
      force(n => n + 1);
    }
    await trpc.mutation.removeTrack.mutateAsync({ roomId, trackId });
  }, [roomId]);

  const getSnapshot = useCallback(() => payloadRef.current, []);
  return { getSnapshot, addTrack, vote, remove };
}