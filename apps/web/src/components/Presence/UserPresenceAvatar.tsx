'use client';
import { FC, useId } from 'react';
import { useGroupPresence } from './useGroupPresence';

interface Props {
  userId: string;
  fallbackName?: string;
  src?: string;
  size?: number;
  groupId: string;
  myUserId?: string;
}

const STATUS_RING = {
  online: 'bg-emerald-400',
  listening: 'bg-violet-400',
  in_group: 'bg-sky-400',
  gaming: 'bg-amber-400',
  offline: 'bg-gray-500',
} as const;

export const UserPresenceAvatar: FC<Props> = ({
  userId,
  fallbackName = 'User',
  src,
  size = 40,
  groupId,
  myUserId,
}) => {
  const { get } = useGroupPresence(groupId);
  const presence = get(userId);
  const status = presence?.status ?? 'offline';
  const ringClass = STATUS_RING[status] ?? STATUS_RING.offline;
  const isMe = myUserId && myUserId === userId;

  return (
    <div className="relative inline-flex items-center" aria-label={`${fallbackName} – ${status}`}>
      <div className="relative">
        {src ? (
          <img src={src} alt={fallbackName} className={`rounded-full ring-2 ring-white/10 bg-gray-800/50 backdrop-blur-sm`} width={size} height={size} />
        ) : (
          <div className={`rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-medium`} style={{ width: size, height: size }}>
            {fallbackName[0].toUpperCase()}
          </div>
        )}
        <span className={`absolute bottom-0 right-0 block rounded-full border-2 border-gray-900 transition-all duration-300 ease-out ${ringClass}`} style={{ width: size * 0.28, height: size * 0.28 }} aria-hidden="true" />
      </div>
      <span className="ml-2 text-sm text-gray-200 truncate max-w-[120px] hidden group-hover:block">{presence?.username ?? fallbackName}</span>
    </div>
  );
};