import { supabaseAdmin } from '@/lib/supabase/client'
import { revalidatePath } from 'next/cache'

async function addRssSource(formData: FormData) {
  'use server'
  const name = formData.get('name') as string
  const url = formData.get('url') as string
  if (!name || !url) return
  await supabaseAdmin.from('rss_sources').insert({ name, url, status: 'active', articles_fetched: 0 })
  revalidatePath('/admin/rss-sources')
}

async function toggleRssSource(formData: FormData) {
  'use server'
  const id = formData.get('id') as string
  const currentStatus = formData.get('status') as string
  const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
  await supabaseAdmin.from('rss_sources').update({ status: newStatus }).eq('id', id)
  revalidatePath('/admin/rss-sources')
}

async function deleteRssSource(formData: FormData) {
  'use server'
  const id = formData.get('id') as string
  await supabaseAdmin.from('rss_sources').delete().eq('id', id)
  revalidatePath('/admin/rss-sources')
}

export default async function AdminRssSourcesPage() {
  const { data: sources } = await supabaseAdmin
    .from('rss_sources')
    .select('*')
    .order('name')

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-bold text-ink-950 mb-6">RSS Sources</h1>

      {/* Add form */}
      <div className="card p-6 mb-6">
        <h2 className="font-display font-bold text-ink-900 mb-4">Tambah RSS Source</h2>
        <form action={addRssSource} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            name="name"
            required
            placeholder="Nama sumber (e.g. Kompas)"
            className="px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="url"
            name="url"
            required
            placeholder="https://rss.example.com/feed"
            className="px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button type="submit" className="btn-primary text-sm py-2">Tambah</button>
        </form>
      </div>

      {/* Sources list */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-sans font-semibold text-ink-500 uppercase tracking-wider bg-ink-50">
              <th className="px-5 py-3">Nama</th>
              <th className="px-5 py-3">URL Feed</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Artikel</th>
              <th className="px-5 py-3">Terakhir Fetch</th>
              <th className="px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {(sources || []).map((source: any) => (
              <tr key={source.id} className="hover:bg-ink-50">
                <td className="px-5 py-3 font-sans font-semibold text-ink-900">{source.name}</td>
                <td className="px-5 py-3">
                  <a href={source.url} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-brand-600 hover:underline font-mono truncate block max-w-xs">
                    {source.url}
                  </a>
                </td>
                <td className="px-5 py-3">
                  <span className={`badge text-xs ${source.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-ink-100 text-ink-600'}`}>
                    {source.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-sm font-sans text-ink-600">{source.articles_fetched || 0}</td>
                <td className="px-5 py-3 text-sm font-sans text-ink-500">
                  {source.last_fetched ? new Date(source.last_fetched).toLocaleString('id-ID') : '-'}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <form action={toggleRssSource}>
                      <input type="hidden" name="id" value={source.id} />
                      <input type="hidden" name="status" value={source.status} />
                      <button type="submit" className={`text-xs font-sans font-semibold hover:underline ${source.status === 'active' ? 'text-yellow-600' : 'text-green-600'}`}>
                        {source.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </form>
                    <form action={deleteRssSource}>
                      <input type="hidden" name="id" value={source.id} />
                      <button type="submit" className="text-xs font-sans text-red-600 hover:underline">Hapus</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Default RSS sources hint */}
      <div className="mt-6 card p-5 bg-brand-50 border-brand-200">
        <h3 className="font-display font-bold text-ink-900 mb-3">RSS Feed Indonesia yang Direkomendasikan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-sans text-ink-700">
          <div>CNBC Indonesia: https://www.cnbcindonesia.com/rss</div>
          <div>Kompas: https://rss.kompas.com/index.php/section/news</div>
          <div>Detik: https://rss.detik.com/index.php/detik_news</div>
          <div>Tempo: https://rss.tempo.co/</div>
          <div>Antara: https://www.antaranews.com/rss/terkini.xml</div>
          <div>Kumparan: https://kumparan.com/kumparannews/rss</div>
        </div>
      </div>
    </div>
  )
}
