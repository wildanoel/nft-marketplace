'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import { Loader2, ShoppingCart, CheckCircle2, ImageOff } from 'lucide-react';
import {
  CONTRACT_ADDRESS,
  MARKETPLACE_ABI,
  type MarketItem,
  type TokenMetadata,
} from '@/lib/contract';
import { formatEther, ipfsToHttp, shortenAddress } from '@/lib/utils';

type Props = {
  item: MarketItem;
  /** When true, hide the buy button (e.g. on /my-nfts or /dashboard). */
  hideBuy?: boolean;
  onPurchased?: () => void;
};

export function NFTCard({ item, hideBuy = false, onPurchased }: Props) {
  const { address } = useAccount();
  const [metadata, setMetadata] = useState<TokenMetadata | null>(null);
  const [imgError, setImgError] = useState(false);

  // Fetch tokenURI for this token
  const { data: tokenURI } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MARKETPLACE_ABI,
    functionName: 'tokenURI',
    args: [item.tokenId],
  });

  // Fetch metadata JSON
  useEffect(() => {
    if (!tokenURI) return;
    const url = ipfsToHttp(tokenURI as string);
    if (!url) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch metadata: ${res.status}`);
        const json = (await res.json()) as TokenMetadata;
        if (!cancelled) setMetadata(json);
      } catch (err) {
        console.warn('[NFTCard] metadata fetch failed', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tokenURI]);

  // Buy flow
  const { data: txHash, writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (isSuccess && onPurchased) onPurchased();
  }, [isSuccess, onPurchased]);

  const handleBuy = () => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: MARKETPLACE_ABI,
      functionName: 'createMarketSale',
      args: [item.tokenId],
      value: item.price,
    });
  };

  const isOwn =
    address && item.seller.toLowerCase() === address.toLowerCase();
  const imageSrc = metadata?.image ? ipfsToHttp(metadata.image) : '';

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-square w-full overflow-hidden bg-bg-tertiary">
        {imageSrc && !imgError ? (
          <Image
            src={imageSrc}
            alt={metadata?.name || `NFT #${item.tokenId.toString()}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-text-subtle">
            <ImageOff className="h-10 w-10" />
          </div>
        )}
        <div className="absolute right-3 top-3">
          <span className="badge bg-bg-primary/70 backdrop-blur">
            #{item.tokenId.toString()}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="truncate text-base font-semibold text-text">
            {metadata?.name || `NFT #${item.tokenId.toString()}`}
          </h3>
          {metadata?.description && (
            <p className="mt-1 line-clamp-2 text-xs text-text-muted">
              {metadata.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>Seller</span>
          <span className="font-mono text-text">{shortenAddress(item.seller)}</span>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-subtle">
              Price
            </p>
            <p className="text-base font-bold text-text">
              {formatEther(item.price)}{' '}
              <span className="text-xs font-medium text-text-muted">ETH</span>
            </p>
          </div>

          {!hideBuy && (
            <button
              type="button"
              onClick={handleBuy}
              disabled={isPending || isConfirming || isSuccess || isOwn}
              className="btn-primary !px-4 !py-2 text-xs"
            >
              {isSuccess ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Owned
                </>
              ) : isPending || isConfirming ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {isConfirming ? 'Confirming…' : 'Signing…'}
                </>
              ) : isOwn ? (
                'Your listing'
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Buy Now
                </>
              )}
            </button>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-400">
            {error.message.split('\n')[0]}
          </p>
        )}
      </div>
    </article>
  );
}
