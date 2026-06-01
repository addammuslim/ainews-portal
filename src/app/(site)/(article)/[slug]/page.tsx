import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPostBySlug, getLatestPosts, getSettings } from '@/lib/supabase/queries'
import ArticleContent from '@/components/article/ArticleContent'
import ArticleSidebar from '@/components/article/ArticleSidebar'
import RelatedPosts from '@/components/article/RelatedPosts'
import AdBanner from '@/components/ui/AdBanner'
import { formatDate } from '@/utils/date'

export const revalidate = 3600 // ISR: 1 hour

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { data: post } = await getPostBySlug(slug)

  if (!post) return { title: 'Artikel Tidak Ditemukan' }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

  return {
    title: post.meta_title || post.headline,
    description: post.meta_description || post.summary,
    keywords: post.tags,
    openGraph: {
      type: 'article',
      title: post.meta_title || post.headline,
      description: post.meta_description || post.summary,
      url: `${siteUrl}/${post.slug}`,
      images: [
        {
          url: post.image_url,
          width: 1200,
          height: 630,
          alt: post.image_alt,
        },
      ],
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
      section: post.category?.name,
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.meta_title || post.headline,
      description: post.meta_description || post.summary,
      images: [post.image_url],
    },
    alternates: {
      canonical: `${siteUrl}/${post.slug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const [{ data: post }, { data: relatedPosts }, { data: settings }] = await Promise.all([
    getPostBySlug(slug),
    getLatestPosts(6),
    getSettings(),
  ])

  if (!post) notFound()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'
  const siteName = settings?.site_name || 'AI News'

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        '@id': `${siteUrl}/${post.slug}#article`,
        headline: post.headline,
        description: post.meta_description || post.summary,
        image: {
          '@type': 'ImageObject',
          url: post.image_url,
          width: 1200,
          height: 630,
          caption: post.image_caption,
        },
        datePublished: post.published_at || post.created_at,
        dateModified: post.updated_at,
        author: {
          '@type': 'Organization',
          name: siteName,
          url: siteUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: siteName,
          url: siteUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/logo.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${siteUrl}/${post.slug}`,
        },
        keywords: post.tags?.join(', '),
        articleSection: post.category?.name,
        inLanguage: 'id-ID',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: siteUrl },
          post.category && {
            '@type': 'ListItem',
            position: 2,
            name: post.category.name,
            item: `${siteUrl}/kategori/${post.category.slug}`,
          },
          { '@type': 'ListItem', position: post.category ? 3 : 2, name: post.headline, item: `${siteUrl}/${post.slug}` },
        ].filter(Boolean),
      },
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
        sameAs: [
          settings?.social_facebook,
          settings?.social_twitter,
        ].filter(Boolean),
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-site py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm font-sans text-ink-500 mb-6" aria-label="Breadcrumb">
          <a href="/" className="hover:text-brand-600 transition-colors">Beranda</a>
          <span>/</span>
          {post.category && (
            <>
              <a href={`/kategori/${post.category.slug}`} className="hover:text-brand-600 transition-colors">
                {post.category.name}
              </a>
              <span>/</span>
            </>
          )}
          <span className="text-ink-400 line-clamp-1">{post.headline}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Article */}
          <article className="lg:col-span-2">
            <ArticleContent post={post} settings={settings} />
          </article>

          {/* Sidebar */}
          <aside>
            <ArticleSidebar currentPostId={post.id} />
          </aside>
        </div>

        {/* Related Posts */}
        {relatedPosts && relatedPosts.length > 0 && (
          <section className="mt-12">
            <h2 className="section-title">Berita Lainnya</h2>
            <RelatedPosts posts={relatedPosts.filter((p) => p.id !== post.id).slice(0, 4)} />
          </section>
        )}
      </div>
    </>
  )
}
