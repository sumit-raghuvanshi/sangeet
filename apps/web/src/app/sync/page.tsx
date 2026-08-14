import { Metadata } from 'next';
import { ClerkProvider, SignedIn, SignedOut } from '@clerk/nextjs';
import { TRPCProvider } from '@/utils/trpc';
import { SocketProvider } from '@/context/SocketContext';
import { clientEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Global Sync • VibeSync',
  description: 'Worldwide music synchronization room',
};

function SyncContent() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white p-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Global Sync
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Synchronized music playback across the world. Join a room and listen together in perfect sync.
          </p>
        </header>

        <section aria-label="Sync room">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Sync Room</h2>
          <div className="p-8 rounded-2xl glass border border-white/10 text-center space-y-6">
            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
              </svg>
            </div>
            <div>
              <p className="text-xl font-medium">Not in a sync room</p>
              <p className="text-gray-400 mt-1">Join or create a group to start synchronized listening</p>
            </div>
            <button className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:opacity-90 transition">
              Create Sync Room
            </button>
          </div>
        </section>

        <section aria-label="How it works">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">How It Works</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="p-6 rounded-2xl glass border border-white/10 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-purple-600/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-medium mb-1">Join a Room</h3>
              <p className="text-sm text-gray-400">Enter a sync room with friends or public rooms</p>
            </div>
            <div className="p-6 rounded-2xl glass border border-white/10 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-purple-600/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="font-medium mb-1">Sync Playback</h3>
              <p className="text-sm text-gray-400">Perfectly synchronized playback across all devices</p>
            </div>
            <div className="p-6 rounded-2xl glass border border-white/10 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-purple-600/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 className="font-medium mb-1">Enjoy Together</h3>
              <p className="text-sm text-gray-400">Chat, react, and share the vibe in real-time</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function SyncPage() {
  return (
    <ClerkProvider publishableKey={clientEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <TRPCProvider>
        <SocketProvider>
          <SignedIn>
            <SyncContent />
          </SignedIn>
          <SignedOut>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
              <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Please sign in to access Global Sync</h1>
                <p className="text-gray-400">You need to be authenticated to join sync rooms.</p>
              </div>
            </div>
          </SignedOut>
        </SocketProvider>
      </TRPCProvider>
    </ClerkProvider>
  );
}