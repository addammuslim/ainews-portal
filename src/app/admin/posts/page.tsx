import { supabaseAdmin } from '@/lib/supabase/client'
import Link from 'next/link'

interface Props {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>
}

export default async function AdminPostsPage({ searchParams }: Props) {
  const { page: pageStr, status, search } = await searchParams
  const page = Number(pageStr) || 1
  const limit = 20

  let query = supabaseAdmin
    .from('posts')
    .select('id, headline, slug, status, views, likes, source, category:categories(name), published_at, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  if (status) query = query.eq('status', status)
  if (search) query = query.ilike('headline', `%${search}%`)

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count || 0) / limit)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-950">Artikel ({count || 0})</h1>
        <Link href="/admin/posts/create" className="btn-primary text-sm py-2">+ Buat Artikel</Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <form method="GET" className="flex gap-3 flex-wrap">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Cari judul..."
            className="flex-1 min-w-48 px-4 py-2 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <select
            name="status"
            defaultValue={status || ''}
            className="px-4 py-2 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
          <button type="submit" className="btn-primary text-sm py-2 px-4">Filter</button>
          <Link href="/admin/posts" className="btn-secondary text-sm py-2 px-4">Reset</Link>
        </form>
      </div>

      {/* Posts table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-sans font-semibold text-ink-500 uppercase tracking-wider bg-ink-50">
                <th className="px-5 py-3">Headline</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Views</th>
                <th className="px-5 py-3">Likes</th>
                <th className="px-5 py-3">Sumber</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {(posts || []).map((post: any) => (
                <tr key={post.id} className="hover:bg-ink-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-sans text-sm font-medium text-ink-900 line-clamp-2 max-w-xs">{post.headline}</p>
                  </td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{post.category?.name || '-'}</td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs ${
                      post.status === 'published' ? 'bg-green-100 text-green-700' :
                      post.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                      post.status === 'archived' ? 'bg-ink-100 text-ink-600' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{(post.views || 0).toLocaleString('id-ID')}</td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{post.likes || 0}</td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{post.source}</td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-500 whitespace-nowrap">
                    {new Date(post.published_at || post.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/admin/posts/${post.id}`} className="text-xs font-sans text-brand-600 hover:underline font-semibold">Edit</Link>
                      <Link href={`/${post.slug}`} target="_blank" className="text-xs font-sans text-ink-500 hover:underline">View</Link>
                      <DeletePostButton postId={post.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-5 border-t border-ink-100 flex items-center justify-between">
            <p className="text-sm font-sans text-ink-500">
              Halaman {page} dari {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`/admin/posts?page=${page - 1}${status ? `&status=${status}` : ''}`} className="btn-secondary text-sm py-1.5 px-3">← Prev</Link>
              )}
              {page < totalPages && (
                <Link href={`/admin/posts?page=${page + 1}${status ? `&status=${status}` : ''}`} className="btn-primary text-sm py-1.5 px-3">Next →</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function DeletePostButton({ postId }: { postId: string }) {
  return (
    <form
      action={async () => {
        'use server'
        const { deletePost } = await import('@/lib/supabase/queries')
        await deletePost(postId)
      }}
      onSubmit="return confirm('Yakin hapus artikel ini?')"
    >
      <button type="submit" className="text-xs font-sans text-red-600 hover:underline">Hapus</button>
    </form>
  )
}
