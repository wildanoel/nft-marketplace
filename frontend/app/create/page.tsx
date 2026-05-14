'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import { parseEther } from 'viem';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  CONTRACT_ADDRESS,
  MARKETPLACE_ABI,
  type TokenMetadata,
} from '@/lib/contract';
import { isPinataConfigured, uploadJSONToIPFS, uploadToIPFS } from '@/lib/ipfs';
import { formatEther } from '@/lib/utils';

type Step = 'idle' | 'uploading' | 'minting' | 'confirming' | 'done' | 'error';

export default function CreatePage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [step, setStep] = useState<Step>('idle');
  const [errMessage, setErrMessage] = useState<string | null>(null);

  // Listing price (charged by the contract on createToken)
  const { data: listingPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MARKETPLACE_ABI,
    functionName: 'getListingPrice',
  });

  const {
    data: txHash,
    writeContractAsync,
    reset: resetWrite,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (isSuccess) setStep('done');
  }, [isSuccess]);

  useEffect(() => {
    if (step === 'minting' && txHash) setStep('confirming');
  }, [txHash, step]);

  const handleFile = (f: File | null) => {
    setFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const reset = () => {
    setName('');
    setDescription('');
    setPrice('');
    handleFile(null);
    setStep('idle');
    setErrMessage(null);
    resetWrite();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMessage(null);

    if (!isConnected || !address) {
      setErrMessage('Connect your wallet first.');
      return;
    }
    if (!file) {
      setErrMessage('Pick an image to mint.');
      return;
    }
    if (!name.trim()) {
      setErrMessage('Name is required.');
      return;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setErrMessage('Price must be a positive ETH amount.');
      return;
    }

    try {
      setStep('uploading');
      const imageUri = await uploadToIPFS(file);
      const metadata: TokenMetadata = {
        name: name.trim(),
        description: description.trim(),
        image: imageUri,
      };
      const tokenURI = await uploadJSONToIPFS(metadata);

      setStep('minting');
      await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: 'createToken',
        args: [tokenURI, parseEther(price)],
        value: (listingPrice as bigint | undefined) ?? 0n,
      });
    } catch (err) {
      console.error(err);
      setStep('error');
      setErrMessage(
        err instanceof Error ? err.message.split('\n')[0] : 'Something went wrong.'
      );
    }
  };

  const busy =
    step === 'uploading' || step === 'minting' || step === 'confirming';

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <span className="badge mb-3 border-accent/30 bg-accent/10 text-accent-400">
          <Sparkles className="h-3 w-3" /> Mint
        </span>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Create a new NFT
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Upload your artwork, set a price, and list it on the marketplace.
        </p>
      </div>

      {!isPinataConfigured() && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <div>
            <p className="font-medium">Pinata JWT not configured</p>
            <p className="mt-1 text-xs text-amber-200/80">
              Uploads will fall back to local data URLs (won&apos;t resolve on-chain).
              Set <code className="font-mono">NEXT_PUBLIC_PINATA_JWT</code> in{' '}
              <code className="font-mono">.env.local</code> for real IPFS pinning.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="card space-y-6 p-6 md:p-8">
        {/* Image upload */}
        <div>
          <label className="label">Artwork</label>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-bg-secondary transition-colors hover:border-accent/50 hover:bg-bg-tertiary"
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-text-muted">
                <ImagePlus className="h-8 w-8" />
                <span className="text-sm font-medium">Click to upload an image</span>
                <span className="text-xs text-text-subtle">PNG, JPG, GIF, WebP</span>
              </div>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div>
          <label className="label" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            className="input"
            placeholder="e.g. Cosmic Drift #001"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            disabled={busy}
          />
        </div>

        <div>
          <label className="label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            className="input min-h-[110px] resize-y"
            placeholder="Tell collectors about this piece…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            disabled={busy}
          />
        </div>

        <div>
          <label className="label" htmlFor="price">
            Price (ETH)
          </label>
          <input
            id="price"
            type="number"
            step="0.0001"
            min="0"
            className="input"
            placeholder="0.05"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={busy}
          />
          {listingPrice !== undefined && (
            <p className="mt-2 text-xs text-text-muted">
              Listing fee:{' '}
              <span className="font-mono text-text">
                {formatEther(listingPrice as bigint)} ETH
              </span>{' '}
              (paid to the marketplace on creation)
            </p>
          )}
        </div>

        {errMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{errMessage}</span>
          </div>
        )}

        <div className="flex items-center gap-3 border-t border-border pt-6">
          {step === 'done' ? (
            <>
              <button type="button" onClick={reset} className="btn-secondary">
                Mint another
              </button>
              <button
                type="button"
                onClick={() => router.push('/my-nfts')}
                className="btn-primary"
              >
                <CheckCircle2 className="h-4 w-4" />
                View My NFTs
              </button>
            </>
          ) : (
            <button type="submit" className="btn-primary" disabled={busy || !isConnected}>
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {step === 'uploading' && 'Uploading to IPFS…'}
                  {step === 'minting' && 'Awaiting signature…'}
                  {step === 'confirming' && 'Confirming on-chain…'}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {isConnected ? 'Mint & List' : 'Connect wallet to mint'}
                </>
              )}
            </button>
          )}
        </div>

        {txHash && (
          <p className="text-xs text-text-muted">
            Tx hash:{' '}
            <span className="font-mono text-accent-400">{txHash}</span>
          </p>
        )}
      </form>
    </div>
  );
}
