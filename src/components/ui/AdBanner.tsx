'use client'

// AdBanner Component
export function AdBanner({ html, className = '' }: { html: string; className?: string }) {
  if (!html) return null
  return (
    <div
      className={`ad-container ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export default AdBanner
