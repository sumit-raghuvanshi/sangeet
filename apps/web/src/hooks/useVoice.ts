'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { trpc } from '@/utils/trpc';
import { useMediaUpload } from './useMediaUpload';
import type { VoiceSubmission, LeaderboardEntry } from '@vibesyrc/shared';

export function useVoiceFeed(roomId: string) {
  const [feed, setFeed] = useState<VoiceSubmission[]>([]);
  const { uploadFile } = useMediaUpload();

  trpc.subscription.voiceUpdates?.useSubscription?.(
    { roomId },
    { onData: (sub) => setFeed((p) => [sub, ...p.slice(0, 49)]), enabled: !!roomId }
  );

  const addClip = useCallback(
    async (file: File, title: string, genre?: string) => {
      const { putUrl, publicUrl, key } = await trpc.mutation.uploadVoiceClip.mutateAsync({
        fileName: file.name,
        contentType: file.type,
        title,
        genre,
      });
      await fetch(putUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      await trpc.mutation.finalizeVoiceUpload.mutateAsync({
        key,
        publicUrl,
        durationMs: 0,
        title,
        genre,
      });
    },
    []
  );

  const vote = useCallback(
    async (submissionId: string) => {
      setFeed((p) => p.map((s) => s.id === submissionId ? { ...s, upvotesCount: s.upvotesCount + 1, hasVoted: true } : s));
      await trpc.mutation.voteVoiceClip.mutateAsync({ submissionId });
    },
    []
  );

  return { feed, addClip, vote };
}

export function useLeaderboard(period: 'daily' | 'weekly' = 'daily') {
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);

  trpc.query.getLeaderboard.useQuery({ period }, { onSuccess: (d) => setBoard(d) });
  trpc.subscription.leaderboardUpdates.useSubscription(
    {},
    { onData: ({ daily, weekly }) => setBoard(period === 'daily' ? daily : weekly), enabled: true }
  );

  return board;
}