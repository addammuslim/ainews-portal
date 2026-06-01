// ============================================
// DATABASE TYPES
// ============================================

export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived'

export interface Post {
  id: string
  headline: string
  slug: string
  opening: string
  summary: string
  main_news: string
  background: string
  impact: string
  insight: string
  faq: string
  conclusion: string
  meta_title: string
  meta_description: string
  focus_keyword: string
  tags: string[]
  image_url: string
  image_alt: string
  image_title: string
  image_caption: string
  source: string
  source_url: string
  category_id: string | null
  category?: Category
  views: number
  likes: number
  comments_count: number
  status: PostStatus
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  post_count?: number
  created_at: string
}

export interface Comment {
  id: string
  post_id: string
  name: string
  email: string
  comment: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export interface Like {
  id: string
  post_id: string
  ip_address: string
  created_at: string
}

export interface Settings {
  id: string
  site_name: string
  site_description: string
  site_url: string
  adsense_header: string | null
  adsense_middle: string | null
  adsense_footer: string | null
  logo_url: string | null
  favicon_url: string | null
  social_facebook: string | null
  social_twitter: string | null
  social_instagram: string | null
  footer_text: string | null
}

export interface RssSource {
  id: string
  name: string
  url: string
  category_id: string | null
  status: 'active' | 'inactive'
  last_fetched: string | null
  articles_fetched: number
  created_at: string
}

// ============================================
// RSS TYPES
// ============================================

export interface RssItem {
  title: string
  description: string
  link: string
  pubDate: string
  image: string | null
  source: string
  category: string | null
}

// ============================================
// AI TYPES
// ============================================

export interface AIArticle {
  headline: string
  opening: string
  summary: string
  main_news: string
  background: string
  impact: string
  insight: string
  faq: string
  conclusion: string
  meta_title: string
  meta_description: string
  focus_keyword: string
  tags: string[]
  image_alt: string
  image_title: string
  image_caption: string
  slug: string
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T> {
  data: T | null
  error: string | null
  meta?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface PostsQuery {
  page?: number
  limit?: number
  category?: string
  tag?: string
  status?: PostStatus
  search?: string
  orderBy?: 'created_at' | 'views' | 'likes' | 'published_at'
  orderDir?: 'asc' | 'desc'
}

// ============================================
// AUTOMATION TYPES
// ============================================

export interface AutomationResult {
  fetched: number
  skipped: number
  processed: number
  failed: number
  errors: string[]
}
