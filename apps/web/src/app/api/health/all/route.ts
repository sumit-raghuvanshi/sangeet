import { NextResponse } from 'next/server';

export const runtime = 'edge';

async function check(url: string) {
  const start = Date.now();
  try {
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });
    return { ok: res.ok, latencyMs: Date.now() - start };
  } catch { return { ok: false, latencyMs: null }; }
}

export async function GET() {
  const results = await Promise.all([
    check(`${process.env.NEXT_PUBLIC_API_URL}/health`),
    check(`${process.env.NEXT_PUBLIC_WS_URL}/health`),
    check(`${process.env.REDIS_HEALTH_URL || process.env.NEXT_PUBLIC_API_URL}/health/redis`),
    check(`${process.env.PG_HEALTH_URL || process.env.NEXT_PUBLIC_API_URL}/health/db`),
  ]);
  return NextResponse.json({ API: results[0], WebSocket: results[1], Redis: results[2], Postgres: results[3] }, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}