'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@clerk/nextjs';
import { clientEnv } from '@/env';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { getToken } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = await getToken();
      const s = io(clientEnv.NEXT_PUBLIC_WS_URL, {
        auth: { token },
        transports: ['websocket'],
        autoConnect: true,
      });
      if (mounted) setSocket(s);
    })();
    return () => { mounted = false; socket?.close(); };
  }, [getToken]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}