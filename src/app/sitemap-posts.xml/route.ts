import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

export async function GET() {
  const { data: posts } = await supabase
    .from('posts')
    .select('slug, updated_at, published_at, image_url, headline')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(1000)

  const items = (posts || [])
    .map((post) => `
  <url>
    <loc>${siteUrl}/${post.slug}</loc>
    <lastmod>${post.updated_at || post.published_at}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    ${post.image_url ? `<image:image>
      <image:loc>${post.image_url}</image:loc>
      <image:title><![CDATA[${post.headline}]]></image:title>
    </image:image>` : ''}
  </url>`)
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${items}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
