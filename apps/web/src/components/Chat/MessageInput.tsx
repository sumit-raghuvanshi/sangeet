'use client';
import { FC, useState, FormEvent } from 'react';
import { trpc } from '@/utils/trpc';
import { SendIcon, PaperclipIcon, XIcon } from 'lucide-react';
import { clsx } from 'clsx';
import type { Message } from '@vibesyrc/shared';

interface Props { groupId: string; myUserId: string; }

export const MessageInput: FC<Props> = ({ groupId, myUserId }) => {
  const [text, setText] = useState('');
  const utils = trpc.useUtils();

  const sendMut = trpc.mutation.sendMessage.useMutation({
    onMutate: async (vars) => {
      await utils.query.groupMessages.cancel({ groupId });
      const prev = utils.query.groupMessages.getData({ groupId });
      const optimistic = { id: `temp-${Date.now()}`, groupId, userId: myUserId, username: 'You', displayName: null, avatarUrl: null, content: vars.content ?? '', type: vars.type, metadata: vars.metadata ?? {}, replyToId: vars.replyToId ?? null, createdAt: new Date().toISOString() };
      utils.query.groupMessages.setData({ groupId }, (old) => [...(old ?? []), optimistic]);
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && utils.query.groupMessages.setData({ groupId }, ctx.prev),
    onSuccess: (real) => utils.query.groupMessages.setData({ groupId }, (old) => (old ?? []).map(m => m.id.startsWith('temp-') ? real : m)),
    onSettled: () => utils.query.groupMessages.invalidate({ groupId }),
  });

  const handleSubmit = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; sendMut.mutate({ groupId, content: text.trim() }); setText(''); };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 p-4 bg-gray-950/80 backdrop-blur-sm border-t border-white/10">
      <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="Message…" disabled={sendMut.isPending} className={clsx('flex-1 bg-gray-900/60 border border-white/10 rounded-full px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50')} aria-label="Chat input" />
      <button type="submit" disabled={!text.trim() || sendMut.isPending} className={clsx('p-2 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white transition-transform hover:scale-105 disabled:opacity-50')}> <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg> </button>
    </form>
  );
}