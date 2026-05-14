/**
 * IPFS upload helpers.
 *
 * If NEXT_PUBLIC_PINATA_JWT is set, files and JSON are pinned to Pinata and
 * an `ipfs://` URI is returned. Otherwise we fall back to a local data URL so
 * the create flow still works for demos / local dev (the URI won't be
 * resolvable on-chain, so set the env var for real deployments).
 */

const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT;
const PINATA_FILE_ENDPOINT = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
const PINATA_JSON_ENDPOINT = 'https://api.pinata.cloud/pinning/pinJSONToIPFS';

export const isPinataConfigured = (): boolean => Boolean(PINATA_JWT);

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a single file to IPFS via Pinata. Returns an `ipfs://CID` URI.
 * Falls back to a data URL when Pinata is not configured.
 */
export async function uploadToIPFS(file: File): Promise<string> {
  if (!PINATA_JWT) {
    // TODO: configure NEXT_PUBLIC_PINATA_JWT for real IPFS uploads.
    console.warn(
      '[ipfs] NEXT_PUBLIC_PINATA_JWT not set — returning a local data URL preview. ' +
        'On-chain tokenURI will not resolve until you configure Pinata.'
    );
    return fileToDataUrl(file);
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append(
    'pinataMetadata',
    JSON.stringify({ name: file.name || 'nft-asset' })
  );

  const res = await fetch(PINATA_FILE_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${PINATA_JWT}` },
    body: formData,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Pinata file upload failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { IpfsHash: string };
  return `ipfs://${data.IpfsHash}`;
}

/**
 * Upload a JSON document (typically the NFT metadata) to IPFS.
 * Returns an `ipfs://CID` URI.
 */
export async function uploadJSONToIPFS(json: object): Promise<string> {
  if (!PINATA_JWT) {
    console.warn(
      '[ipfs] NEXT_PUBLIC_PINATA_JWT not set — returning inline JSON data URL.'
    );
    const blob = new Blob([JSON.stringify(json)], { type: 'application/json' });
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  const res = await fetch(PINATA_JSON_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataContent: json,
      pinataMetadata: { name: 'nft-metadata.json' },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Pinata JSON upload failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { IpfsHash: string };
  return `ipfs://${data.IpfsHash}`;
}
