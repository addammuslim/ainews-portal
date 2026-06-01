import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getCategoryBySlug, getPostsByCategory } from '@/lib/supabase/queries'
import PostGrid from '@/components/home/PostGrid'
import Pagination from '@/components/ui/Pagination'

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { data: category } = await getCategoryBySlug(slug)
  if (!category) return { title: 'Kategori Tidak Ditemukan' }
  return {
    title: `${category.name} - Berita Terkini`,
    description: `Kumpulan berita ${category.name} terbaru dan terpercaya`,
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { page: pageStr } = await searchParams
  const page = Number(pageStr) || 1

  const { data: category } = await getCategoryBySlug(slug)
  if (!category) notFound()

  const { data: posts, meta } = await getPostsByCategory(slug, page, 12)

  return (
    <div className="container-site py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink-950 mb-2">{category.name}</h1>
        <p className="font-sans text-ink-500">
          Menampilkan {meta?.total || 0} berita dalam kategori {category.name}
        </p>
      </div>

      <PostGrid posts={posts || []} columns={3} />

      {meta && meta.totalPages > 1 && (
        <div className="mt-10">
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            baseUrl={`/kategori/${slug}`}
          />
        </div>
      )}
    </div>
  )
}
