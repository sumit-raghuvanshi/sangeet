import { Metadata } from 'next';
import { ClerkProvider, SignedIn, SignedOut } from '@clerk/nextjs';
import { TRPCProvider } from '@/utils/trpc';
import { SocketProvider } from '@/context/SocketContext';
import { clientEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Bacchi Showcase • VibeSync',
  description: 'Community voice clips & musician rankings',
};

function VoiceContent() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white p-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Bacchi Showcase
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Share your voice, discover talented musicians, and climb the community rankings.
          </p>
        </header>

        <section aria-label="Upload voice clip">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Upload Your Voice</h2>
          <div className="p-8 rounded-2xl glass border border-white/10 text-center space-y-6 max-w-xl mx-auto">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <div>
              <p className="text-xl font-medium">Record & Share</p>
              <p className="text-gray-400 mt-1">Upload a voice clip (max 60s) to showcase your talent</p>
            </div>
            <button className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:opacity-90 transition">
              Record Voice Clip
            </button>
          </div>
        </section>

        <section aria-label="Recent submissions">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Recent Submissions</h2>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl glass border border-white/10">
              <p className="text-gray-500 text-center py-8">No voice clips yet – be the first to upload!</p>
            </div>
          </div>
        </section>

        <section aria-label="Musician rankings">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Musician of the Week</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="p-6 rounded-2xl glass border border-white/10 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-amber-500" />
              <div className="relative z-10">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
                  <svg className="w-10 h-10 text-gray-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                  </svg>
                </div>
                <h3 className="font-medium text-lg mb-1">Top Musician</h3>
                <p className="text-sm text-gray-400">Upload your first clip to claim this spot!</p>
                <p className="text-[10px] text-yellow-400 mt-2 font-mono">0 claps</p>
              </div>
            </div>
            <div className="p-6 rounded-2xl glass border border-white/10 text-center opacity-50">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                </svg>
              </div>
              <h3 className="font-medium text-lg mb-1">2nd Place</h3>
              <p className="text-sm text-gray-400">Waiting for submissions...</p>
            </div>
            <div className="p-6 rounded-2xl glass border border-white/10 text-center opacity-50">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                </svg>
              </div>
              <h3 className="font-medium text-lg mb-1">3rd Place</h3>
              <p className="text-sm text-gray-400">Waiting for submissions...</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function VoicePage() {
  return (
    <ClerkProvider publishableKey={clientEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <TRPCProvider>
        <SocketProvider>
          <SignedIn>
            <VoiceContent />
          </SignedIn>
          <SignedOut>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
              <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Please sign in to showcase</h1>
                <p className="text-gray-400">You need to be authenticated to access the voice showcase.</p>
              </div>
            </div>
          </SignedOut>
        </SocketProvider>
      </TRPCProvider>
    </ClerkProvider>
  );
}