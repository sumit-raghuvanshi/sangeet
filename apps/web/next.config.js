/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@sangeet/shared'],
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
  images: { domains: ['media.sangeet.com', 'api.dicebear.com', 'picsum.photos'] },
};

module.exports = nextConfig;