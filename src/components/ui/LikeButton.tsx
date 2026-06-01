'use client'

import { useState, useEffect } from 'react'

interface LikeButtonProps {
  postId: string
  initialLikes: number
}

export default function LikeButton({ postId, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [liked, setLiked] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`/api/tracking?type=like-status&postId=${postId}`)
      .then((r) => r.json())
      .then((d) => setLiked(d.liked))
      .catch(() => {})
  }, [postId])

  const handleLike = async () => {
    if (loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/tracking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'like', postId }),
      })
      const data = await res.json()
      setLiked(data.liked)
      setLikes((prev) => (data.liked ? prev + 1 : prev - 1))
    } catch {}
    setLoading(false)
  }

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-sans font-semibold transition-all ${
        liked
          ? 'bg-brand-100 text-brand-700 border border-brand-300'
          : 'bg-ink-100 text-ink-700 border border-ink-200 hover:bg-brand-50 hover:text-brand-600 hover:border-brand-200'
      }`}
    >
      <span className="text-base">{liked ? '❤️' : '🤍'}</span>
      <span>{likes.toLocaleString('id-ID')}</span>
    </button>
  )
}
