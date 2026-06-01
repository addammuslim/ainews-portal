import type { Metadata } from 'next'
import { getPopularPosts } from '@/lib/supabase/queries'
import PostGrid from '@/components/home/PostGrid'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Berita Terpopuler',
  description: 'Kumpulan berita paling banyak dibaca hari ini',
}

export default async function PopularPage() {
  const [
    { data: today },
    { data: week },
    { data: month },
  ] = await Promise.all([
    getPopularPosts('today', 6),
    getPopularPosts('week', 12),
    getPopularPosts('month', 12),
  ])

  return (
    <div className="container-site py-8">
      <h1 className="font-display text-3xl font-bold text-ink-950 mb-8">📈 Berita Terpopuler</h1>

      {today && today.length > 0 && (
        <section className="mb-12">
          <h2 className="section-title">🔥 Hari Ini</h2>
          <PostGrid posts={today} columns={3} />
        </section>
      )}

      {week && week.length > 0 && (
        <section className="mb-12">
          <h2 className="section-title">📅 Minggu Ini</h2>
          <PostGrid posts={week} columns={4} />
        </section>
      )}

      {month && month.length > 0 && (
        <section className="mb-12">
          <h2 className="section-title">🗓 Bulan Ini</h2>
          <PostGrid posts={month} columns={4} />
        </section>
      )}
    </div>
  )
}
