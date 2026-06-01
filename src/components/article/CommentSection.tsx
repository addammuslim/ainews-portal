'use client'

import { useState, useEffect } from 'react'
import type { Comment } from '@/types'
import { formatDate } from '@/utils/date'

interface CommentSectionProps {
  postId: string
}

export default function CommentSection({ postId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', comment: '' })

  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then((r) => r.json())
      .then((d) => setComments(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [postId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.comment) return
    setSubmitting(true)

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, ...form }),
      })

      if (res.ok) {
        setSuccess(true)
        setForm({ name: '', email: '', comment: '' })
      }
    } catch {}

    setSubmitting(false)
  }

  return (
    <div className="mt-10 pt-8 border-t border-ink-100">
      <h2 className="font-display text-2xl font-bold text-ink-950 mb-6">
        Komentar ({comments.length})
      </h2>

      {/* Comment list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 skeleton rounded-xl" />
          ))}
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-4 mb-8">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-ink-50 rounded-xl p-5 border border-ink-100">
              <div className="flex items-center justify-between mb-2">
                <span className="font-sans font-semibold text-ink-900">{comment.name}</span>
                <time className="text-xs font-sans text-ink-500">{formatDate(comment.created_at)}</time>
              </div>
              <p className="text-ink-700 leading-relaxed">{comment.comment}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-ink-500 font-sans text-sm mb-8">Belum ada komentar. Jadilah yang pertama!</p>
      )}

      {/* Comment form */}
      <div className="bg-ink-50 rounded-2xl p-6 border border-ink-100">
        <h3 className="font-display font-bold text-lg text-ink-950 mb-4">Tinggalkan Komentar</h3>

        {success ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700 font-sans">
            ✅ Komentar berhasil dikirim! Menunggu moderasi.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Nama *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  placeholder="Nama kamu"
                />
              </div>
              <div>
                <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  placeholder="email@kamu.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">Komentar *</label>
              <textarea
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                required
                rows={4}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white resize-none"
                placeholder="Tulis komentarmu di sini..."
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? 'Mengirim...' : 'Kirim Komentar'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
