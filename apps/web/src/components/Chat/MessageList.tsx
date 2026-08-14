'use client';
import { FC, useEffect, useRef, useState } from 'react';
import { trpc } from '@/utils/trpc';
import { UserPresenceAvatar } from '@/components/Presence/UserPresenceAvatar';
import { MoodBadge } from '@/components/Presence/MoodBadge';
import { formatMs } from '@/utils/formatMs';
import { clsx } from 'clsx';
import type { Message } from '@vibesyrc/shared';

interface Props { groupId: string; myUserId: string; }

function useMessageStream(groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  trpc.subscription.messageUpdates.useSubscription({ groupId }, { onData: (msg) => setMessages((prev) => [...prev, msg]), enabled: !!groupId });
  const { data: history } = trpc.query.groupMessages.useQuery({ groupId });
  useEffect(() => { if (history) setMessages(history.items); }, [history]);
  return messages;
}

export const MessageList: FC<Props> = ({ groupId, myUserId }) => {
  const messages = useMessageStream(groupId);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-950/60 backdrop-blur-sm" role="log" aria-live="polite">
      {messages.map((msg) => {
        const isMe = msg.userId === myUserId;
        const name = msg.displayName ?? msg.username;
        const shortTime = formatMs(Date.now() - new Date(msg.createdAt).getTime());
        return (
          <div key={msg.id} className={clsx('flex gap-2 max-w-[80%] animate-fade-in', isMe ? 'self-end flex-row-reverse' : 'self-start')}>
            {!isMe && (
              <>
                <UserPresenceAvatar userId={msg.userId} fallbackName={name} src={msg.avatarUrl ?? undefined} size={32} groupId={groupId} />
                <MoodBadge userId={msg.userId} groupId={groupId} />
              </>
            )}
            <div className={clsx('relative px-4 py-2 rounded-2xl text-sm', isMe ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-tr-none' : 'bg-gray-800/80 text-gray-100 rounded-tl-none')}>
              {!isMe && <div className="absolute -top-5 left-3 text-[10px] text-gray-500">{name}</div>}
              <p className="whitespace-pre-wrap break-words">{msg.content}</p>
              <time className="absolute bottom-1 right-2 text-[10px] opacity-60">{shortTime}</time>
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}