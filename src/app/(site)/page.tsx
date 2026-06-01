import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getLatestPosts, getPopularPosts, getCategories, getSettings } from '@/lib/supabase/queries'
import HeroNews from '@/components/home/HeroNews'
import BreakingNews from '@/components/home/BreakingNews'
import PostGrid from '@/components/home/PostGrid'
import PopularSidebar from '@/components/home/PopularSidebar'
import CategoryBlocks from '@/components/home/CategoryBlocks'
import AdBanner from '@/components/ui/AdBanner'

export const revalidate = 300 // ISR: 5 minutes

export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await getSettings()
  return {
    title: settings?.site_name || 'AI News Portal',
    description: settings?.site_description || 'Berita terkini Indonesia',
  }
}

export default async function Homepage() {
  const [
    { data: latestPosts },
    { data: popularPosts },
    { data: categories },
    { data: settings },
  ] = await Promise.all([
    getLatestPosts(20),
    getPopularPosts('week', 5),
    getCategories(),
    getSettings(),
  ])

  const heroPosts = latestPosts?.slice(0, 5) || []
  const breakingPosts = latestPosts?.slice(0, 8) || []
  const trendingPosts = latestPosts?.slice(5, 14) || []
  const latestGrid = latestPosts?.slice(0, 12) || []

  return (
    <>
      {/* Breaking News Ticker */}
      <BreakingNews posts={breakingPosts} />

      <div className="container-site py-8">
        {/* Hero Section */}
        <section className="mb-10">
          <HeroNews posts={heroPosts} />
        </section>

        {/* Adsense Header */}
        {settings?.adsense_header && (
          <AdBanner html={settings.adsense_header} className="mb-10" />
        )}

        {/* Main content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Trending News */}
          <div className="lg:col-span-2">
            <h2 className="section-title">🔥 Berita Terkini</h2>
            <PostGrid posts={trendingPosts} />
          </div>

          {/* Popular Sidebar */}
          <div>
            <h2 className="section-title">📈 Terpopuler</h2>
            <PopularSidebar posts={popularPosts || []} />
          </div>
        </div>

        {/* Adsense Middle */}
        {settings?.adsense_middle && (
          <AdBanner html={settings.adsense_middle} className="mb-10" />
        )}

        {/* Latest News Grid */}
        <section className="mb-10">
          <h2 className="section-title">📰 Berita Terbaru</h2>
          <PostGrid posts={latestGrid} columns={4} />
        </section>

        {/* Category Blocks */}
        {categories && categories.length > 0 && (
          <section className="mb-10">
            <h2 className="section-title">📂 Kategori Berita</h2>
            <Suspense fallback={<div className="h-48 skeleton rounded-xl" />}>
              <CategoryBlocks categories={categories.slice(0, 6)} />
            </Suspense>
          </section>
        )}

        {/* Adsense Footer */}
        {settings?.adsense_footer && (
          <AdBanner html={settings.adsense_footer} className="mb-10" />
        )}
      </div>
    </>
  )
}
