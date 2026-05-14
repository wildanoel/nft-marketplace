/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'ipfs.io', pathname: '/**' },
      { protocol: 'https', hostname: 'gateway.pinata.cloud', pathname: '/**' },
      { protocol: 'https', hostname: 'nftstorage.link', pathname: '/**' },
      { protocol: 'https', hostname: '*.ipfs.nftstorage.link', pathname: '/**' },
      { protocol: 'https', hostname: '*.mypinata.cloud', pathname: '/**' },
    ],
  },
  webpack: (config) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding');
    return config;
  },
};

export default nextConfig;
