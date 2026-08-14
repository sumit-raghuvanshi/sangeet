'use client';
import { RetroBasketballCanvas } from './RetroBasketballCanvas';
import { BasketballLeaderboard } from './BasketballLeaderboard';
import { clsx } from 'clsx';

interface Props { roomId: string; myUserId: string; }

export function ArcadeCabinet({ roomId, myUserId }: Props) {
  return (
    <div className={clsx('relative flex flex-col items-center gap-4 p-4', 'bg-gray-950/90 backdrop-blur-xl border border-white/10', 'rounded-2xl shadow-2xl max-w-3xl w-full mx-auto', 'retro-font')}>
      <header className="text-center mb-2">
        <h2 className="text-xl tracking-widest text-amber-300">VIBE-SYNC ARCADE</h2>
        <p className="text-[10px] text-gray-400">8-BIT BASKETBALL SHOOT-OUT</p>
      </header>

      <div className="flex gap-4">
        <RetroBasketballCanvas roomId={roomId} myUserId={myUserId} />
        <BasketballLeaderboard roomId={roomId} myUserId={myUserId} />
      </div>

      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyIiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjIiIGZpbGw9IiMwMDAiIG9wYWNpdHk9IjAuMTUiLz48L3N2Zz4=')] opacity-10" />
      </div>
    </div>
  );
}