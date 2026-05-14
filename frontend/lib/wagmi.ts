import { http, createConfig } from 'wagmi';
import { sepolia, hardhat } from 'wagmi/chains';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';

const projectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-walletconnect-project-id';

export const wagmiConfig = getDefaultConfig({
  appName: 'NFT Marketplace dApp',
  projectId,
  chains: [sepolia, hardhat],
  transports: {
    [sepolia.id]: http(),
    [hardhat.id]: http('http://127.0.0.1:8545'),
  },
  ssr: true,
});

// Re-export for convenience
export { sepolia, hardhat };

// Fallback createConfig export (unused at runtime, kept for type compat)
export const _createConfig = createConfig;
