import { supabaseAdmin } from '@/lib/supabase/client'
import { revalidatePath } from 'next/cache'
import { generateSlug } from '@/utils/slug'

async function addCategory(formData: FormData) {
  'use server'
  const name = formData.get('name') as string
  if (!name) return
  const slug = generateSlug(name)
  await supabaseAdmin.from('categories').insert({ name, slug })
  revalidatePath('/admin/categories')
}

async function deleteCategory(formData: FormData) {
  'use server'
  const id = formData.get('id') as string
  await supabaseAdmin.from('categories').delete().eq('id', id)
  revalidatePath('/admin/categories')
}

export default async function AdminCategoriesPage() {
  const { data: categories } = await supabaseAdmin
    .from('categories')
    .select('*, posts:posts(count)')
    .order('name')

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-ink-950 mb-6">Kategori</h1>

      {/* Add form */}
      <div className="card p-6 mb-6">
        <h2 className="font-display font-bold text-ink-900 mb-4">Tambah Kategori</h2>
        <form action={addCategory} className="flex gap-3">
          <input
            type="text"
            name="name"
            required
            placeholder="Nama kategori..."
            className="flex-1 px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button type="submit" className="btn-primary text-sm py-2 px-5">Tambah</button>
        </form>
      </div>

      {/* Categories list */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-sans font-semibold text-ink-500 uppercase tracking-wider bg-ink-50">
              <th className="px-5 py-3">Nama</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Artikel</th>
              <th className="px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {(categories || []).map((cat: any) => (
              <tr key={cat.id} className="hover:bg-ink-50">
                <td className="px-5 py-3 font-sans font-medium text-ink-900">{cat.name}</td>
                <td className="px-5 py-3">
                  <code className="text-xs bg-ink-100 text-ink-700 px-2 py-1 rounded font-mono">{cat.slug}</code>
                </td>
                <td className="px-5 py-3 text-sm font-sans text-ink-600">{cat.posts?.[0]?.count || 0}</td>
                <td className="px-5 py-3">
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={cat.id} />
                    <button type="submit" className="text-xs font-sans text-red-600 hover:underline">Hapus</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
