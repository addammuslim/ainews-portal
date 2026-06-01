import { supabaseAdmin } from '@/lib/supabase/client'
import { revalidatePath } from 'next/cache'

async function moderateComment(formData: FormData) {
  'use server'
  const id = formData.get('id') as string
  const action = formData.get('action') as string

  if (action === 'approve') {
    await supabaseAdmin.from('comments').update({ status: 'approved' }).eq('id', id)
  } else if (action === 'reject') {
    await supabaseAdmin.from('comments').update({ status: 'rejected' }).eq('id', id)
  } else if (action === 'delete') {
    await supabaseAdmin.from('comments').delete().eq('id', id)
  }
  revalidatePath('/admin/comments')
}

interface Props {
  searchParams: Promise<{ status?: string }>
}

export default async function AdminCommentsPage({ searchParams }: Props) {
  const { status = 'pending' } = await searchParams

  const { data: comments, count } = await supabaseAdmin
    .from('comments')
    .select('*, post:posts(headline, slug)', { count: 'exact' })
    .eq('status', status)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-950">Komentar ({count || 0})</h1>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6">
        {['pending', 'approved', 'rejected'].map((s) => (
          <a
            key={s}
            href={`/admin/comments?status=${s}`}
            className={`px-4 py-2 rounded-lg text-sm font-sans font-semibold transition-colors capitalize ${
              status === s
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-ink-200 text-ink-700 hover:bg-ink-50'
            }`}
          >
            {s}
          </a>
        ))}
      </div>

      <div className="space-y-4">
        {(comments || []).map((comment: any) => (
          <div key={comment.id} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-sans font-semibold text-ink-900">{comment.name}</span>
                  <span className="text-sm font-sans text-ink-500">{comment.email}</span>
                  <span className="text-xs font-sans text-ink-400">
                    {new Date(comment.created_at).toLocaleDateString('id-ID')}
                  </span>
                </div>
                <p className="text-ink-700 mb-3">{comment.comment}</p>
                <p className="text-xs font-sans text-ink-500">
                  Artikel: <a href={`/${comment.post?.slug}`} target="_blank" className="text-brand-600 hover:underline">
                    {comment.post?.headline}
                  </a>
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {status === 'pending' && (
                  <>
                    <form action={moderateComment}>
                      <input type="hidden" name="id" value={comment.id} />
                      <input type="hidden" name="action" value="approve" />
                      <button type="submit" className="px-3 py-1.5 text-xs font-sans font-semibold bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                        ✅ Approve
                      </button>
                    </form>
                    <form action={moderateComment}>
                      <input type="hidden" name="id" value={comment.id} />
                      <input type="hidden" name="action" value="reject" />
                      <button type="submit" className="px-3 py-1.5 text-xs font-sans font-semibold bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                        ❌ Reject
                      </button>
                    </form>
                  </>
                )}
                <form action={moderateComment}>
                  <input type="hidden" name="id" value={comment.id} />
                  <input type="hidden" name="action" value="delete" />
                  <button type="submit" className="px-3 py-1.5 text-xs font-sans font-semibold bg-ink-100 text-ink-700 rounded-lg hover:bg-ink-200 transition-colors">
                    🗑 Hapus
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {!comments?.length && (
          <div className="card p-12 text-center text-ink-500 font-sans">
            Tidak ada komentar {status}.
          </div>
        )}
      </div>
    </div>
  )
}
