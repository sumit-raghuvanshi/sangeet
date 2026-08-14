'use client';
import { memo, useRef, useState, useEffect } from 'react';
import { Volume2Icon, HeartIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { formatMs } from '@/utils/formatMs';
import type { VoiceSubmission } from '@vibesyrc/shared';

interface Props { submissions: VoiceSubmission[]; onVote: (id: string) => void; }

const ClipCard = memo(function ClipCard({ clip, onVote }: { clip: VoiceSubmission; onVote: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(clip.durationMs);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.src = clip.audioUrl;
    a.onloadedmetadata = () => setDuration(Math.round(a.duration * 1000));
    a.ontimeupdate = () => setProgress((a.currentTime / (a.duration || 1)) * 100);
    a.onended = () => setPlaying(false);
  }, [clip.audioUrl]);

  const toggle = () => { const a = audioRef.current!; playing ? a.pause() : a.play(); setPlaying(!playing); };
  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => { const a = audioRef.current!; a.currentTime = (Number(e.target.value) / 100) * (a.duration || 0); };

  return (
    <div className={clsx('relative p-4 rounded-2xl', 'bg-gray-900/70 backdrop-blur-sm border border-white/10', 'transition hover:border-purple-500/40')}>
      <div className="flex items-center gap-3 mb-2">
        <img src={clip.avatarUrl ?? `https://api.dicebear.com/7.x/identicon/svg?seed=${clip.userId}`} alt={clip.username} className="w-10 h-10 rounded-full" />
        <div>
          <p className="font-medium text-white">{clip.title}</p>
          <p className="text-[11px] text-gray-400 truncate">{clip.username} • {clip.genre ?? '—'}</p>
        </div>
        <span className="ml-auto text-[10px] text-gray-500">{formatMs(duration)}</span>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={toggle} className="p-1 text-white hover:text-purple-300"> <Volume2Icon className="w-5 h-5" /> </button>
        <input type="range" min={0} max={100} value={progress} onChange={onSeek} className="flex-1 h-1 bg-gray-800 rounded appearance-none accent-purple-500 cursor-pointer" />
        <span className="text-[10px] text-gray-400 w-14 text-right">{formatMs(Math.round(progress / 100 * duration))}</span>
      </div>

      <audio ref={audioRef} preload="metadata" style={{ display: 'none' }} />

      <button onClick={onVote} disabled={clip.hasVoted} className={clsx('mt-3 w-full py-1.5 rounded-full text-sm font-medium transition', clip.hasVoted ? 'bg-green-600/20 text-green-400 cursor-not-allowed' : 'bg-gray-800 hover:bg-purple-600/30 text-white')}>
        <HeartIcon className="inline w-4 h-4 mr-1" />
        Clap  ({clip.upvotesCount})
      </button>

      <p className="mt-2 text-[10px] text-gray-500 text-right">Posted {new Date(clip.createdAt).toLocaleDateString()}</p>
    </div>
  );
});

export const VoiceShowcaseFeed = memo(function VoiceShowcaseFeed({ submissions, onVote }: Props) {
  return (
    <section className="space-y-4 max-h-96 overflow-y-auto pr-2">
      {submissions.length === 0 && <p className="text-center text-gray-500 py-8">No voice clips yet – be the first to upload!</p>}
      {submissions.map((c) => <ClipCard key={c.id} clip={c} onVote={() => onVote(c.id)} />)}
    </section>
  );
});