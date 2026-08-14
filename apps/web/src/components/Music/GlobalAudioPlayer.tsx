'use client';
import { FC, useEffect, useRef, useState } from 'react';
import { PlayIcon, PauseIcon, Volume2Icon, VolumeXIcon, ForwardIcon, SkipBackIcon, ListIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { formatMs } from '@/utils/formatMs';

interface Props { groupId: string; myUserId: string; }

export const GlobalAudioPlayer: FC<Props> = ({ groupId, myUserId }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
    a.muted = muted;
    const onMeta = () => setDuration(Math.round(a.duration * 1000));
    const onTime = () => setProgress((a.currentTime / (a.duration || 1)) * 100);
    const onEnd = () => setPlaying(false);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('ended', onEnd);
    return () => { a.removeEventListener('loadedmetadata', onMeta); a.removeEventListener('timeupdate', onTime); a.removeEventListener('ended', onEnd); };
  }, [volume, muted]);

  const toggle = () => { const a = audioRef.current!; playing ? a.pause() : a.play(); setPlaying(!playing); };
  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => { const a = audioRef.current!; a.currentTime = (Number(e.target.value) / 100) * (a.duration || 0); };
  const toggleMute = () => { if (audioRef.current) { audioRef.current.muted = !muted; setMuted(!muted); } };
  const volChange = (e: React.ChangeEvent<HTMLInputElement>) => { const v = Number(e.target.value); if (audioRef.current) audioRef.current.volume = v; setVolume(v); };

  return (
    <div className="bg-gray-950/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
            <MusicIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="font-medium text-white">Now Playing</p>
            <p className="text-[11px] text-gray-400">Synchronized across the room</p>
          </div>
        </div>
        <button onClick={() => setQueueOpen(true)} className="p-2 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white"> <ListIcon className="w-5 h-5" /> </button>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-gray-400">
        <span className="tabular-nums w-10 text-right">{formatMs(Math.round((duration * progress) / 100))}</span>
        <input type="range" min={0} max={100} value={progress} onChange={onSeek} className="flex-1 h-1 bg-gray-800 rounded appearance-none accent-purple-500 cursor-pointer" />
        <span className="tabular-nums w-10">{formatMs(duration)}</span>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button onClick={() => { const a = audioRef.current!; a.currentTime = Math.max(0, a.currentTime - 15); }} className="p-1 text-white hover:text-purple-300"> <SkipBackIcon className="w-5 h-5" /> </button>
        <button onClick={toggle} className="p-3 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white"> {playing ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7 ml-1" />} </button>
        <button onClick={() => { const a = audioRef.current!; a.currentTime = Math.min(a.duration || 0, a.currentTime + 15); }} className="p-1 text-white hover:text-purple-300"> <ForwardIcon className="w-5 h-5" /> </button>
        <div className="flex items-center gap-1 ml-auto">
          <button onClick={toggleMute} className="p-1 text-white hover:text-purple-300"> {muted ? <VolumeXIcon className="w-5 h-5" /> : <Volume2Icon className="w-5 h-5" />} </button>
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={volChange} className="w-24 h-1 bg-gray-800 rounded appearance-none accent-purple-500" />
        </div>
      </div>

      <audio ref={audioRef} preload="metadata" style={{ display: 'none' }} />
    </div>
  );
}

const MusicIcon = ({ className }: { className?: string }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" /></svg>);