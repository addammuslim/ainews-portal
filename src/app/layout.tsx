import type { Metadata } from 'next'
import { Playfair_Display, Source_Serif_4, Inter, JetBrains_Mono } from 'next/font/google'
import { getSettings } from '@/lib/supabase/queries'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-source-serif',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await getSettings()

  const siteName = settings?.site_name || process.env.NEXT_PUBLIC_SITE_NAME || 'AI News Portal'
  const siteDescription = settings?.site_description || 'Portal berita Indonesia terpercaya dengan AI'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://localhost:3000'

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description: siteDescription,
    keywords: ['berita', 'Indonesia', 'terkini', 'AI', 'portal berita'],
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      url: siteUrl,
      siteName,
      title: siteName,
      description: siteDescription,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description: siteDescription,
    },
    alternates: {
      types: {
        'application/rss+xml': `${siteUrl}/feed.xml`,
      },
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${playfair.variable} ${sourceSerif.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="bg-ink-50 text-ink-950 antialiased">
        {children}
      </body>
    </html>
  )
}
