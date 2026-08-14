'use client';
import { memo, useEffect, useRef, useCallback } from 'react';
import { useBasketballGame } from '@/hooks/useBasketballGame';
import type { BasketballState, Ball, Hoop } from '@vibesyrc/shared';

interface Props {
  roomId: string;
  myUserId: string;
  width?: number;
  height?: number;
}

const scanlinePattern = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const pat = ctx.createPattern(
    (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 4; const g = c.getContext('2d')!; g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, 0, 2, 2); return c; })(),
    'repeat'
  )!;
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
};

export const RetroBasketballCanvas = memo(function RetroBasketballCanvas({
  roomId,
  myUserId,
  width = 800,
  height = 400,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { getSnapshot, shoot, moveHoop } = useBasketballGame(roomId);

  const dragRef = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    dragRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    canvasRef.current?.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    dragRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    const dx = endX - dragRef.current.x;
    const dy = endY - dragRef.current.y;
    const angle = Math.atan2(-dy, dx);
    const power = Math.min(1, Math.hypot(dx, dy) / 200);
    shoot(angle, power);
    dragRef.current = null;
    canvasRef.current?.releasePointerCapture(e.pointerId);
  }, [shoot]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') moveHoop(-12);
      if (e.key === 'ArrowRight') moveHoop(12);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveHoop]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    let raf: number;
    const loop = () => {
      const state = getSnapshot();
      if (!state) { raf = requestAnimationFrame(loop); return; }

      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#1f1f2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, state.groundY);
      ctx.lineTo(width, state.groundY);
      ctx.stroke();

      for (const [uid, p] of Object.entries(state.players)) {
        const hoop = p.hoop as Hoop;
        ctx.fillStyle = uid === myUserId ? '#00ff99' : '#ff3366';
        ctx.fillRect(hoop.x, hoop.y, hoop.width, hoop.height);
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2;
        ctx.strokeRect(hoop.x, hoop.y, hoop.width, hoop.height);

        for (const ball of p.balls) {
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fillStyle = uid === myUserId ? '#ffcc00' : '#ff6600';
          ctx.fill();
          ctx.strokeStyle = '#333';
          ctx.stroke();
        }

        ctx.font = '12px "Press Start 2P"';
        ctx.fillStyle = uid === myUserId ? '#00ff99' : '#ff3366';
        ctx.fillText(`P${uid.slice(0,4)}: ${p.score}`, hoop.x, hoop.y - 8);
      }

      if (dragRef.current) {
        const snap = getSnapshot();
        if (snap) {
          const my = snap.players[myUserId];
          if (my) {
            const hx = my.hoop.x + my.hoop.width / 2;
            const hy = my.hoop.y + my.hoop.height;
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(dragRef.current.x, dragRef.current.y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }

      scanlinePattern(ctx, width, height);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [roomId, myUserId, width, height, getSnapshot, shoot, moveHoop]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{ display: 'block', borderRadius: '8px', background: '#0a0a0f', boxShadow: '0 0 24px rgba(0,255,150,0.15)', imageRendering: 'pixelated' }}
    />
  );
});