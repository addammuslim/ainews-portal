import { supabaseAdmin } from '@/lib/supabase/client'

async function getDashboardStats() {
  const [postsRes, categoriesRes, commentsRes, viewsRes] = await Promise.all([
    supabaseAdmin.from('posts').select('status', { count: 'exact' }),
    supabaseAdmin.from('categories').select('id', { count: 'exact' }),
    supabaseAdmin.from('comments').select('status', { count: 'exact' }),
    supabaseAdmin.from('posts').select('views').eq('status', 'published'),
  ])

  const posts = postsRes.data || []
  const published = posts.filter((p) => p.status === 'published').length
  const draft = posts.filter((p) => p.status === 'draft').length
  const totalViews = viewsRes.data?.reduce((sum, p) => sum + (p.views || 0), 0) || 0
  const pendingComments = (commentsRes.data || []).filter((c) => c.status === 'pending').length

  return {
    totalPosts: postsRes.count || 0,
    published,
    draft,
    categories: categoriesRes.count || 0,
    pendingComments,
    totalViews,
  }
}

async function getRecentPosts() {
  const { data } = await supabaseAdmin
    .from('posts')
    .select('id, headline, slug, status, views, published_at, created_at, source')
    .order('created_at', { ascending: false })
    .limit(10)
  return data || []
}

export default async function AdminDashboard() {
  const [stats, recentPosts] = await Promise.all([getDashboardStats(), getRecentPosts()])

  const statCards = [
    { label: 'Total Artikel', value: stats.totalPosts, color: 'bg-blue-50 text-blue-700', icon: '📝' },
    { label: 'Dipublikasikan', value: stats.published, color: 'bg-green-50 text-green-700', icon: '✅' },
    { label: 'Draft', value: stats.draft, color: 'bg-yellow-50 text-yellow-700', icon: '📋' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString('id-ID'), color: 'bg-purple-50 text-purple-700', icon: '👁' },
    { label: 'Kategori', value: stats.categories, color: 'bg-orange-50 text-orange-700', icon: '📂' },
    { label: 'Komentar Pending', value: stats.pendingComments, color: 'bg-red-50 text-red-700', icon: '💬' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-950">Dashboard</h1>
        <div className="flex gap-3">
          <a href="/admin/posts/create" className="btn-primary text-sm py-2">+ Buat Artikel</a>
          <RunAutomationButton />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className={`card p-5 ${card.color}`}>
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className="font-display text-2xl font-bold">{card.value}</div>
            <div className="text-sm font-sans font-medium mt-1 opacity-80">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Recent posts */}
      <div className="card">
        <div className="p-5 border-b border-ink-100 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-ink-950">Artikel Terbaru</h2>
          <a href="/admin/posts" className="text-sm font-sans text-brand-600 hover:underline">Lihat Semua →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-sans font-semibold text-ink-500 uppercase tracking-wider bg-ink-50">
                <th className="px-5 py-3">Headline</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Sumber</th>
                <th className="px-5 py-3">Views</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {recentPosts.map((post) => (
                <tr key={post.id} className="hover:bg-ink-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-sans text-sm font-medium text-ink-900 line-clamp-1 max-w-xs">{post.headline}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`badge text-xs ${
                      post.status === 'published' ? 'bg-green-100 text-green-700' :
                      post.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-ink-100 text-ink-600'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{post.source}</td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-600">{post.views?.toLocaleString('id-ID')}</td>
                  <td className="px-5 py-3 text-sm font-sans text-ink-500">
                    {new Date(post.published_at || post.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <a href={`/admin/posts/${post.id}`} className="text-xs font-sans text-brand-600 hover:underline">Edit</a>
                      <a href={`/${post.slug}`} target="_blank" className="text-xs font-sans text-ink-500 hover:underline">View</a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function RunAutomationButton() {
  return (
    <form action="/api/admin/run-automation" method="POST">
      <button type="submit" className="btn-secondary text-sm py-2">
        🤖 Jalankan Otomasi
      </button>
    </form>
  )
}
