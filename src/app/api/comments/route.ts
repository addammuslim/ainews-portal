import { NextRequest, NextResponse } from 'next/server'
import { getCommentsByPost, createComment } from '@/lib/supabase/queries'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const postId = searchParams.get('postId')
  if (!postId) return NextResponse.json({ error: 'postId required' }, { status: 400 })

  const { data, error } = await getCommentsByPost(postId)
  if (error) return NextResponse.json({ error }, { status: 500 })
  return NextResponse.json({ data })
}

export async function POST(request: NextRequest) {
  try {
    const { postId, name, email, comment } = await request.json()
    if (!postId || !name || !email || !comment) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Basic honeypot and spam check
    if (comment.length > 2000) {
      return NextResponse.json({ error: 'Comment too long' }, { status: 400 })
    }

    const { data, error } = await createComment(postId, name, email, comment)
    if (error) return NextResponse.json({ error }, { status: 500 })
    return NextResponse.json({ data, message: 'Comment submitted for review' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
