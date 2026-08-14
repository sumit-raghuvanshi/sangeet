'use client';
import { FC } from 'react';
import { useGroupPresence } from './useGroupPresence';

interface Props { userId: string; groupId: string; editable?: boolean; }

const MOOD_THEME = {
  neutral: { icon: '����', label: 'Neutral', grad: 'from-gray-500 to-gray-600' },
  laughing: { icon: '����', label: 'Laughing', grad: 'from-yellow-400 to-orange-500' },
  joking: { icon: '����', label: 'Joking', grad: 'from-pink-400 to-fuchsia-500' },
  chill: { icon: '����', label: 'Chilling', grad: 'from-teal-400 to-cyan-500' },
  hype: { icon: '����', label: 'Hyped', grad: 'from-red-500 to-orange-600' },
} as const;
type MoodKey = keyof typeof MOOD_THEME;

export const MoodBadge: FC<Props> = ({ userId, groupId, editable = false }) => {
  const { get } = useGroupPresence(groupId);
  const presence = get(userId);
  const mood = (presence?.mood ?? 'neutral') as MoodKey;
  const { icon, label, grad } = MOOD_THEME[mood];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r ${grad} text-white shadow-lg shadow-black/30 backdrop-blur-sm bg-opacity-80 transition-all duration-300 ease-out ${editable ? 'cursor-pointer hover:scale-105' : ''}`} title={label} role="img" aria-label={label}>
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
    </span>
  );
};