'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Sparkles, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/create', label: 'Create' },
  { href: '/my-nfts', label: 'My NFTs' },
  { href: '/dashboard', label: 'Dashboard' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-bg-primary/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-purple-500 shadow-glow transition-transform group-hover:scale-110">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="text-base font-bold tracking-tight">
            NFT<span className="text-accent-400">Market</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-bg-secondary text-text'
                    : 'text-text-muted hover:bg-bg-secondary hover:text-text'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Connect + mobile toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <ConnectButton showBalance={false} chainStatus="icon" />
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-text-muted hover:bg-bg-secondary hover:text-text md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border bg-bg-primary md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-3">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium',
                    active
                      ? 'bg-bg-secondary text-text'
                      : 'text-text-muted hover:bg-bg-secondary hover:text-text'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 sm:hidden">
              <ConnectButton showBalance={false} chainStatus="icon" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
