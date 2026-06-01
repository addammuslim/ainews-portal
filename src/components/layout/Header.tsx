'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Category, Settings } from '@/types'

interface HeaderProps {
  categories: Category[]
  settings: Settings | null
}

export default function Header({ categories, settings }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const pathname = usePathname()

  const siteName = settings?.site_name || 'AI News'

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQ.trim()) {
      window.location.href = `/pencarian?q=${encodeURIComponent(searchQ.trim())}`
    }
  }

  return (
    <>
      {/* Top bar */}
      <div className="bg-ink-950 text-ink-300 text-xs font-sans py-1.5">
        <div className="container-site flex items-center justify-between">
          <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <div className="flex items-center gap-4">
            {settings?.social_facebook && (
              <a href={settings.social_facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Facebook</a>
            )}
            {settings?.social_twitter && (
              <a href={settings.social_twitter} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Twitter/X</a>
            )}
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="bg-white border-b border-ink-200 sticky top-0 z-40 shadow-sm">
        <div className="container-site">
          {/* Logo row */}
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-display font-bold text-sm">AI</span>
              </div>
              <span className="font-display font-bold text-xl text-ink-950">{siteName}</span>
            </Link>

            <div className="flex items-center gap-3">
              {/* Search button */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-lg hover:bg-ink-100 transition-colors text-ink-600"
                aria-label="Search"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-ink-100 transition-colors text-ink-600"
                aria-label="Menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  }
                </svg>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-1 pb-0 border-t border-ink-100 overflow-x-auto">
            <Link
              href="/"
              className={`px-3 py-3 text-sm font-sans font-semibold whitespace-nowrap transition-colors border-b-2 ${
                pathname === '/'
                  ? 'text-brand-600 border-brand-600'
                  : 'text-ink-700 hover:text-brand-600 border-transparent hover:border-brand-300'
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/populer"
              className={`px-3 py-3 text-sm font-sans font-semibold whitespace-nowrap transition-colors border-b-2 ${
                pathname === '/populer'
                  ? 'text-brand-600 border-brand-600'
                  : 'text-ink-700 hover:text-brand-600 border-transparent hover:border-brand-300'
              }`}
            >
              Terpopuler
            </Link>
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/kategori/${cat.slug}`}
                className={`px-3 py-3 text-sm font-sans font-semibold whitespace-nowrap transition-colors border-b-2 ${
                  pathname === `/kategori/${cat.slug}`
                    ? 'text-brand-600 border-brand-600'
                    : 'text-ink-700 hover:text-brand-600 border-transparent hover:border-brand-300'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-t border-ink-100 bg-white p-4">
            <form onSubmit={handleSearch} className="container-site">
              <div className="flex gap-2">
                <input
                  type="search"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Cari berita..."
                  autoFocus
                  className="flex-1 px-4 py-2.5 border border-ink-200 rounded-lg font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button type="submit" className="btn-primary py-2.5 px-5 text-sm">
                  Cari
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-ink-100 bg-white">
            <div className="container-site py-4 flex flex-col gap-1">
              <Link href="/" className="px-3 py-2 font-sans font-semibold text-ink-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors" onClick={() => setMobileOpen(false)}>
                Beranda
              </Link>
              <Link href="/populer" className="px-3 py-2 font-sans font-semibold text-ink-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors" onClick={() => setMobileOpen(false)}>
                Terpopuler
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/kategori/${cat.slug}`}
                  className="px-3 py-2 font-sans font-semibold text-ink-700 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  )
}
