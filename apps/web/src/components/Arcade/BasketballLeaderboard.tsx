'use client';
import { memo, useState, useEffect, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { clsx } from 'clsx';

interface PlayerState {
  score: number;
}

interface BasketballState {
  players: Record<string, PlayerState>;
}

export const BasketballLeaderboard = memo(function BasketballLeaderboard({ roomId, myUserId }: { roomId: string; myUserId: string }) {
  const { getSnapshot } = useBasketballGame(roomId);
  const [, tick] = useState(0);

  useEffect(() => {
    const unsub = trpc.subscription.basketballState.subscribe({ roomId }, { onData: () => tick((n: number) => n + 1) });
    return () => unsub();
  }, [roomId, tick]);

  const state = getSnapshot();
  if (!state) return null;

  const rows = Object.entries(state.players)
    .map(([uid, p]) => ({ uid, score: p.score }))
    .sort((a, b) => b.score - a.score);

  return (
    <aside className={clsx('w-48 p-3 rounded-xl', 'bg-gray-950/80 backdrop-blur-xl border border-white/10', 'text-white retro-font')}>
      <h3 className="mb-2 text-center text-[11px] tracking-wider">LEADERBOARD</h3>
      <ol className="space-y-1">
        {rows.map(({ uid, score }, i) => (
          <li key={uid} className={clsx('flex justify-between px-2 py-1 rounded', uid === myUserId && 'bg-purple-600/30 ring-1 ring-purple-400')}>
            <span className="text-[10px]">{i + 1}. {uid.slice(0,5)}</span>
            <span className="font-mono text-[12px]">{score}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
});

function useBasketballGame(roomId: string) {
  const stateRef = { current: null as BasketballState | null };
  const [, force] = useState(0);

  useEffect(() => {
    trpc.subscription.basketballState.useSubscription({ roomId }, { 
      onData: (s: BasketballState) => { stateRef.current = s; force((n: number) => n + 1); }, 
      enabled: !!roomId 
    });
  }, [roomId]);

  const getSnapshot = useCallback(() => stateRef.current, []);
  return { getSnapshot };
}