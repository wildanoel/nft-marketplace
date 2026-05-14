# NFT Marketplace Smart Contracts

Hardhat + TypeScript project for the `NFTMarketplace` contract. Lets users mint
ERC-721 NFTs, list them for sale, buy them, and resell them. The platform owner
collects a small flat listing fee on every (re)listing.

## Overview

- Solidity `0.8.24`, OpenZeppelin v5 (`ERC721URIStorage`, `Ownable`, `ReentrancyGuard`).
- Listing fee defaults to `0.001 ETH` and can be updated by the owner.
- Listed NFTs are escrowed in the marketplace contract until sold or delisted via resell.
- Sale proceeds (price) go to the seller, listing fee goes to the platform owner.

Project layout:

```
contracts/
├── contracts/NFTMarketplace.sol
├── scripts/deploy.ts
├── test/NFTMarketplace.test.ts
├── hardhat.config.ts
├── tsconfig.json
├── package.json
├── .env.example
└── .gitignore
```

## Installation

```bash
cd contracts
npm install
```

## Configuration (.env)

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Required keys:

- `SEPOLIA_RPC_URL` — JSON-RPC endpoint for Sepolia (Alchemy / Infura / etc.).
- `PRIVATE_KEY` — Deployer private key. Use a dedicated dev wallet with testnet ETH.
- `ETHERSCAN_API_KEY` — API key used by `hardhat verify`.

## Compile

```bash
npm run compile
```

## Test

Runs the full Hardhat + Chai test suite against the in-memory Hardhat network.

```bash
npm test
```

## Deploy to local

In one terminal:

```bash
npm run node
```

In another:

```bash
npm run deploy:local
```

The deploy script writes:

- `./deployments/<network>.json` — deployment record (address + ABI).
- `../frontend/lib/contract.ts` — TypeScript bindings consumed by the frontend.

## Deploy to Sepolia

Make sure `.env` is filled in, then:

```bash
npm run deploy:sepolia
```

## Verify on Etherscan

```bash
npm run verify -- <DEPLOYED_ADDRESS>
```

Or directly:

```bash
npx hardhat verify --network sepolia <DEPLOYED_ADDRESS>
```

## Contract API reference

State / admin:

- `listingPrice() → uint256` — current platform listing fee.
- `getListingPrice() → uint256` — same as above, kept for frontend ergonomics.
- `updateListingPrice(uint256 _listingPrice)` — `onlyOwner`.

Mint / list / sell:

- `createToken(string tokenURI, uint256 price) payable → uint256 tokenId`
  Mints a new ERC-721 with the given URI and lists it at `price`. Caller must
  send `listingPrice` as `msg.value`.
- `resellToken(uint256 tokenId, uint256 price) payable`
  Relist an NFT you already own. Caller must send `listingPrice` as `msg.value`.
- `createMarketSale(uint256 tokenId) payable`
  Buy a listed NFT. `msg.value` must equal the listed price.

Views:

- `fetchMarketItems() → MarketItem[]` — all currently listed (unsold) items.
- `fetchMyNFTs() → MarketItem[]` — items owned by the caller.
- `fetchItemsListed() → MarketItem[]` — items the caller has listed for sale.
- `idToMarketItem(uint256) → MarketItem` — public mapping accessor.
- `totalSupply() → uint256`, `itemsSold() → uint256`.

Events:

- `MarketItemCreated(uint256 indexed tokenId, address seller, address owner, uint256 price, bool sold)`
- `MarketItemSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)`
- `ListingPriceUpdated(uint256 oldPrice, uint256 newPrice)`

`MarketItem` struct:

```solidity
struct MarketItem {
    uint256 tokenId;
    address payable seller;
    address payable owner;
    uint256 price;
    bool sold;
}
```
