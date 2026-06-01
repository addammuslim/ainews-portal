import { NextRequest, NextResponse } from 'next/server'
import { searchPosts } from '@/lib/supabase/queries'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  const page = Number(searchParams.get('page')) || 1
  const limit = Number(searchParams.get('limit')) || 10

  if (!q || q.length < 2) {
    return NextResponse.json({ error: 'Query too short' }, { status: 400 })
  }

  const { data, error, meta } = await searchPosts(q, page, limit)
  if (error) return NextResponse.json({ error }, { status: 500 })

  return NextResponse.json({ data, meta }, {
    headers: { 'Cache-Control': 'public, s-maxage=60' },
  })
}
