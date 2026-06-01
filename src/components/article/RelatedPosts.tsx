import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/types'
import { timeAgo } from '@/utils/date'

export default function RelatedPosts({ posts }: { posts: Post[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {posts.map((post) => (
        <Link key={post.id} href={`/${post.slug}`} className="card-hover group">
          <div className="relative h-40 overflow-hidden">
            <Image
              src={post.image_url}
              alt={post.image_alt || post.headline}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, 25vw"
              loading="lazy"
            />
          </div>
          <div className="p-3">
            <h3 className="font-display font-semibold text-sm text-ink-900 line-clamp-2 group-hover:text-brand-700 transition-colors leading-snug">
              {post.headline}
            </h3>
            <p className="text-xs font-sans text-ink-500 mt-2">{timeAgo(post.published_at || post.created_at)}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
