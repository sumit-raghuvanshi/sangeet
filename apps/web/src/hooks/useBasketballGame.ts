'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { useSocket } from '@/context/SocketContext';
import type { BasketballState, Ball, Hoop } from '@vibesyrc/shared';

export function useBasketballGame(roomId: string) {
  const socket = useSocket();
  const stateRef = useRef<BasketballState | null>(null);
  const [, force] = useState(0);

  trpc.subscription.basketballState.useSubscription({ roomId }, { onData: (s) => { stateRef.current = s; force(n => n + 1); }, enabled: !!roomId });

  useEffect(() => {
    socket.emit('game:basketball:join', roomId);
    return () => socket.emit('game:basketball:leave', roomId);
  }, [socket, roomId]);

  const shoot = useCallback((angle: number, power: number) => socket.emit('game:basketball:shoot', { roomId, angle, power }), [socket, roomId]);
  const moveHoop = useCallback((deltaX: number) => socket.emit('game:basketball:moveHoop', { roomId, deltaX }), [socket, roomId]);
  const getSnapshot = useCallback(() => stateRef.current, []);

  return { getSnapshot, shoot, moveHoop };
}