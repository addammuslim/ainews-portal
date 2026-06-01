import type { Metadata } from 'next'
import { getPostsByTag } from '@/lib/supabase/queries'
import PostGrid from '@/components/home/PostGrid'
import Pagination from '@/components/ui/Pagination'

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return {
    title: `#${slug} - Berita Terkait`,
    description: `Kumpulan berita dengan tag ${slug}`,
  }
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { page: pageStr } = await searchParams
  const page = Number(pageStr) || 1
  const tag = decodeURIComponent(slug)

  const { data: posts, meta } = await getPostsByTag(tag, page, 12)

  return (
    <div className="container-site py-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-100 text-brand-700 rounded-full text-lg font-sans font-bold mb-4">
          #{tag}
        </div>
        <h1 className="font-display text-3xl font-bold text-ink-950 mb-2">Berita: {tag}</h1>
        <p className="font-sans text-ink-500">{meta?.total || 0} artikel ditemukan</p>
      </div>

      <PostGrid posts={posts || []} columns={3} />

      {meta && meta.totalPages > 1 && (
        <div className="mt-10">
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            baseUrl={`/tag/${slug}`}
          />
        </div>
      )}
    </div>
  )
}
