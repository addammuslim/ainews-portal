import Parser from 'rss-parser'
import type { RssItem } from '@/types'

type CustomFeed = {
  title: string
  description: string
}

type CustomItem = {
  title: string
  link: string
  pubDate: string
  content: string
  contentSnippet: string
  'media:content': { $: { url: string } }
  'media:thumbnail': { $: { url: string } }
  enclosure: { url: string; type: string }
  description: string
}

const parser = new Parser<CustomFeed, CustomItem>({
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['media:thumbnail', 'media:thumbnail'],
      ['enclosure', 'enclosure'],
    ],
  },
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)',
    Accept: 'application/rss+xml, application/xml, text/xml',
  },
})

// Extract image from multiple possible sources in RSS item
function extractImage(item: CustomItem): string | null {
  // Priority 1: media:content
  if (item['media:content']?.['$']?.url) {
    return item['media:content']['$'].url
  }

  // Priority 2: media:thumbnail
  if (item['media:thumbnail']?.['$']?.url) {
    return item['media:thumbnail']['$'].url
  }

  // Priority 3: enclosure (image type)
  if (item.enclosure?.url && item.enclosure?.type?.startsWith('image/')) {
    return item.enclosure.url
  }

  // Priority 4: Parse image from description HTML
  const descHtml = item.description || item.content || ''
  const imgMatch = descHtml.match(/<img[^>]+src=["']([^"']+)["']/i)
  if (imgMatch) return imgMatch[1]

  return null
}

// Clean HTML from description
function cleanDescription(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 500)
}

export async function fetchRssFeed(feedUrl: string, sourceName: string): Promise<RssItem[]> {
  try {
    const feed = await parser.parseURL(feedUrl)
    const items: RssItem[] = []

    for (const item of feed.items) {
      if (!item.title || !item.link) continue

      const image = extractImage(item as unknown as CustomItem)
      const description = cleanDescription(
        item.contentSnippet || item.description || ''
      )

      items.push({
        title: item.title.trim(),
        description,
        link: item.link,
        pubDate: item.pubDate || new Date().toISOString(),
        image,
        source: sourceName,
        category: null,
      })
    }

    return items
  } catch (error) {
    console.error(`Error fetching RSS from ${feedUrl}:`, error)
    return []
  }
}

// Default RSS sources (can be overridden by database)
export const DEFAULT_RSS_SOURCES = [
  {
    name: 'CNBC Indonesia',
    url: 'https://www.cnbcindonesia.com/rss',
    category: 'Ekonomi',
  },
  {
    name: 'Kompas',
    url: 'https://rss.kompas.com/index.php/section/news',
    category: 'Nasional',
  },
  {
    name: 'Detik',
    url: 'https://rss.detik.com/index.php/detik_news',
    category: 'Nasional',
  },
  {
    name: 'Tempo',
    url: 'https://rss.tempo.co/',
    category: 'Nasional',
  },
  {
    name: 'Antara',
    url: 'https://www.antaranews.com/rss/terkini.xml',
    category: 'Nasional',
  },
  {
    name: 'Kumparan',
    url: 'https://kumparan.com/kumparannews/rss',
    category: 'Nasional',
  },
]
