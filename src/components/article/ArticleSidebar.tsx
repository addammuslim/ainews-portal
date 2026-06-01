import { getPopularPosts } from '@/lib/supabase/queries'
import Image from 'next/image'
import Link from 'next/link'
import { timeAgo } from '@/utils/date'

interface ArticleSidebarProps {
  currentPostId: string
}

export default async function ArticleSidebar({ currentPostId }: ArticleSidebarProps) {
  const { data: popular } = await getPopularPosts('week', 6)
  const posts = popular?.filter((p) => p.id !== currentPostId).slice(0, 5) || []

  return (
    <div className="sticky top-20 space-y-6">
      <div className="card p-5">
        <h3 className="font-display font-bold text-lg text-ink-950 mb-4 pb-3 border-b border-ink-100">
          📈 Paling Banyak Dibaca
        </h3>
        <div className="space-y-4">
          {posts.map((post, index) => (
            <Link key={post.id} href={`/${post.slug}`} className="flex gap-3 group">
              <span className="font-display font-bold text-2xl text-ink-200 leading-none w-6 flex-shrink-0">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="font-sans font-semibold text-sm text-ink-800 leading-snug line-clamp-2 group-hover:text-brand-600 transition-colors">
                  {post.headline}
                </h4>
                <p className="text-xs font-sans text-ink-400 mt-1">{timeAgo(post.published_at || post.created_at)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Newsletter CTA */}
      <div className="card p-5 bg-gradient-to-br from-brand-50 to-amber-50 border-brand-200">
        <h3 className="font-display font-bold text-lg text-ink-950 mb-2">📬 Tetap Update</h3>
        <p className="text-sm font-sans text-ink-600 mb-4">Ikuti berita terbaru langsung di browser kamu.</p>
        <button
          onClick={() => {
            if ('Notification' in window) {
              Notification.requestPermission()
            }
          }}
          className="btn-primary w-full text-sm py-2.5"
        >
          Aktifkan Notifikasi
        </button>
      </div>
    </div>
  )
}
