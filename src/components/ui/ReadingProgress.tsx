'use client'

import { useEffect, useState } from 'react'

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const article = document.querySelector('article')
      if (!article) return

      const articleTop = article.offsetTop
      const articleHeight = article.offsetHeight
      const windowHeight = window.innerHeight
      const scrolled = window.scrollY

      const start = articleTop
      const end = articleTop + articleHeight - windowHeight
      const percentage = Math.min(100, Math.max(0, ((scrolled - start) / (end - start)) * 100))

      setProgress(percentage)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div
      id="reading-progress"
      style={{ width: `${progress}%` }}
      aria-hidden="true"
    />
  )
}
