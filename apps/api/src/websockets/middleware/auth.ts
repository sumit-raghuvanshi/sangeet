import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '@clerk/clerk-sdk-node';
import { env } from '../../lib/env.js';

export interface AuthedSocket extends Socket {
  userId: string;
  username: string;
}

export async function authMiddleware(socket: Socket, next: (err?: Error) => void) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) throw new Error('Missing auth token');
    const payload = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
    (socket as AuthedSocket).userId = payload.sub;
    (socket as AuthedSocket).username = (payload as any).username ?? payload.sub.slice(0, 8);
    next();
  } catch { next(new Error('Unauthorized')); }
}