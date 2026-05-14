import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'wildanoel — NFT Marketplace',
  description:
    'Mint, list, and trade NFTs on a fully on-chain marketplace by wildanoel. Built with Next.js, wagmi, and RainbowKit.',
  keywords: ['NFT', 'marketplace', 'Web3', 'Ethereum', 'dApp', 'Sepolia', 'wildanoel'],
  openGraph: {
    title: 'wildanoel — NFT Marketplace',
    description: 'Mint, list, and trade NFTs on a fully on-chain marketplace by wildanoel.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-primary text-text">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
