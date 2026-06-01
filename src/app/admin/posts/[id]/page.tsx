import { notFound } from 'next/navigation'
import { getPostById, getCategories } from '@/lib/supabase/queries'
import PostEditor from '@/components/admin/PostEditor'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditPostPage({ params }: Props) {
  const { id } = await params
  const [{ data: post }, { data: categories }] = await Promise.all([
    getPostById(id),
    getCategories(),
  ])

  if (!post) notFound()

  return <PostEditor post={post} categories={categories || []} />
}
