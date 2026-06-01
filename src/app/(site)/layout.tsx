import { getCategories, getSettings } from '@/lib/supabase/queries'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ data: categories }, { data: settings }] = await Promise.all([
    getCategories(),
    getSettings(),
  ])

  return (
    <div className="min-h-screen flex flex-col">
      <Header categories={categories || []} settings={settings} />
      <main className="flex-1">
        {children}
      </main>
      <Footer categories={categories || []} settings={settings} />
    </div>
  )
}
