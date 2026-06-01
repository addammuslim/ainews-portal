import { supabase, supabaseAdmin } from './client'
import type { Post, Category, Comment, Settings, RssSource, PostsQuery } from '@/types'

// ============================================
// POSTS
// ============================================

export async function getPosts(query: PostsQuery = {}) {
  const {
    page = 1,
    limit = 12,
    category,
    tag,
    status = 'published',
    search,
    orderBy = 'published_at',
    orderDir = 'desc',
  } = query

  let q = supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .eq('status', status)
    .order(orderBy, { ascending: orderDir === 'asc' })
    .range((page - 1) * limit, page * limit - 1)

  if (category) q = q.eq('categories.slug', category)
  if (tag) q = q.contains('tags', [tag])
  if (search) q = q.ilike('headline', `%${search}%`)

  const { data, error, count } = await q

  return {
    data: data as Post[] | null,
    error: error?.message || null,
    meta: {
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    },
  }
}

export async function getPostBySlug(slug: string) {
  const { data, error } = await supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  return { data: data as Post | null, error: error?.message || null }
}

export async function getPostById(id: string) {
  const { data, error } = await supabaseAdmin
    .from('posts')
    .select('*, category:categories(id, name, slug)')
    .eq('id', id)
    .single()

  return { data: data as Post | null, error: error?.message || null }
}

export async function getPopularPosts(period: 'today' | 'week' | 'month' | 'all' = 'week', limit = 5) {
  const now = new Date()
  let dateFilter: string | null = null

  if (period === 'today') {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    dateFilter = start.toISOString()
  } else if (period === 'week') {
    const start = new Date(now)
    start.setDate(start.getDate() - 7)
    dateFilter = start.toISOString()
  } else if (period === 'month') {
    const start = new Date(now)
    start.setMonth(start.getMonth() - 1)
    dateFilter = start.toISOString()
  }

  let q = supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)')
    .eq('status', 'published')
    .order('views', { ascending: false })
    .limit(limit)

  if (dateFilter) q = q.gte('published_at', dateFilter)

  const { data, error } = await q
  return { data: data as Post[] | null, error: error?.message || null }
}

export async function getLatestPosts(limit = 10) {
  const { data, error } = await supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit)

  return { data: data as Post[] | null, error: error?.message || null }
}

export async function getPostsByCategory(categorySlug: string, page = 1, limit = 12) {
  const { data: category } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', categorySlug)
    .single()

  if (!category) return { data: null, error: 'Category not found', meta: null }

  const { data, error, count } = await supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .eq('category_id', category.id)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  return {
    data: data as Post[] | null,
    error: error?.message || null,
    meta: { total: count || 0, page, limit, totalPages: Math.ceil((count || 0) / limit) },
  }
}

export async function getPostsByTag(tag: string, page = 1, limit = 12) {
  const { data, error, count } = await supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .contains('tags', [tag])
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  return {
    data: data as Post[] | null,
    error: error?.message || null,
    meta: { total: count || 0, page, limit, totalPages: Math.ceil((count || 0) / limit) },
  }
}

export async function searchPosts(query: string, page = 1, limit = 12) {
  const { data, error, count } = await supabase
    .from('posts')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .eq('status', 'published')
    .or(`headline.ilike.%${query}%,summary.ilike.%${query}%,focus_keyword.ilike.%${query}%`)
    .order('published_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  return {
    data: data as Post[] | null,
    error: error?.message || null,
    meta: { total: count || 0, page, limit, totalPages: Math.ceil((count || 0) / limit) },
  }
}

export async function checkDuplicate(sourceUrl: string, headline: string, slug: string) {
  const { data } = await supabaseAdmin
    .from('posts')
    .select('id')
    .or(`source_url.eq.${sourceUrl},headline.eq.${headline},slug.eq.${slug}`)
    .limit(1)

  return (data?.length || 0) > 0
}

export async function createPost(post: Omit<Post, 'id' | 'views' | 'likes' | 'comments_count' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabaseAdmin
    .from('posts')
    .insert(post)
    .select()
    .single()

  return { data: data as Post | null, error: error?.message || null }
}

export async function updatePost(id: string, updates: Partial<Post>) {
  const { data, error } = await supabaseAdmin
    .from('posts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  return { data: data as Post | null, error: error?.message || null }
}

export async function deletePost(id: string) {
  const { error } = await supabaseAdmin.from('posts').delete().eq('id', id)
  return { error: error?.message || null }
}

export async function incrementViews(slug: string) {
  await supabase.rpc('increment_views', { post_slug: slug })
}

// ============================================
// CATEGORIES
// ============================================

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*, post_count:posts(count)')
    .order('name')

  return { data: data as Category[] | null, error: error?.message || null }
}

export async function getCategoryBySlug(slug: string) {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single()

  return { data: data as Category | null, error: error?.message || null }
}

export async function createCategory(name: string, slug: string, description?: string) {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .insert({ name, slug, description })
    .select()
    .single()

  return { data: data as Category | null, error: error?.message || null }
}

// ============================================
// COMMENTS
// ============================================

export async function getCommentsByPost(postId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .eq('status', 'approved')
    .order('created_at', { ascending: true })

  return { data: data as Comment[] | null, error: error?.message || null }
}

export async function createComment(postId: string, name: string, email: string, comment: string) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, name, email, comment, status: 'pending' })
    .select()
    .single()

  return { data: data as Comment | null, error: error?.message || null }
}

// ============================================
// LIKES
// ============================================

export async function toggleLike(postId: string, ipAddress: string) {
  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('ip_address', ipAddress)
    .single()

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id)
    await supabaseAdmin.rpc('decrement_likes', { post_id: postId })
    return { liked: false }
  } else {
    await supabase.from('likes').insert({ post_id: postId, ip_address: ipAddress })
    await supabaseAdmin.rpc('increment_likes', { post_id: postId })
    return { liked: true }
  }
}

export async function checkLike(postId: string, ipAddress: string) {
  const { data } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('ip_address', ipAddress)
    .single()

  return !!data
}

// ============================================
// SETTINGS
// ============================================

export async function getSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .limit(1)
    .single()

  return { data: data as Settings | null, error: error?.message || null }
}

export async function updateSettings(settings: Partial<Settings>) {
  const { data: existing } = await supabase.from('settings').select('id').limit(1).single()

  if (existing) {
    const { data, error } = await supabaseAdmin
      .from('settings')
      .update(settings)
      .eq('id', existing.id)
      .select()
      .single()
    return { data: data as Settings | null, error: error?.message || null }
  } else {
    const { data, error } = await supabaseAdmin
      .from('settings')
      .insert(settings)
      .select()
      .single()
    return { data: data as Settings | null, error: error?.message || null }
  }
}

// ============================================
// RSS SOURCES
// ============================================

export async function getRssSources() {
  const { data, error } = await supabaseAdmin
    .from('rss_sources')
    .select('*')
    .order('name')

  return { data: data as RssSource[] | null, error: error?.message || null }
}

export async function getActiveRssSources() {
  const { data, error } = await supabaseAdmin
    .from('rss_sources')
    .select('*')
    .eq('status', 'active')

  return { data: data as RssSource[] | null, error: error?.message || null }
}

export async function updateRssSource(id: string, updates: Partial<RssSource>) {
  const { error } = await supabaseAdmin
    .from('rss_sources')
    .update(updates)
    .eq('id', id)

  return { error: error?.message || null }
}
