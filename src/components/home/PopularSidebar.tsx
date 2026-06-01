import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/types'
import { timeAgo } from '@/utils/date'

interface PopularSidebarProps {
  posts: Post[]
}

export default function PopularSidebar({ posts }: PopularSidebarProps) {
  if (!posts.length) return null

  return (
    <div className="space-y-4">
      {posts.map((post, index) => (
        <Link key={post.id} href={`/${post.slug}`} className="flex gap-3 group items-start">
          <span className="font-display font-bold text-3xl text-ink-200 leading-none w-8 flex-shrink-0 mt-1">
            {index + 1}
          </span>
          <div className="relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden">
            <Image
              src={post.image_url}
              alt={post.image_alt || post.headline}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="80px"
              loading="lazy"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-semibold text-sm text-ink-900 leading-snug line-clamp-2 group-hover:text-brand-700 transition-colors">
              {post.headline}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-sans text-ink-500">{timeAgo(post.published_at || post.created_at)}</span>
              <span className="text-xs text-ink-400">·</span>
              <span className="text-xs font-sans text-ink-500">{post.views.toLocaleString('id-ID')} views</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
