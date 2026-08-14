'use client';

import { useEffect, useRef, useState, memo } from 'react';
import useSWR from 'swr';
import io from 'socket.io-client';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Wifi, Database, Server, HardDrive, ExternalLink, ArrowUpRight, Activity, Zap } from 'lucide-react';
import { clientEnv } from '@/env';

type ServiceName = 'API' | 'WebSocket' | 'Redis' | 'Postgres';

interface ServiceStatus { name: ServiceName; ok: boolean; latencyMs?: number; }

const SERVICES: ServiceName[] = ['API', 'WebSocket', 'Redis', 'Postgres'];
const POLL_INTERVAL = 10_000;
const PING_INTERVAL = 5_000;

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const ServiceStatusBadge = memo(function ServiceStatusBadge({ name, ok, latencyMs }: ServiceStatus) {
  return (
    <div className={clsx('flex items-center gap-3 p-4 rounded-2xl glass', ok ? 'border-emerald-500/40' : 'border-red-500/40')}>
      <div className={clsx('w-3 h-3 rounded-full', ok ? 'bg-emerald-400 shadow-[0_0_8px_theme(colors.emerald.400)]' : 'bg-red-400')} />
      <span className="font-mono text-sm capitalize">{name.toLowerCase()}</span>
      <span className={clsx('ml-auto text-xs font-mono', ok ? 'text-emerald-300' : 'text-red-300')}>
        {ok ? '● healthy' : '● down'}
      </span>
      {latencyMs !== undefined && <span className="text-[10px] text-gray-400 font-mono">{latencyMs} ms</span>}
    </div>
  );
});

const ActionCard = memo(function ActionCard({ icon, label, href, external = true }: { icon: React.ReactNode; label: string; href: string; external?: boolean }) {
  return (
    <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
      className={clsx('group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl glass transition hover:border-purple-500/50 hover:shadow-[0_0_24px_rgba(168,85,247,0.2)]')}>
      <div className="text-3xl text-purple-400">{icon}</div>
      <span className="font-medium text-lg">{label}</span>
      <span className="text-[10px] text-gray-500 group-hover:text-purple-300">{external ? 'Open →' : 'Go'}</span>
    </a>
  );
});

const LatencyPing = memo(function LatencyPing() {
  const [latency, setLatency] = useState<number | null>(null);
  const socketRef = useRef<ReturnType<typeof io> | null>(null);

  useEffect(() => {
    const wsUrl = clientEnv.NEXT_PUBLIC_WS_URL;
    const socket = io(wsUrl, { transports: ['websocket'], autoConnect: true, auth: { token: '' } });
    socketRef.current = socket;
    const interval = setInterval(() => {
      const start = performance.now();
      socket.emit('ping', start, (ack: number) => { const rt = Math.round(performance.now() - ack); setLatency(rt); });
    }, 5000);
    socket.on('connect', () => console.debug('[gateway] ws connected'));
    socket.on('disconnect', () => setLatency(null));
    return () => { clearInterval(interval); socket.disconnect(); };
  }, []);

  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl glass border border-white/10">
      <Zap className="w-5 h-5 text-cyan-400" />
      <div>
        <p className="font-mono text-sm">WebSocket RTT</p>
        <p className={clsx('font-mono text-xl', latency === null ? 'text-gray-500' : latency < 100 ? 'text-emerald-400' : 'text-amber-400')}>
          {latency === null ? '—' : `${latency} ms`}
        </p>
        <p className="text-[10px] text-gray-500">Target {'<'} 100 ms for flawless sync</p>
      </div>
    </div>
  );
});

export function GatewayDashboard() {
  const { data: health } = useSWR<Record<string, { ok: boolean; latencyMs?: number }>>('/api/health/all', fetcher, { refreshInterval: 10000, fallbackData: {} });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 space-y-12">
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Live Gateway & Status</h1>
        <p className="text-gray-400 max-w-xl mx-auto">Real-time health, latency monitor & quick-access shortcuts for the VibeSync universe.</p>
      </header>

      <section aria-label="Service health">
        <h2 className="mb-4 text-lg font-semibold uppercase tracking-wider text-gray-400">Service Health</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['API', 'WebSocket', 'Redis', 'Postgres'].map((svc) => (
            <ServiceStatusBadge key={svc} name={svc as any} ok={health?.[svc]?.ok ?? false} latencyMs={health?.[svc]?.latencyMs} />
          ))}
        </div>
      </section>

      <section aria-label="WebSocket latency">
        <h2 className="mb-4 text-lg font-semibold uppercase tracking-wider text-gray-400">Live Latency</h2>
        <LatencyPing />
      </section>

      <section aria-label="Quick links">
        <h2 className="mb-4 text-lg font-semibold uppercase tracking-wider text-gray-400">Quick Access</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
         <ActionCard icon={<Server className="w-7 h-7" />} label="Main App" href="/" />
        <ActionCard icon={<Wifi className="w-7 h-7" />} label="WebSocket Gateway" href={clientEnv.NEXT_PUBLIC_WS_URL} />
        <ActionCard icon={<HardDrive className="w-7 h-7" />} label="Global Music Sync Room" href="/sync" />
        <ActionCard icon={<Server className="w-7 h-7" />} label="Retro Arcade Breakroom" href="/arcade" />
        <ActionCard icon={<Database className="w-7 h-7" />} label='"Bacchi" Voice Showcase' href="/voice" />
        </div>
      </section>
    </div>
  );
}