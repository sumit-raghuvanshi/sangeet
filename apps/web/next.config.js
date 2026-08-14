/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@vibesyrc/shared'],
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
  images: { domains: ['media.vibesyrc.com', 'api.dicebear.com', 'picsum.photos'] },
};

module.exports = nextConfig;