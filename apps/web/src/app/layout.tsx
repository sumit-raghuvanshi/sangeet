import { ClerkProvider } from '@clerk/nextjs';
import { TRPCProvider } from '@/utils/trpc';
import { SocketProvider } from '@/context/SocketContext';
import { clientEnv } from '@/env';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-950 text-white antialiased">
        <ClerkProvider publishableKey={clientEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
          <TRPCProvider>
            <SocketProvider>{children}</SocketProvider>
          </TRPCProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}