import Link from 'next/link'
import type { Category, Settings } from '@/types'

interface FooterProps {
  categories: Category[]
  settings: Settings | null
}

export default function Footer({ categories, settings }: FooterProps) {
  const siteName = settings?.site_name || 'AI News'
  const year = new Date().getFullYear()

  return (
    <footer className="bg-ink-950 text-ink-300">
      <div className="container-site py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-display font-bold text-sm">AI</span>
              </div>
              <span className="font-display font-bold text-xl text-white">{siteName}</span>
            </Link>
            <p className="text-sm leading-relaxed mb-4 max-w-sm">
              {settings?.site_description || 'Portal berita Indonesia yang menghadirkan informasi terkini, akurat, dan terpercaya.'}
            </p>
            <div className="flex gap-3">
              {settings?.social_facebook && (
                <a href={settings.social_facebook} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-ink-800 hover:bg-brand-600 flex items-center justify-center transition-colors">
                  <span className="text-sm font-bold">f</span>
                </a>
              )}
              {settings?.social_twitter && (
                <a href={settings.social_twitter} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-ink-800 hover:bg-brand-600 flex items-center justify-center transition-colors">
                  <span className="text-sm font-bold">𝕏</span>
                </a>
              )}
            </div>
          </div>

          {/* Kategori */}
          <div>
            <h3 className="font-sans font-bold text-white mb-4 uppercase text-xs tracking-wider">Kategori</h3>
            <ul className="space-y-2">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/kategori/${cat.slug}`}
                    className="text-sm hover:text-brand-400 transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-sans font-bold text-white mb-4 uppercase text-xs tracking-wider">Navigasi</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm hover:text-brand-400 transition-colors">Beranda</Link></li>
              <li><Link href="/populer" className="text-sm hover:text-brand-400 transition-colors">Terpopuler</Link></li>
              <li><Link href="/pencarian" className="text-sm hover:text-brand-400 transition-colors">Pencarian</Link></li>
              <li><Link href="/sitemap.xml" className="text-sm hover:text-brand-400 transition-colors">Sitemap</Link></li>
              <li><Link href="/kebijakan-privasi" className="text-sm hover:text-brand-400 transition-colors">Kebijakan Privasi</Link></li>
              <li><Link href="/tentang-kami" className="text-sm hover:text-brand-400 transition-colors">Tentang Kami</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ink-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ink-500">
            © {year} {siteName}. {settings?.footer_text || 'Semua hak dilindungi.'}
          </p>
          <p className="text-xs text-ink-600">
            Ditenagai AI · Berita Terpercaya
          </p>
        </div>
      </div>
    </footer>
  )
}
