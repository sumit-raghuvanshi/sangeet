import { Metadata } from 'next';
import { GatewayDashboard } from './_components/GatewayDashboard';

export const metadata: Metadata = {
  title: 'Gateway & Status • VibeSync',
  description: 'Live service health, latency monitor & quick links',
};

export default function GatewayPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
      <GatewayDashboard />
    </main>
  );
}