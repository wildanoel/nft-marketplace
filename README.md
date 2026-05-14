# 🎨 NFT Marketplace dApp

A full-stack decentralized NFT marketplace built with **Solidity**, **Hardhat**, and **Next.js 14**. Mint, list, buy, and resell NFTs on Ethereum (Sepolia testnet).

![NFT Marketplace](https://img.shields.io/badge/Solidity-0.8.24-blue) ![Next.js](https://img.shields.io/badge/Next.js-14-black) ![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

- 🎨 **Mint NFTs** — Upload images to IPFS and mint as ERC-721 tokens
- 🏷️ **List for sale** — Set your own price in ETH
- 💰 **Buy NFTs** — Direct on-chain purchases
- 🔁 **Resell NFTs** — Re-list owned NFTs with new prices
- 👛 **Wallet Connect** — Support MetaMask, WalletConnect, Coinbase Wallet, and more via RainbowKit
- 🌐 **IPFS Storage** — Decentralized storage via Pinata
- 🌙 **Dark UI** — Modern OpenSea-inspired interface

---

## 🏗️ Architecture

```
nft-marketplace/
├── contracts/          # Hardhat + Solidity smart contracts
│   ├── contracts/      # NFTMarketplace.sol
│   ├── scripts/        # Deployment scripts
│   └── test/           # Contract tests
└── frontend/           # Next.js 14 dApp
    ├── app/            # App Router pages
    ├── components/     # React components
    └── lib/            # Wagmi config, contract ABI, IPFS utils
```

---

## 🛠️ Tech Stack

### Smart Contracts
- **Solidity** 0.8.24
- **Hardhat** 2.22 — Development environment
- **OpenZeppelin** v5 — ERC721, Ownable, ReentrancyGuard
- **Ethers.js** v6 — Ethereum interactions
- **TypeScript** — All configs and tests

### Frontend
- **Next.js** 14 (App Router)
- **TypeScript** strict mode
- **wagmi** v2 + **viem** — Type-safe Ethereum hooks
- **RainbowKit** — Wallet connection UI
- **TailwindCSS** — Styling
- **Lucide Icons** — Icon library
- **TanStack Query** — Data fetching

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **npm**
- **MetaMask** or any Ethereum wallet
- **Sepolia ETH** for testnet deployment ([get free from faucet](https://sepoliafaucet.com))
- **WalletConnect Project ID** ([get free at cloud.walletconnect.com](https://cloud.walletconnect.com))
- **Pinata JWT** for IPFS uploads ([get free at app.pinata.cloud](https://app.pinata.cloud))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/nft-marketplace.git
cd nft-marketplace
```

### 2. Setup Smart Contracts

```bash
cd contracts
npm install
cp .env.example .env
```

Edit `.env`:
```
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_wallet_private_key_here
ETHERSCAN_API_KEY=your_etherscan_key
```

Compile, test, deploy:
```bash
npm run compile
npm test
npm run deploy:sepolia
```

The deployed address is automatically written to `frontend/lib/contract.ts`.

### 3. Setup Frontend

```bash
cd ../frontend
npm install
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_ADDRESS
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt
```

Run dev server:
```bash
npm run dev
```

Open http://localhost:3000

---

## 🧪 Local Development (Hardhat Network)

For testing without deploying to Sepolia:

**Terminal 1** — Start local node:
```bash
cd contracts
npm run node
```

**Terminal 2** — Deploy contract:
```bash
cd contracts
npm run deploy:local
```

**Terminal 3** — Run frontend:
```bash
cd frontend
npm run dev
```

Connect MetaMask to `http://localhost:8545` (chainId 31337) and import a Hardhat test account.

---

## 📦 Deployment

### Smart Contracts (Sepolia)
```bash
cd contracts
npm run deploy:sepolia
npm run verify -- 0xCONTRACT_ADDRESS
```

### Frontend (Vercel)
1. Push to GitHub
2. Import repository at [vercel.com](https://vercel.com)
3. Set environment variables (see `.env.example`)
4. Deploy

---

## 📜 Smart Contract API

```solidity
function createToken(string memory tokenURI, uint256 price) external payable returns (uint256);
function resellToken(uint256 tokenId, uint256 price) external payable;
function createMarketSale(uint256 tokenId) external payable;
function fetchMarketItems() external view returns (MarketItem[] memory);
function fetchMyNFTs() external view returns (MarketItem[] memory);
function fetchItemsListed() external view returns (MarketItem[] memory);
function getListingPrice() external view returns (uint256);
```

**Listing fee:** 0.001 ETH (paid to platform owner on each listing/relisting)

---

## 🤝 Contributing

PRs welcome! Open an issue first for major changes.

---

## ⚠️ Disclaimer

This is **educational software**. Audit before any production use. Test thoroughly on Sepolia before mainnet deployment. Do not use real wallet private keys with funds — always create a fresh wallet for testnet development.

---

## 📄 License

MIT — see [LICENSE](LICENSE)

---

Made with ☕ by [your-name](https://github.com/your-username)
