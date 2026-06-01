import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

// Simple cookie-based admin auth check
async function isAuthenticated() {
  const cookieStore = await cookies()
  return cookieStore.get('admin_session')?.value === process.env.ADMIN_PASSWORD
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAuthenticated()
  if (!authed) redirect('/admin/login')

  const nav = [
    { href: '/admin', label: '📊 Dashboard', exact: true },
    { href: '/admin/posts', label: '📝 Artikel' },
    { href: '/admin/posts/create', label: '✏️ Buat Artikel' },
    { href: '/admin/categories', label: '📂 Kategori' },
    { href: '/admin/comments', label: '💬 Komentar' },
    { href: '/admin/rss-sources', label: '📡 RSS Sources' },
    { href: '/admin/settings', label: '⚙️ Pengaturan' },
  ]

  return (
    <div className="min-h-screen bg-ink-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-ink-950 text-ink-300 flex-shrink-0 hidden lg:flex flex-col">
        <div className="p-6 border-b border-ink-800">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="font-display font-bold text-white text-lg">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-sans font-medium hover:bg-ink-800 hover:text-white transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-ink-800">
          <Link href="/admin/logout" className="flex items-center gap-2 px-4 py-2.5 text-sm font-sans text-ink-400 hover:text-white transition-colors">
            🚪 Logout
          </Link>
          <Link href="/" target="_blank" className="flex items-center gap-2 px-4 py-2.5 text-sm font-sans text-ink-400 hover:text-white transition-colors">
            🌐 Lihat Website
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-ink-200 px-6 py-4 flex items-center justify-between">
          <h1 className="font-sans font-bold text-ink-800">Admin Panel</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm font-sans text-ink-500">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
