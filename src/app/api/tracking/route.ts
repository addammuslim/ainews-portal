import { NextRequest, NextResponse } from 'next/server'
import { incrementViews, toggleLike, checkLike } from '@/lib/supabase/queries'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, slug, postId } = body

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.headers.get('x-real-ip') || 
               '0.0.0.0'

    if (type === 'view' && slug) {
      await incrementViews(slug)
      return NextResponse.json({ success: true })
    }

    if (type === 'like' && postId) {
      const result = await toggleLike(postId, ip)
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const postId = searchParams.get('postId')
  const type = searchParams.get('type')

  if (type === 'like-status' && postId) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || '0.0.0.0'
    const liked = await checkLike(postId, ip)
    return NextResponse.json({ liked })
  }

  return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
}
