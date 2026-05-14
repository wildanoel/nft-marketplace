/**
 * NFT Marketplace contract bindings.
 *
 * The ABI is hand-written to match the contract spec defined in
 * /root/nft-marketplace/contracts/. Keep this in sync with the Solidity
 * source if any function signatures change.
 */

export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
  '0x0000000000000000000000000000000000000000') as `0x${string}`;

export type MarketItem = {
  tokenId: bigint;
  seller: `0x${string}`;
  owner: `0x${string}`;
  price: bigint;
  sold: boolean;
};

/** Token metadata stored on IPFS (off-chain). */
export type TokenMetadata = {
  name: string;
  description: string;
  image: string; // ipfs:// or https gateway URL
  attributes?: Array<{ trait_type: string; value: string | number }>;
};

export const MARKETPLACE_ABI = [
  // ---------- Write ----------
  {
    type: 'function',
    name: 'createToken',
    stateMutability: 'payable',
    inputs: [
      { name: 'tokenURI', type: 'string' },
      { name: 'price', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'resellToken',
    stateMutability: 'payable',
    inputs: [
      { name: 'tokenId', type: 'uint256' },
      { name: 'price', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'createMarketSale',
    stateMutability: 'payable',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'updateListingPrice',
    stateMutability: 'nonpayable',
    inputs: [{ name: '_listingPrice', type: 'uint256' }],
    outputs: [],
  },

  // ---------- Read ----------
  {
    type: 'function',
    name: 'getListingPrice',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'fetchMarketItems',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'tokenId', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'owner', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'sold', type: 'bool' },
        ],
      },
    ],
  },
  {
    type: 'function',
    name: 'fetchMyNFTs',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'tokenId', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'owner', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'sold', type: 'bool' },
        ],
      },
    ],
  },
  {
    type: 'function',
    name: 'fetchItemsListed',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'tokenId', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'owner', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'sold', type: 'bool' },
        ],
      },
    ],
  },
  {
    type: 'function',
    name: 'tokenURI',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    type: 'function',
    name: 'owner',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
  },

  // ---------- Events ----------
  {
    type: 'event',
    name: 'MarketItemCreated',
    inputs: [
      { name: 'tokenId', type: 'uint256', indexed: true },
      { name: 'seller', type: 'address', indexed: false },
      { name: 'owner', type: 'address', indexed: false },
      { name: 'price', type: 'uint256', indexed: false },
      { name: 'sold', type: 'bool', indexed: false },
    ],
    anonymous: false,
  },
] as const;
