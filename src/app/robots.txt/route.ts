import { NextResponse } from 'next/server'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

export async function GET() {
  const robots = `User-agent: *
Allow: /

# Block admin
Disallow: /admin/
Disallow: /api/

# Allow sitemap crawling
Allow: /sitemap.xml
Allow: /sitemap-posts.xml
Allow: /sitemap-categories.xml

# Sitemap
Sitemap: ${siteUrl}/sitemap.xml

# Crawl delay
Crawl-delay: 1`

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
