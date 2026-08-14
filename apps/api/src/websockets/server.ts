import { createServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { env } from '../lib/env.js';

export const pubClient = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 3, retryStrategy: (times) => Math.min(times * 200, 5000) });
export const subClient = pubClient.duplicate();

pubClient.on('error', (e) => console.error('[Redis-pub]', e));
subClient.on('error', (e) => console.error('[Redis-sub]', e));

export const io = new SocketIOServer({
  cors: { origin: env.CLIENT_ORIGIN ?? '*', credentials: true },
  pingInterval: 20_000,
  pingTimeout: 10_000,
});

io.adapter(createAdapter(pubClient, subClient));

export function attachSocketIO(httpServer: ReturnType<typeof createServer>) {
  io.attach(httpServer, { path: '/socket.io' });
  console.log('Socket.io attached');
}

export async function shutdownSocketIO() {
  await io.close();
  await Promise.all([pubClient.quit(), subClient.quit()]);
  console.log('Socket.io & Redis closed');
}