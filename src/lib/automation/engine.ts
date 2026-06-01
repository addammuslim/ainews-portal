import { fetchRssFeed } from '@/lib/rss/parser'
import { rewriteArticle, generateCategoryFromTitle } from '@/lib/ai/rewriter'
import { uploadImageFromUrl, DEFAULT_IMAGE } from '@/lib/cloudinary/upload'
import {
  checkDuplicate,
  createPost,
  getActiveRssSources,
  updateRssSource,
  getCategories,
  createCategory,
} from '@/lib/supabase/queries'
import { generateSlug } from '@/utils/slug'
import type { AutomationResult, RssItem } from '@/types'

// Map category name to category ID from database
async function getCategoryId(categoryName: string): Promise<string | null> {
  const { data: categories } = await getCategories()
  if (!categories) return null

  const sluggedName = generateSlug(categoryName)
  const existing = categories.find(
    (c) => generateSlug(c.name) === sluggedName || generateSlug(c.slug) === sluggedName
  )

  if (existing) return existing.id

  // Create new category
  const { data: newCat } = await createCategory(
    categoryName,
    sluggedName
  )

  return newCat?.id || null
}

// Process single RSS item
async function processRssItem(item: RssItem): Promise<'success' | 'duplicate' | 'failed'> {
  try {
    // 1. Check for duplicate
    const tempSlug = generateSlug(item.title)
    const isDuplicate = await checkDuplicate(item.link, item.title, tempSlug)

    if (isDuplicate) {
      console.log(`[SKIP] Duplicate: ${item.title.substring(0, 50)}`)
      return 'duplicate'
    }

    // 2. AI Rewrite
    console.log(`[AI] Rewriting: ${item.title.substring(0, 50)}...`)
    const article = await rewriteArticle(item)

    if (!article) {
      console.error(`[FAIL] AI rewrite failed for: ${item.title}`)
      return 'failed'
    }

    // 3. Check slug duplicate after AI generation
    const slugDuplicate = await checkDuplicate(item.link, article.headline, article.slug)
    if (slugDuplicate) {
      article.slug = `${article.slug}-${Date.now()}`
    }

    // 4. Upload image to Cloudinary
    let imageUrl = DEFAULT_IMAGE
    if (item.image) {
      console.log(`[IMAGE] Uploading: ${item.image.substring(0, 50)}...`)
      imageUrl = await uploadImageFromUrl(item.image)
    }

    // 5. Determine category
    const categoryName = item.category || await generateCategoryFromTitle(article.headline)
    const categoryId = await getCategoryId(categoryName)

    // 6. Save to database
    const { data: post, error } = await createPost({
      headline: article.headline,
      slug: article.slug,
      opening: article.opening,
      summary: article.summary,
      main_news: article.main_news,
      background: article.background,
      impact: article.impact,
      insight: article.insight,
      faq: article.faq,
      conclusion: article.conclusion,
      meta_title: article.meta_title,
      meta_description: article.meta_description,
      focus_keyword: article.focus_keyword,
      tags: article.tags,
      image_url: imageUrl,
      image_alt: article.image_alt,
      image_title: article.image_title,
      image_caption: article.image_caption,
      source: item.source,
      source_url: item.link,
      category_id: categoryId,
      status: 'published',
      published_at: new Date(item.pubDate).toISOString(),
    })

    if (error || !post) {
      console.error(`[FAIL] DB save failed:`, error)
      return 'failed'
    }

    console.log(`[OK] Published: ${article.headline.substring(0, 50)}`)
    return 'success'
  } catch (error) {
    console.error('[FAIL] Process error:', error)
    return 'failed'
  }
}

// Main automation function
export async function runAutomation(): Promise<AutomationResult> {
  const result: AutomationResult = {
    fetched: 0,
    skipped: 0,
    processed: 0,
    failed: 0,
    errors: [],
  }

  console.log('[AUTOMATION] Starting...')

  // Get active RSS sources from database
  const { data: rssSources } = await getActiveRssSources()

  if (!rssSources || rssSources.length === 0) {
    result.errors.push('No active RSS sources found')
    return result
  }

  for (const source of rssSources) {
    console.log(`\n[RSS] Fetching: ${source.name}`)

    const items = await fetchRssFeed(source.url, source.name)
    console.log(`[RSS] Found ${items.length} items from ${source.name}`)

    result.fetched += items.length

    // Process up to 5 items per source per run (to avoid rate limits)
    const itemsToProcess = items.slice(0, 5)

    for (const item of itemsToProcess) {
      const status = await processRssItem(item)

      if (status === 'success') result.processed++
      else if (status === 'duplicate') result.skipped++
      else {
        result.failed++
        result.errors.push(`Failed: ${item.title.substring(0, 50)}`)
      }

      // Rate limit delay between AI calls
      await new Promise((r) => setTimeout(r, 2000))
    }

    // Update last fetched
    await updateRssSource(source.id, {
      last_fetched: new Date().toISOString(),
      articles_fetched: source.articles_fetched + result.processed,
    })
  }

  console.log(`\n[AUTOMATION] Done. Processed: ${result.processed}, Skipped: ${result.skipped}, Failed: ${result.failed}`)

  return result
}
