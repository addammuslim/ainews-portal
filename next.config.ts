import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.cnbcindonesia.com' },
      { protocol: 'https', hostname: 'asset.kompas.com' },
      { protocol: 'https', hostname: 'asset.detik.com' },
      { protocol: 'https', hostname: 'majalah.tempo.co' },
      { protocol: 'https', hostname: 'img.tempo.co' },
      { protocol: 'https', hostname: 'img.antaranews.com' },
      { protocol: 'https', hostname: 'blue.kumparan.com' },
      { protocol: 'https', hostname: '*.cloudinary.com' },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    ppr: false,
  },
  async headers() {
    return [
      {
        source: '/sitemap.xml',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/sitemap-:slug.xml',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/robots.txt',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
    ]
  },
}

export default nextConfig
