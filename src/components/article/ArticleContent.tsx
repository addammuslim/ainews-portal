'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Post, Settings } from '@/types'
import { formatDate, timeAgo } from '@/utils/date'
import AdBanner from '@/components/ui/AdBanner'
import LikeButton from '@/components/ui/LikeButton'
import ShareButtons from '@/components/ui/ShareButtons'
import CommentSection from '@/components/article/CommentSection'
import ReadingProgress from '@/components/ui/ReadingProgress'

interface ArticleContentProps {
  post: Post
  settings: Settings | null
}

function parseSection(text: string) {
  // Convert FAQ Q: A: format to readable HTML
  if (text.includes('Q:') && text.includes('A:')) {
    const faqs = text.split(/Q:\s+/).filter(Boolean)
    return (
      <div className="space-y-4">
        {faqs.map((faq, i) => {
          const [question, ...answerParts] = faq.split(/A:\s+/)
          const answer = answerParts.join('A: ').trim()
          return (
            <div key={i} className="bg-ink-50 rounded-xl p-5 border border-ink-100">
              <p className="font-display font-semibold text-ink-900 mb-2">❓ {question.trim()}</p>
              <p className="text-ink-700 leading-relaxed">{answer}</p>
            </div>
          )
        })}
      </div>
    )
  }
  return <div className="leading-relaxed whitespace-pre-line">{text}</div>
}

export default function ArticleContent({ post, settings }: ArticleContentProps) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || ''

  useEffect(() => {
    // Track view
    fetch('/api/tracking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'view', slug: post.slug }),
    }).catch(() => {})
  }, [post.slug])

  return (
    <>
      <ReadingProgress />

      {/* Category + Meta */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {post.category && (
          <Link href={`/kategori/${post.category.slug}`} className="badge-brand">
            {post.category.name}
          </Link>
        )}
        <time dateTime={post.published_at || post.created_at} className="text-sm font-sans text-ink-500">
          {formatDate(post.published_at || post.created_at)}
        </time>
        <span className="text-sm font-sans text-ink-400">·</span>
        <span className="text-sm font-sans text-ink-500">{timeAgo(post.published_at || post.created_at)}</span>
      </div>

      {/* Headline */}
      <h1 className="font-display text-3xl md:text-4xl font-bold text-ink-950 leading-tight mb-5 text-balance">
        {post.headline}
      </h1>

      {/* Summary */}
      <p className="text-lg text-ink-600 leading-relaxed mb-6 font-body border-l-4 border-brand-400 pl-4">
        {post.summary}
      </p>

      {/* Stats & Actions */}
      <div className="flex items-center justify-between mb-6 py-4 border-y border-ink-100">
        <div className="flex items-center gap-4 text-sm font-sans text-ink-500">
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {post.views.toLocaleString('id-ID')} views
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {post.comments_count} komentar
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LikeButton postId={post.id} initialLikes={post.likes} />
          <ShareButtons url={`${siteUrl}/${post.slug}`} title={post.headline} />
        </div>
      </div>

      {/* Hero Image */}
      <figure className="mb-8 rounded-2xl overflow-hidden">
        <Image
          src={post.image_url}
          alt={post.image_alt}
          title={post.image_title}
          width={1200}
          height={630}
          className="w-full object-cover"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px"
        />
        {post.image_caption && (
          <figcaption className="text-sm font-sans text-ink-500 text-center mt-3 italic">
            {post.image_caption}
          </figcaption>
        )}
      </figure>

      {/* Article Body */}
      <div className="article-body font-body text-ink-800 text-lg">
        {/* Opening */}
        <section className="mb-8">
          <div className="whitespace-pre-line leading-relaxed">{post.opening}</div>
        </section>

        {/* Adsense after opening */}
        {settings?.adsense_header && (
          <AdBanner html={settings.adsense_header} className="my-8" />
        )}

        {/* Main News */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-ink-950 mb-4">Fakta Lengkap</h2>
          <div className="whitespace-pre-line leading-relaxed">{post.main_news}</div>
        </section>

        {/* Background */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-ink-950 mb-4">Latar Belakang</h2>
          <div className="whitespace-pre-line leading-relaxed">{post.background}</div>
        </section>

        {/* Adsense middle */}
        {settings?.adsense_middle && (
          <AdBanner html={settings.adsense_middle} className="my-8" />
        )}

        {/* Impact */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-ink-950 mb-4">Dampak & Implikasi</h2>
          <div className="whitespace-pre-line leading-relaxed">{post.impact}</div>
        </section>

        {/* Insight */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-ink-950 mb-4">Analisis & Perspektif</h2>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
            <div className="whitespace-pre-line leading-relaxed">{post.insight}</div>
          </div>
        </section>

        {/* FAQ */}
        {post.faq && (
          <section className="mb-8">
            <h2 className="font-display text-2xl font-bold text-ink-950 mb-6">Pertanyaan Umum</h2>
            {parseSection(post.faq)}
          </section>
        )}

        {/* Adsense before conclusion */}
        {settings?.adsense_footer && (
          <AdBanner html={settings.adsense_footer} className="my-8" />
        )}

        {/* Conclusion */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-ink-950 mb-4">Kesimpulan</h2>
          <div className="whitespace-pre-line leading-relaxed">{post.conclusion}</div>
        </section>

        {/* Source */}
        <div className="bg-ink-50 rounded-xl p-5 border border-ink-200 mt-8">
          <p className="text-sm font-sans text-ink-600">
            <strong>Sumber:</strong>{' '}
            <a href={post.source_url} target="_blank" rel="noopener noreferrer nofollow"
              className="text-brand-600 hover:underline">
              {post.source}
            </a>
          </p>
        </div>
      </div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="mt-8 pt-6 border-t border-ink-100">
          <p className="font-sans font-semibold text-sm text-ink-700 mb-3">Tag:</p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tag/${encodeURIComponent(tag)}`}
                className="px-3 py-1.5 text-sm font-sans bg-ink-100 text-ink-700 rounded-full hover:bg-brand-100 hover:text-brand-700 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Comment Section */}
      <CommentSection postId={post.id} />
    </>
  )
}
