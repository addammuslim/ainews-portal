import { NextRequest, NextResponse } from 'next/server'
import { getPosts, createPost } from '@/lib/supabase/queries'
import type { PostsQuery } from '@/types'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const query: PostsQuery = {
    page: Number(searchParams.get('page')) || 1,
    limit: Number(searchParams.get('limit')) || 12,
    category: searchParams.get('category') || undefined,
    tag: searchParams.get('tag') || undefined,
    status: (searchParams.get('status') as PostsQuery['status']) || 'published',
    search: searchParams.get('search') || undefined,
    orderBy: (searchParams.get('orderBy') as PostsQuery['orderBy']) || 'published_at',
    orderDir: (searchParams.get('orderDir') as PostsQuery['orderDir']) || 'desc',
  }

  const { data, error, meta } = await getPosts(query)

  if (error) return NextResponse.json({ error }, { status: 500 })

  return NextResponse.json({ data, meta }, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await createPost(body)

    if (error) return NextResponse.json({ error }, { status: 500 })
    return NextResponse.json({ data }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
