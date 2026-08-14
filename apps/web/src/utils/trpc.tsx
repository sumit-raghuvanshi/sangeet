'use client';

import { createTRPCReact, httpBatchLink } from '@trpc/react-query';
import type { AppRouter } from '@vibesyrc/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import superjson from 'superjson';
import { useState } from 'react';
import { clientEnv } from '@/env';

declare global {
  interface Window {
    Clerk?: {
      session?: {
        getToken?: (options?: { template?: string }) => Promise<string | null>;
      };
    };
  }
}

export const trpc = createTRPCReact<AppRouter>();

function getBaseUrl() { 
  return clientEnv.NEXT_PUBLIC_API_URL; 
}

export function useTRPCClient() {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }));
  const [trpcClient] = useState(() => trpc.createClient({
    links: [
      httpBatchLink({ 
        url: `${getBaseUrl()}/trpc`, 
        transformer: superjson, 
        async headers() { 
          const token = await window.Clerk?.session?.getToken?.(); 
          return token ? { Authorization: `Bearer ${token}` } : {}; 
        } 
      }),
    ],
  }));
  return { trpcClient, queryClient };
}

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const { trpcClient, queryClient } = useTRPCClient();
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}