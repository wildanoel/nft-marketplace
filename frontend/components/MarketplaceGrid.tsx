'use client';

import { useReadContract } from 'wagmi';
import { ImageOff, Loader2 } from 'lucide-react';
import { CONTRACT_ADDRESS, MARKETPLACE_ABI, type MarketItem } from '@/lib/contract';
import { NFTCard } from './NFTCard';

type Props = {
  /**
   * Which view function to call on the contract.
   * - market    -> fetchMarketItems (default)
   * - mine      -> fetchMyNFTs (owned by user)
   * - listed    -> fetchItemsListed (created by user)
   */
  source?: 'market' | 'mine' | 'listed';
  hideBuy?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
};

const SOURCE_TO_FN = {
  market: 'fetchMarketItems',
  mine: 'fetchMyNFTs',
  listed: 'fetchItemsListed',
} as const;

export function MarketplaceGrid({
  source = 'market',
  hideBuy = false,
  emptyTitle = 'No NFTs yet',
  emptyDescription = 'Be the first to list one — head to Create.',
}: Props) {
  const functionName = SOURCE_TO_FN[source];

  const { data, isLoading, isError, error, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MARKETPLACE_ABI,
    functionName,
  });

  const items = (data as readonly MarketItem[] | undefined) ?? [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card overflow-hidden">
            <div className="skeleton aspect-square w-full" />
            <div className="space-y-3 p-4">
              <div className="skeleton h-4 w-2/3 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
              <div className="skeleton h-9 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="card flex flex-col items-center justify-center gap-3 p-12 text-center">
        <ImageOff className="h-8 w-8 text-text-subtle" />
        <p className="text-sm font-medium text-text">Failed to load marketplace</p>
        <p className="max-w-md text-xs text-text-muted">
          {error?.message?.split('\n')[0] ||
            'Make sure NEXT_PUBLIC_CONTRACT_ADDRESS is set and the chain is reachable.'}
        </p>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center gap-2 p-16 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-bg-secondary text-text-subtle">
          <ImageOff className="h-5 w-5" />
        </div>
        <p className="text-base font-semibold">{emptyTitle}</p>
        <p className="max-w-sm text-sm text-text-muted">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 animate-fade-in sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <NFTCard
          key={item.tokenId.toString()}
          item={item}
          hideBuy={hideBuy}
          onPurchased={() => refetch()}
        />
      ))}
    </div>
  );
}

/** Tiny loading spinner used while initial data resolves. */
export function GridSpinner() {
  return (
    <div className="flex items-center justify-center py-12 text-text-muted">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  );
}
