import Link from 'next/link';
import { Sparkles, Zap, Shield, ArrowRight } from 'lucide-react';
import { MarketplaceGrid } from '@/components/MarketplaceGrid';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="flex flex-col items-center text-center">
            <span className="badge mb-6 border-accent/30 bg-accent/10 text-accent-400">
              <Sparkles className="h-3 w-3" />
              Powered by Ethereum
            </span>

            <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-text md:text-6xl lg:text-7xl">
              Discover, mint and trade{' '}
              <span className="bg-gradient-to-r from-accent-400 to-purple-400 bg-clip-text text-transparent">
                unique NFTs
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base text-text-muted md:text-lg">
              A fully on-chain marketplace for digital collectibles. Connect your wallet,
              mint your art, and trade with anyone in the world.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/create" className="btn-primary">
                Create NFT
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#explore" className="btn-secondary">
                Explore Marketplace
              </Link>
            </div>

            {/* Stats / value props */}
            <div className="mt-16 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              <FeatureCard
                icon={<Zap className="h-5 w-5" />}
                title="Instant Mint"
                desc="Upload to IPFS and mint in one transaction."
              />
              <FeatureCard
                icon={<Shield className="h-5 w-5" />}
                title="Fully On-chain"
                desc="Trustless escrow, no middlemen."
              />
              <FeatureCard
                icon={<Sparkles className="h-5 w-5" />}
                title="Low Fees"
                desc="Pay only the listing fee + gas."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section id="explore" className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              Live on the Marketplace
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Browse NFTs currently listed for sale.
            </p>
          </div>
        </div>

        <MarketplaceGrid />
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="card p-5 text-left">
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent-400">
        {icon}
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-text-muted">{desc}</p>
    </div>
  );
}
