'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Post, Category } from '@/types'

interface PostEditorProps {
  post?: Post
  categories: Category[]
}

export default function PostEditor({ post, categories }: PostEditorProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    headline: post?.headline || '',
    slug: post?.slug || '',
    opening: post?.opening || '',
    summary: post?.summary || '',
    main_news: post?.main_news || '',
    background: post?.background || '',
    impact: post?.impact || '',
    insight: post?.insight || '',
    faq: post?.faq || '',
    conclusion: post?.conclusion || '',
    meta_title: post?.meta_title || '',
    meta_description: post?.meta_description || '',
    focus_keyword: post?.focus_keyword || '',
    tags: post?.tags?.join(', ') || '',
    image_url: post?.image_url || '',
    image_alt: post?.image_alt || '',
    image_title: post?.image_title || '',
    image_caption: post?.image_caption || '',
    source: post?.source || '',
    source_url: post?.source_url || '',
    category_id: post?.category_id || '',
    status: post?.status || 'draft',
    published_at: post?.published_at ? post.published_at.slice(0, 16) : '',
  })

  const handleSave = async (status?: string) => {
    setSaving(true)
    const body = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      status: status || form.status,
      published_at: form.published_at || new Date().toISOString(),
    }

    try {
      const url = post ? `/api/posts/${post.id}` : '/api/posts'
      const method = post ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        const data = await res.json()
        router.push('/admin/posts')
        router.refresh()
      } else {
        alert('Gagal menyimpan artikel')
      }
    } catch {
      alert('Terjadi kesalahan')
    }
    setSaving(false)
  }

  const field = (label: string, key: keyof typeof form, type: 'input' | 'textarea' | 'select' = 'input', rows = 4, hint = '') => (
    <div>
      <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">{label}</label>
      {hint && <p className="text-xs font-sans text-ink-500 mb-1">{hint}</p>}
      {type === 'textarea' ? (
        <textarea
          value={form[key] as string}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          rows={rows}
          className="w-full px-4 py-3 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
        />
      ) : (
        <input
          type="text"
          value={form[key] as string}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="w-full px-4 py-3 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      )}
    </div>
  )

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-950">
          {post ? 'Edit Artikel' : 'Buat Artikel Baru'}
        </h1>
        <div className="flex gap-3">
          <button onClick={() => handleSave('draft')} disabled={saving} className="btn-secondary text-sm py-2">
            💾 Simpan Draft
          </button>
          <button onClick={() => handleSave('published')} disabled={saving} className="btn-primary text-sm py-2">
            {saving ? 'Menyimpan...' : '🚀 Publikasikan'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6 space-y-5">
            <h2 className="font-display font-bold text-ink-900">Konten Utama</h2>
            {field('Headline *', 'headline')}
            {field('Slug', 'slug', 'input', 1, 'URL artikel. Kosongkan untuk generate otomatis.')}
            {field('Opening (Paragraf Pembuka) *', 'opening', 'textarea', 6)}
            {field('Summary (Ringkasan) *', 'summary', 'textarea', 3)}
            {field('Main News (Berita Utama) *', 'main_news', 'textarea', 8)}
            {field('Background (Latar Belakang)', 'background', 'textarea', 6)}
            {field('Impact (Dampak)', 'impact', 'textarea', 6)}
            {field('Insight (Analisis)', 'insight', 'textarea', 6)}
            {field('FAQ', 'faq', 'textarea', 8, 'Format: Q: Pertanyaan\\nA: Jawaban')}
            {field('Conclusion (Kesimpulan)', 'conclusion', 'textarea', 5)}
          </div>
        </div>

        {/* Sidebar settings */}
        <div className="space-y-5">
          {/* Publish settings */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-bold text-ink-900">Publikasi</h2>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Tanggal Publikasi</label>
              <input
                type="datetime-local"
                value={form.published_at}
                onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Kategori</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* SEO */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-bold text-ink-900">SEO</h2>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">
                Meta Title <span className="text-ink-400 font-normal">({form.meta_title.length}/60)</span>
              </label>
              <input
                type="text"
                value={form.meta_title}
                maxLength={60}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">
                Meta Description <span className="text-ink-400 font-normal">({form.meta_description.length}/155)</span>
              </label>
              <textarea
                value={form.meta_description}
                maxLength={155}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Focus Keyword</label>
              <input
                type="text"
                value={form.focus_keyword}
                onChange={(e) => setForm({ ...form, focus_keyword: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Tags</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="tag1, tag2, tag3"
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <p className="text-xs font-sans text-ink-500 mt-1">Pisahkan dengan koma</p>
            </div>
          </div>

          {/* Image */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-bold text-ink-900">Gambar</h2>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Image URL</label>
              <input
                type="url"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {form.image_url && (
                <img src={form.image_url} alt="Preview" className="mt-2 rounded-lg w-full h-32 object-cover" />
              )}
            </div>
            {[
              { label: 'Image Alt', key: 'image_alt' as const },
              { label: 'Image Title', key: 'image_title' as const },
              { label: 'Image Caption', key: 'image_caption' as const },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">{label}</label>
                <input
                  type="text"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            ))}
          </div>

          {/* Source */}
          <div className="card p-5 space-y-4">
            <h2 className="font-display font-bold text-ink-900">Sumber</h2>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Nama Sumber</label>
              <input
                type="text"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">URL Sumber</label>
              <input
                type="url"
                value={form.source_url}
                onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
