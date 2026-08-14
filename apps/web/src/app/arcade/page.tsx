import { Metadata } from 'next';
import { ClerkProvider, SignedIn, SignedOut } from '@clerk/nextjs';
import { TRPCProvider } from '@/utils/trpc';
import { SocketProvider } from '@/context/SocketContext';
import { clientEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Retro Arcade • VibeSync',
  description: '8-bit basketball & retro games',
};

function GameCard({ title, description, icon, href }: { title: string; description: string; icon: string; href: string }) {
  return (
    <a href={href} className="p-6 rounded-2xl glass border border-white/10 text-center hover:border-purple-500/50 transition group">
      <div className="text-6xl mb-3">{icon}</div>
      <h3 className="font-medium mb-1 group-hover:text-purple-400 transition">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </a>
  );
}

function ArcadeContent() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white p-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Retro Arcade
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Classic arcade games with a modern twist. Play basketball, compete for high scores, and relive the 8-bit era.
          </p>
        </header>

        <section aria-label="Arcade games">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Available Games</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <GameCard
              title="Retro Basketball"
              description="Classic 8-bit basketball arcade game. Score as many baskets as you can before time runs out!"
              icon="🏀"
              href="/arcade/basketball"
            />
            <div className="p-6 rounded-2xl glass border border-white/10 text-center opacity-50">
              <div className="text-6xl mb-3">🕹️</div>
              <h3 className="font-medium mb-1">Coming Soon</h3>
              <p className="text-sm text-gray-400">More retro games in development</p>
            </div>
            <div className="p-6 rounded-2xl glass border border-white/10 text-center opacity-50">
              <div className="text-6xl mb-3">🎮</div>
              <h3 className="font-medium mb-1">Coming Soon</h3>
              <p className="text-sm text-gray-400">More retro games in development</p>
            </div>
          </div>
        </section>

        <section aria-label="Leaderboard preview">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Top Players This Week</h2>
          <div className="p-6 rounded-2xl glass border border-white/10">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="font-mono text-yellow-400">#1</span>
                <span className="font-medium">PlayerOne</span>
                <span className="font-mono text-green-400">2,847 pts</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="font-mono text-gray-300">#2</span>
                <span className="font-medium">ArcadeMaster</span>
                <span className="font-mono text-green-400">2,156 pts</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="font-mono text-amber-400">#3</span>
                <span className="font-medium">HoopsKing</span>
                <span className="font-mono text-green-400">1,923 pts</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ArcadePage() {
  return (
    <ClerkProvider publishableKey={clientEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <TRPCProvider>
        <SocketProvider>
          <SignedIn>
            <ArcadeContent />
          </SignedIn>
          <SignedOut>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
              <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Please sign in to play</h1>
                <p className="text-gray-400">You need to be authenticated to access the arcade.</p>
              </div>
            </div>
          </SignedOut>
        </SocketProvider>
      </TRPCProvider>
    </ClerkProvider>
  );
}