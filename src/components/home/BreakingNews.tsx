'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { Post } from '@/types'

interface BreakingNewsProps {
  posts: Post[]
}

export default function BreakingNews({ posts }: BreakingNewsProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (posts.length <= 1) return
    const interval = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % posts.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [posts.length])

  if (!posts.length) return null

  const current = posts[currentIndex]

  return (
    <div className="bg-brand-600 text-white py-2.5">
      <div className="container-site flex items-center gap-3">
        <span className="breaking-bar flex-shrink-0 bg-white text-brand-700">
          🔴 Breaking
        </span>
        <div className="overflow-hidden flex-1">
          <Link
            href={`/${current.slug}`}
            className="font-sans text-sm font-medium hover:text-brand-200 transition-colors line-clamp-1 animate-slide-up"
            key={currentIndex}
          >
            {current.headline}
          </Link>
        </div>
        <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
          {posts.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIndex ? 'bg-white' : 'bg-white/40'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
