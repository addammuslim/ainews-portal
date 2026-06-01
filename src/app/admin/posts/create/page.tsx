import { getCategories } from '@/lib/supabase/queries'
import PostEditor from '@/components/admin/PostEditor'

export default async function CreatePostPage() {
  const { data: categories } = await getCategories()
  return <PostEditor categories={categories || []} />
}
