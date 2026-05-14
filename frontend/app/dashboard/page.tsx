'use client';

import { useAccount } from 'wagmi';
import { Wallet } from 'lucide-react';
import { MarketplaceGrid } from '@/components/MarketplaceGrid';

export default function DashboardPage() {
  const { isConnected } = useAccount();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Dashboard</h1>
        <p className="mt-2 text-sm text-text-muted">
          NFTs you have created and listed on the marketplace.
        </p>
      </div>

      {!isConnected ? (
        <div className="card flex flex-col items-center justify-center gap-3 p-16 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-bg-secondary text-text-subtle">
            <Wallet className="h-5 w-5" />
          </div>
          <p className="text-base font-semibold">Connect your wallet</p>
          <p className="max-w-sm text-sm text-text-muted">
            Connect a wallet to view your listings.
          </p>
        </div>
      ) : (
        <MarketplaceGrid
          source="listed"
          hideBuy
          emptyTitle="No active listings"
          emptyDescription="Mint and list an NFT to see it here."
        />
      )}
    </div>
  );
}
