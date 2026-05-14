# NFT Marketplace Frontend

A modern, OpenSea-inspired Next.js 14 dApp for minting, listing, and trading NFTs. Built with the App Router, RainbowKit, wagmi v2, viem, and Tailwind CSS.

> Pairs with the `NFTMarketplace.sol` contract in `../contracts`. Deploy that first, then point this app at it via `NEXT_PUBLIC_CONTRACT_ADDRESS`.

## Stack

- **Next.js 14** (App Router, TypeScript strict)
- **RainbowKit 2** + **wagmi 2** + **viem 2** for wallet + contract interactions
- **@tanstack/react-query 5** for state caching
- **Tailwind CSS 3** with a custom dark theme
- **lucide-react** for icons
- **Pinata** (optional) for IPFS pinning

## Quickstart

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# edit .env.local — fill in NEXT_PUBLIC_CONTRACT_ADDRESS, WalletConnect ID, and Pinata JWT

# 3. Run dev server
npm run dev
# → http://localhost:3000
```

## Environment variables

| Var | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | yes | Deployed `NFTMarketplace` address |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | yes | From [WalletConnect Cloud](https://cloud.walletconnect.com) |
| `NEXT_PUBLIC_PINATA_JWT` | no | Pinata JWT for real IPFS uploads. If unset, the create page falls back to local data URLs |

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run start` — start the production server
- `npm run lint` — run ESLint

## Architecture

```
frontend/
├── app/
│   ├── layout.tsx          # Root shell + Providers wrapper
│   ├── providers.tsx       # Wagmi + RainbowKit + React Query
│   ├── page.tsx            # Hero + live marketplace grid
│   ├── create/             # Mint flow (upload → IPFS → createToken)
│   ├── my-nfts/            # fetchMyNFTs view
│   └── dashboard/          # fetchItemsListed view
├── components/
│   ├── Header.tsx          # Sticky nav + ConnectButton
│   ├── Footer.tsx
│   ├── NFTCard.tsx         # Image, price, Buy Now -> createMarketSale
│   └── MarketplaceGrid.tsx # Reads any of the fetch* views
└── lib/
    ├── wagmi.ts            # getDefaultConfig, sepolia + hardhat
    ├── contract.ts         # CONTRACT_ADDRESS + hand-written ABI
    ├── ipfs.ts             # uploadToIPFS / uploadJSONToIPFS (Pinata)
    └── utils.ts            # shortenAddress, formatEther, ipfsToHttp, cn
```

### Key UX flows

1. **Connect** — RainbowKit `ConnectButton` in the header
2. **Mint** — `/create` uploads image + metadata JSON to Pinata, then calls `createToken(tokenURI, price)` with the listing fee as `msg.value`
3. **Browse** — Home calls `fetchMarketItems()` and renders `NFTCard`s
4. **Buy** — `NFTCard` calls `createMarketSale(tokenId)` with `msg.value = price`
5. **Manage** — `/my-nfts` (owned) and `/dashboard` (listed)

All contract reads use `useReadContract`. Writes use `useWriteContract` + `useWaitForTransactionReceipt` for status updates.

## Deploy to Vercel

1. Push this folder to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Set the env vars in Vercel project settings
4. Deploy — Vercel auto-detects Next.js

## Screenshots

> Add screenshots / GIFs here once the contract is deployed.

- `docs/home.png` — homepage with live listings
- `docs/create.png` — mint flow
- `docs/dashboard.png` — your listings

## License

MIT
