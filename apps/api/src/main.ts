import Fastify from 'fastify';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './trpc/router.js';
import { createWSContext } from './trpc/init.js';
import { attachSocketIO, shutdownSocketIO, io, pubClient } from './websockets/server.js';
import { registerMusicHandlers } from './websockets/games/basketball/handlers.js';
import { registerPresenceHandlers } from './websockets/presence/handlers.js';
import { registerQueueHandlers } from './websockets/queue/handlers.js';
import { env } from './lib/env.js';
import { prisma } from './lib/prisma.js';

async function main() {
  const app = Fastify({ logger: true, trustProxy: true });

  await app.register(fastifyTRPCPlugin, {
    prefix: '/trpc',
    trpcOptions: { router: appRouter, createContext: () => ({ prisma, userId: '', username: '' }) },
  });

  await app.register(import('@fastify/cors'), { origin: true, credentials: true });
  await app.register(import('@fastify/helmet'), { contentSecurityPolicy: false, crossOriginEmbedderPolicy: false });
  await app.register(import('@fastify/rate-limit'), { max: env.RATE_LIMIT_MAX, timeWindow: env.RATE_LIMIT_WINDOW_MS });

  app.addHook('onRequest', async (req) => {
    if (req.routerPath?.startsWith('/trpc/mutation')) {
      await app.rateLimit({ max: 20, timeWindow: 60_000 })(req, req.res);
    }
  });

  const httpServer = app.server;
  attachSocketIO(httpServer);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) throw new Error('Missing token');
      const { verifyToken } = await import('@clerk/clerk-sdk-node');
      const payload = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
      (socket as any).userId = payload.sub;
      (socket as any).username = (payload as any).username ?? payload.sub.slice(0, 8);
      next();
    } catch { next(new Error('Unauthorized')); }
  });

  io.on('connection', (socket) => {
    const ctx = createWSContext(socket as any);
    (socket as any).trpcContext = ctx;
    registerPresenceHandlers(socket);
    registerMusicHandlers(socket);
    registerQueueHandlers(socket);
    console.log(`WS connected: ${socket.username} (${socket.userId})`);
    socket.on('disconnect', () => console.log(`WS disconnected: ${socket.username}`));
  });

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));
  app.get('/health/redis', async () => { await pubClient.ping(); return { status: 'ok' }; });
  app.get('/health/db', async () => { await prisma.$queryRaw`SELECT 1`; return { status: 'ok' }; });

  const shutdown = async () => {
    console.log('Shutting down...');
    await shutdownSocketIO();
    await app.close();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  console.log(`API + WS listening on http://localhost:${env.PORT}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});