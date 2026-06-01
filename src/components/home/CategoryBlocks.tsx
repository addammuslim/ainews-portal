import Link from 'next/link'
import { getPostsByCategory } from '@/lib/supabase/queries'
import Image from 'next/image'
import type { Category } from '@/types'

interface CategoryBlocksProps {
  categories: Category[]
}

export default async function CategoryBlocks({ categories }: CategoryBlocksProps) {
  const categoryData = await Promise.all(
    categories.map(async (cat) => {
      const { data: posts } = await getPostsByCategory(cat.slug, 1, 3)
      return { category: cat, posts: posts || [] }
    })
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {categoryData.map(({ category, posts }) => (
        <div key={category.id} className="card">
          <div className="p-4 border-b border-ink-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-ink-950">{category.name}</h3>
            <Link href={`/kategori/${category.slug}`} className="text-xs font-sans text-brand-600 hover:underline font-semibold">
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y divide-ink-100">
            {posts.map((post, i) => (
              <Link key={post.id} href={`/${post.slug}`} className="flex gap-3 p-3 hover:bg-ink-50 transition-colors group">
                {i === 0 ? (
                  <div className="relative w-20 h-16 flex-shrink-0 rounded overflow-hidden">
                    <Image
                      src={post.image_url}
                      alt={post.image_alt || post.headline}
                      fill
                      className="object-cover"
                      sizes="80px"
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <p className={`font-sans text-sm font-medium text-ink-800 group-hover:text-brand-700 transition-colors line-clamp-2 leading-snug ${i === 0 ? '' : 'py-1'}`}>
                  {post.headline}
                </p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
