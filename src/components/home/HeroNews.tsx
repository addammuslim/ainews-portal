import Image from 'next/image'
import Link from 'next/link'
import type { Post } from '@/types'
import { timeAgo } from '@/utils/date'

interface HeroNewsProps {
  posts: Post[]
}

export default function HeroNews({ posts }: HeroNewsProps) {
  if (!posts.length) return null

  const [main, ...rest] = posts

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-auto lg:h-[480px]">
      {/* Main hero post */}
      <Link href={`/${main.slug}`} className="lg:col-span-3 relative group rounded-2xl overflow-hidden block">
        <div className="relative w-full h-72 lg:h-full">
          <Image
            src={main.image_url}
            alt={main.image_alt || main.headline}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6">
          {main.category && (
            <span className="badge-brand mb-3 inline-block">
              {main.category.name}
            </span>
          )}
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white leading-tight mb-2 text-balance group-hover:text-brand-300 transition-colors">
            {main.headline}
          </h2>
          <p className="text-sm font-sans text-white/70">{timeAgo(main.published_at || main.created_at)}</p>
        </div>
      </Link>

      {/* Side posts */}
      <div className="lg:col-span-2 grid grid-cols-1 gap-4">
        {rest.slice(0, 4).map((post) => (
          <Link key={post.id} href={`/${post.slug}`} className="flex gap-3 group card-hover p-3">
            <div className="relative w-24 h-20 flex-shrink-0 rounded-lg overflow-hidden">
              <Image
                src={post.image_url}
                alt={post.image_alt || post.headline}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="96px"
              />
            </div>
            <div className="flex-1 min-w-0">
              {post.category && (
                <span className="text-xs font-sans font-bold text-brand-600 uppercase tracking-wide">
                  {post.category.name}
                </span>
              )}
              <h3 className="font-display font-semibold text-sm text-ink-900 leading-snug line-clamp-2 group-hover:text-brand-700 transition-colors mt-0.5">
                {post.headline}
              </h3>
              <p className="text-xs font-sans text-ink-500 mt-1">{timeAgo(post.published_at || post.created_at)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
