import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

export async function GET() {
  const { data: categories } = await supabase
    .from('categories')
    .select('slug, created_at')

  const items = (categories || [])
    .map((cat) => `
  <url>
    <loc>${siteUrl}/kategori/${cat.slug}</loc>
    <lastmod>${cat.created_at}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`)
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
