'use client';
import { memo } from 'react';
import { CrownIcon, TrophyIcon, MedalIcon, MusicIcon } from 'lucide-react';
import { clsx } from 'clsx';
import type { LeaderboardEntry } from '@vibesyrc/shared';

interface Props { entries: LeaderboardEntry[]; period: 'daily' | 'weekly'; }

const ICONS = [CrownIcon, TrophyIcon, MedalIcon];

export const MusicianRankings = memo(function MusicianRankings({ entries, period }: Props) {
  return (
    <aside className={clsx('w-full max-w-xs p-4 rounded-2xl', 'bg-gray-950/90 backdrop-blur-xl border border-white/10 shadow-xl')}>
      <header className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-white flex items-center gap-2"><MusicIcon className="w-5 h-5 text-purple-400" /> Musician of the {period === 'daily' ? 'Day' : 'Week'}</h3>
        <span className="text-[10px] text-gray-400 uppercase tracking-wider">{period}</span>
      </header>

      <ol className="space-y-2">
        {entries.slice(0, 10).map((e, i) => {
          const RankIcon = ICONS[i];
          return (
            <li key={e.userId} className={clsx('flex items-center gap-3 p-2 rounded-xl', i < 3 && 'bg-gradient-to-r from-amber-600/30 to-orange-600/30 border border-amber-500/40')}>
              {i < 3 && <span className="text-amber-400" aria-hidden="true"><RankIcon className="w-5 h-5" /></span>}
              {i >= 3 && <span className="w-5 text-center text-gray-400 font-mono">{i + 1}.</span>}
              <img src={e.avatarUrl ?? `https://api.dicebear.com/7.x/identicon/svg?seed=${e.userId}`} alt={e.username} className="w-8 h-8 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate text-white">{e.username}</p>
                <p className="text-[10px] text-gray-400">{e.totalUpvotes} clap{e.totalUpvotes !== 1 ? 's' : ''}</p>
              </div>
            </li>
          );
        })}
        {entries.length === 0 && <li className="text-center text-gray-500 py-4">No musicians yet.</li>}
      </ol>
    </aside>
  );
});