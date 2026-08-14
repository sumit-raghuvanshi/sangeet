import { AuthedSocket } from '../../middleware/auth.js';
import { io, pubClient } from '../../server.js';

export function registerMusicHandlers(socket: AuthedSocket) {
  socket.on('music:getState', async (groupId: string) => {
    const raw = await pubClient.hget('music:state', groupId);
    if (raw) socket.emit('music:state', JSON.parse(raw));
  });

  socket.on('music:play', async ({ groupId, trackUrl, timestamp }: { groupId: string; trackUrl?: string; timestamp?: number }) => {
    const patch: any = { isPlaying: true };
    if (trackUrl) patch.trackUrl = trackUrl;
    if (typeof timestamp === 'number') patch.timestamp = timestamp;
    const raw = await pubClient.hget('music:state', groupId);
    const current = raw ? JSON.parse(raw) : { trackUrl: '', timestamp: 0, isPlaying: false, updatedAt: Date.now() };
    const next = { ...current, ...patch, updatedAt: Date.now() };
    await pubClient.hset('music:state', groupId, JSON.stringify(next));
    io.to(groupId).emit('music:state', next);
  });

  socket.on('music:pause', async (groupId: string) => {
    const raw = await pubClient.hget('music:state', groupId);
    if (raw) {
      const current = JSON.parse(raw);
      const next = { ...current, isPlaying: false, updatedAt: Date.now() };
      await pubClient.hset('music:state', groupId, JSON.stringify(next));
      io.to(groupId).emit('music:state', next);
    }
  });

  socket.on('music:seek', async ({ groupId, timestamp }: { groupId: string; timestamp: number }) => {
    const raw = await pubClient.hget('music:state', groupId);
    if (raw) {
      const current = JSON.parse(raw);
      const next = { ...current, timestamp, isPlaying: true, updatedAt: Date.now() };
      await pubClient.hset('music:state', groupId, JSON.stringify(next));
      io.to(groupId).emit('music:state', next);
    }
  });
}