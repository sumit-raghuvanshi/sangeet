import { AuthedSocket } from '../middleware/auth.js';
import { pubClient } from '../server.js';

export function registerQueueHandlers(socket: AuthedSocket) {
  socket.on('queue:getState', async (groupId: string) => {
    const tracks = await pubClient.zrevrange(`queue:zset:${groupId}`, 0, -1);
    const pipeline = pubClient.pipeline();
    tracks.forEach(m => { const tid = m.split(':').pop()!; pipeline.hget(`queue:track:${groupId}`, tid); });
    const results = await pipeline.exec();
    const queue = (results ?? []).map(([, v]) => v ? JSON.parse(v as string) : null).filter(Boolean);
    const nowRaw = await pubClient.get(`queue:now:${groupId}`);
    socket.emit('queue:state', { groupId, tracks: queue, nowPlaying: nowRaw ? JSON.parse(nowRaw) : null });
  });
}