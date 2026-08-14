import { Metadata } from 'next';
import { ClerkProvider, SignedIn, SignedOut } from '@clerk/nextjs';
import { TRPCProvider } from '@/utils/trpc';
import { SocketProvider } from '@/context/SocketContext';
import { clientEnv } from '@/env';

export const metadata: Metadata = {
  title: 'Dashboard • VibeSync',
  description: 'Your groups, activity & settings',
};

function DashboardContent() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white p-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Manage your groups, view activity, and customize your experience.
          </p>
        </header>

        <section aria-label="User groups">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Your Groups</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="p-6 rounded-2xl glass border border-white/10 text-center">
              <p className="text-gray-500">No groups yet</p>
              <p className="text-sm text-gray-400 mt-2">Create or join a group to get started</p>
            </div>
          </div>
        </section>

        <section aria-label="Recent activity">
          <h2 className="mb-6 text-xl font-semibold uppercase tracking-wider text-gray-400">Recent Activity</h2>
          <div className="p-6 rounded-2xl glass border border-white/10">
            <p className="text-gray-500 text-center py-8">No recent activity</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ClerkProvider publishableKey={clientEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <TRPCProvider>
        <SocketProvider>
          <SignedIn>
            <DashboardContent />
          </SignedIn>
          <SignedOut>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
              <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Please sign in to view your dashboard</h1>
                <p className="text-gray-400">You need to be authenticated to access this page.</p>
              </div>
            </div>
          </SignedOut>
        </SocketProvider>
      </TRPCProvider>
    </ClerkProvider>
  );
}