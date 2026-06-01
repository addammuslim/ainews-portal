import type { Metadata } from 'next'
import { searchPosts } from '@/lib/supabase/queries'
import PostGrid from '@/components/home/PostGrid'
import Pagination from '@/components/ui/Pagination'

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams
  return {
    title: q ? `Pencarian: ${q}` : 'Pencarian Berita',
    description: `Hasil pencarian untuk "${q}"`,
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', page: pageStr } = await searchParams
  const page = Number(pageStr) || 1

  const { data: posts, meta } = q.length >= 2
    ? await searchPosts(q, page, 12)
    : { data: null, meta: null }

  return (
    <div className="container-site py-8">
      {/* Search form */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink-950 mb-4">🔍 Pencarian</h1>
        <form method="GET">
          <div className="flex gap-3 max-w-2xl">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari berita..."
              className="flex-1 px-5 py-3 border border-ink-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button type="submit" className="btn-primary">Cari</button>
          </div>
        </form>
      </div>

      {q && (
        <p className="font-sans text-ink-600 mb-6">
          {meta?.total
            ? `Ditemukan ${meta.total} artikel untuk "${q}"`
            : `Tidak ada artikel untuk "${q}"`}
        </p>
      )}

      {posts && <PostGrid posts={posts} columns={3} />}

      {meta && meta.totalPages > 1 && (
        <div className="mt-10">
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            baseUrl="/pencarian"
            extraParams={q ? { q } : {}}
          />
        </div>
      )}
    </div>
  )
}
