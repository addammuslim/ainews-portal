import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

export async function GET() {
  const { data: posts } = await supabase
    .from('posts')
    .select('slug, updated_at, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(1000)

  const { data: categories } = await supabase
    .from('categories')
    .select('slug, created_at')

  const staticPages = [
    { url: siteUrl, lastmod: new Date().toISOString(), changefreq: 'daily', priority: '1.0' },
    { url: `${siteUrl}/populer`, lastmod: new Date().toISOString(), changefreq: 'daily', priority: '0.8' },
    { url: `${siteUrl}/pencarian`, lastmod: new Date().toISOString(), changefreq: 'monthly', priority: '0.5' },
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${siteUrl}/sitemap-pages.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${siteUrl}/sitemap-posts.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${siteUrl}/sitemap-categories.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
