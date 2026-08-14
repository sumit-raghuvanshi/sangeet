'use client';
import { FC, useEffect, useState } from 'react';
import { useGroupPresence } from './useGroupPresence';

interface Props { groupId: string; userId?: string; }

const DOT_ANIMATION = 'animate-[bounce_1s_ease-in-out_infinite]';

export const TypingIndicator: FC<Props> = ({ groupId, userId }) => {
  const { presenceMap } = useGroupPresence(groupId);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    const users = Array.from(presenceMap.values())
      .filter((p) => p.status === 'online' && p.mood === 'typing')
      .map((p) => p.username);
    setTypingUsers(users);
  }, [presenceMap]);

  if (!typingUsers.length) return null;

  const label = userId
    ? typingUsers.includes(userId)
      ? 'You are typing…'
      : `${typingUsers.join(', ')} is typing…`
    : `${typingUsers.join(', ')} ${typingUsers.length > 1 ? 'are' : 'is'} typing…`;

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 bg-gray-900/70 backdrop-blur-sm rounded-full border border-white/10 animate-fade-in" role="status" aria-live="polite">
      <span className="flex gap-0.5" aria-hidden="true">
        <span className={`w-1.5 h-1.5 rounded-full bg-sky-400 ${DOT_ANIMATION}`} style={{ animationDelay: '0ms' }} />
        <span className={`w-1.5 h-1.5 rounded-full bg-sky-400 ${DOT_ANIMATION}`} style={{ animationDelay: '150ms' }} />
        <span className={`w-1.5 h-1.5 rounded-full bg-sky-400 ${DOT_ANIMATION}`} style={{ animationDelay: '300ms' }} />
      </span>
      <span>{label}</span>
    </div>
  );
};