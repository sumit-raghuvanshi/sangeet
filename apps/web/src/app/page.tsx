'use client';
import Link from 'next/link';
import { clsx } from 'clsx';
import { PlayIcon, UsersIcon, MusicIcon, Gamepad2Icon, MicIcon, ExternalLinkIcon, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const cards = [
    { href: '/gateway', icon: <PlayIcon className="w-8 h-8" />, label: 'Live Gateway', desc: 'Real-time status & latency monitor' },
    { href: '/dashboard', icon: <UsersIcon className="w-8 h-8" />, label: 'Dashboard', desc: 'Your groups & activity' },
    { href: '/sync', icon: <MusicIcon className="w-8 h-8" />, label: 'Global Sync', desc: 'Worldwide music synchronization' },
    { href: '/arcade', icon: <Gamepad2Icon className="w-8 h-8" />, label: 'Retro Arcade', desc: '8-bit basketball & more' },
    { href: '/voice', icon: <MicIcon className="w-8 h-8" />, label: 'Bacchi Showcase', desc: 'Community voice & rankings' },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 p-8">
      <div className="mx-auto max-w-6xl space-y-16">
        <header className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            VibeSync
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            The minimalist, real-time hangout where music taste creates community.
            Synchronized playback, vibe-matched rooms, retro arcade, and community voice showcases.
          </p>
        </header>

        <section aria-label="Quick links">
          <h2 className="mb-8 text-2xl font-semibold uppercase tracking-wider text-gray-400">Explore</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <Link key={c.href} href={c.href} className="group flex flex-col items-center justify-center gap-4 p-8 rounded-2xl glass transition hover:border-purple-500/50 hover:shadow-[0_0_24px_rgba(168,85,247,0.2)]">
                <div className="text-purple-400">{c.icon}</div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">{c.label}</h3>
                  <p className="text-sm text-gray-400">{c.desc}</p>
                </div>
                <span className="text-[10px] text-gray-500 group-hover:text-purple-300 flex items-center gap-1">
                  <ExternalLinkIcon className="w-3 h-3" /> Open
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="border-t border-white/10 pt-8 text-center text-gray-500 text-sm">
          Built with Next.js 14 · Fastify · Socket.io · Redis · PostgreSQL · Prisma · Turborepo
        </footer>
      </div>
    </main>
  );
}