import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/types'
import { timeAgo } from '@/utils/date'

interface PostGridProps {
  posts: Post[]
  columns?: 2 | 3 | 4
}

export default function PostGrid({ posts, columns = 3 }: PostGridProps) {
  if (!posts.length) return (
    <p className="text-ink-500 font-sans text-sm text-center py-12">Belum ada artikel.</p>
  )

  const gridClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns]

  return (
    <div className={`grid ${gridClass} gap-5`}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/${post.slug}`} className="card-hover group flex flex-col">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={post.image_url}
          alt={post.image_alt || post.headline}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          loading="lazy"
        />
        {post.category && (
          <div className="absolute top-3 left-3">
            <span className="badge-brand text-xs">{post.category.name}</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-ink-900 leading-snug line-clamp-3 group-hover:text-brand-700 transition-colors text-sm mb-2">
          {post.headline}
        </h3>
        <p className="text-xs text-ink-500 line-clamp-2 font-body mb-3 flex-1">
          {post.summary}
        </p>
        <div className="flex items-center justify-between text-xs font-sans text-ink-400 mt-auto pt-3 border-t border-ink-100">
          <span>{post.source}</span>
          <span>{timeAgo(post.published_at || post.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}
