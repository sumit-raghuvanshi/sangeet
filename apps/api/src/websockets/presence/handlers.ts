export const PresenceKeys = {
  groupOnline: (groupId: string) => `presence:group:${groupId}:online`,
  userGlobal: 'presence:global',
  typing: (groupId: string) => `presence:group:${groupId}:typing`,
  channel: 'presence:events',
} as const;

export const Mood = { neutral: 'neutral', laughing: 'laughing', joking: 'joking', chill: 'chill', hype: 'hype' } as const;
export type Mood = (typeof Mood)[keyof typeof Mood];

interface PresencePayload { userId: string; username: string; status: string; mood: Mood; groupId?: string; updatedAt: string; }

export async function setPresence(socket: any, status: string, mood: Mood = Mood.neutral, groupId?: string) {
  const { pubClient } = await import('../../websockets/server.js');
  const payload: PresencePayload = { userId: socket.userId, username: socket.username, status, mood, groupId, updatedAt: new Date().toISOString() };
  await pubClient.hset(PresenceKeys.userGlobal, socket.userId, JSON.stringify(payload));
  if (groupId) {
    const key = PresenceKeys.groupOnline(groupId);
    if (status === 'offline') await pubClient.srem(key, socket.userId); else await pubClient.sadd(key, socket.userId);
  }
  await pubClient.publish(PresenceKeys.channel, JSON.stringify(payload));
}

export async function setTyping(socket: any, groupId: string, isTyping: boolean) {
  const { pubClient } = await import('../../websockets/server.js');
  const key = PresenceKeys.typing(groupId);
  if (isTyping) { await pubClient.hset(key, socket.userId, Date.now().toString()); await pubClient.expire(key, 5); }
  else { await pubClient.hdel(key, socket.userId); }
  socket.to(groupId).emit('presence:typing', { userId: socket.userId, isTyping });
}

export async function getGroupPresence(groupId: string) {
  const { pubClient } = await import('../../websockets/server.js');
  const userIds = await pubClient.smembers(PresenceKeys.groupOnline(groupId));
  if (!userIds.length) return [];
  const pipeline = pubClient.pipeline();
  userIds.forEach(uid => pipeline.hget(PresenceKeys.userGlobal, uid));
  const results = await pipeline.exec();
  return results?.map(([err, val]) => err ? null : JSON.parse(val as string)).filter(Boolean) as PresencePayload[];
}

export function registerPresenceHandlers(socket: any) {
  socket.on('room:join', async (groupId: string) => {
    socket.join(groupId);
    await setPresence(socket, 'online', Mood.neutral, groupId);
    const presence = await getGroupPresence(groupId);
    socket.emit('room:presence', { groupId, users: presence });
    socket.to(groupId).emit('presence:join', { userId: socket.userId, username: socket.username, status: 'online', mood: Mood.neutral });
  });

  socket.on('room:leave', async (groupId: string) => {
    socket.leave(groupId);
    await setPresence(socket, 'offline', Mood.neutral, groupId);
    socket.to(groupId).emit('presence:leave', { userId: socket.userId });
  });

  socket.on('presence:mood', async ({ groupId, mood }: { groupId: string; mood: Mood }) => {
    await setPresence(socket, 'online', mood, groupId);
  });

  socket.on('typing:start', (groupId: string) => setTyping(socket, groupId, true));
  socket.on('typing:stop', (groupId: string) => setTyping(socket, groupId, false));
}