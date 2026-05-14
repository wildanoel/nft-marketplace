import { formatEther as viemFormatEther } from 'viem';

/** Truncate an Ethereum address to "0x1234…abcd" form. */
export function shortenAddress(address?: string | null, chars = 4): string {
  if (!address) return '';
  if (address.length < 2 + chars * 2) return address;
  return `${address.slice(0, 2 + chars)}…${address.slice(-chars)}`;
}

/** Format a wei value as an ETH string with up to 4 decimals (no trailing zeros). */
export function formatEther(wei?: bigint | null, decimals = 4): string {
  if (wei === null || wei === undefined) return '0';
  try {
    const eth = viemFormatEther(wei);
    const num = Number(eth);
    if (!Number.isFinite(num)) return eth;
    if (num === 0) return '0';
    // Strip trailing zeros after rounding to N decimals
    return num
      .toFixed(decimals)
      .replace(/(\.\d*?)0+$/, '$1')
      .replace(/\.$/, '');
  } catch {
    return '0';
  }
}

/** Resolve an ipfs:// URI to an HTTPS gateway URL. */
export function ipfsToHttp(uri?: string | null): string {
  if (!uri) return '';
  if (uri.startsWith('ipfs://')) {
    const path = uri.replace('ipfs://', '').replace(/^ipfs\//, '');
    return `https://gateway.pinata.cloud/ipfs/${path}`;
  }
  return uri;
}

/** Tailwind-friendly classnames combiner. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
