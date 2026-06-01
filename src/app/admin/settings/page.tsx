import { getSettings, updateSettings } from '@/lib/supabase/queries'
import { revalidatePath } from 'next/cache'

async function saveSettings(formData: FormData) {
  'use server'
  await updateSettings({
    site_name: formData.get('site_name') as string,
    site_description: formData.get('site_description') as string,
    site_url: formData.get('site_url') as string,
    adsense_header: formData.get('adsense_header') as string || null,
    adsense_middle: formData.get('adsense_middle') as string || null,
    adsense_footer: formData.get('adsense_footer') as string || null,
    social_facebook: formData.get('social_facebook') as string || null,
    social_twitter: formData.get('social_twitter') as string || null,
    social_instagram: formData.get('social_instagram') as string || null,
    footer_text: formData.get('footer_text') as string || null,
  })
  revalidatePath('/admin/settings')
  revalidatePath('/')
}

export default async function AdminSettingsPage() {
  const { data: settings } = await getSettings()

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-ink-950 mb-6">Pengaturan Website</h1>

      <form action={saveSettings} className="space-y-6">
        {/* General */}
        <div className="card p-6 space-y-5">
          <h2 className="font-display font-bold text-ink-900">Informasi Umum</h2>
          {[
            { label: 'Nama Website', name: 'site_name', defaultValue: settings?.site_name, required: true },
            { label: 'Deskripsi Website', name: 'site_description', defaultValue: settings?.site_description },
            { label: 'URL Website', name: 'site_url', defaultValue: settings?.site_url || process.env.NEXT_PUBLIC_SITE_URL },
            { label: 'Footer Text', name: 'footer_text', defaultValue: settings?.footer_text },
          ].map(({ label, name, defaultValue, required }) => (
            <div key={name}>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">{label}</label>
              <input
                type="text"
                name={name}
                defaultValue={defaultValue || ''}
                required={required}
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          ))}
        </div>

        {/* Social Media */}
        <div className="card p-6 space-y-5">
          <h2 className="font-display font-bold text-ink-900">Social Media</h2>
          {[
            { label: 'Facebook URL', name: 'social_facebook', defaultValue: settings?.social_facebook },
            { label: 'Twitter/X URL', name: 'social_twitter', defaultValue: settings?.social_twitter },
            { label: 'Instagram URL', name: 'social_instagram', defaultValue: settings?.social_instagram },
          ].map(({ label, name, defaultValue }) => (
            <div key={name}>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">{label}</label>
              <input
                type="url"
                name={name}
                defaultValue={defaultValue || ''}
                placeholder="https://..."
                className="w-full px-4 py-2.5 border border-ink-200 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          ))}
        </div>

        {/* AdSense */}
        <div className="card p-6 space-y-5">
          <h2 className="font-display font-bold text-ink-900">Google AdSense</h2>
          <p className="text-sm font-sans text-ink-500">Paste kode iklan AdSense di sini. Kode akan disisipkan otomatis di posisi yang ditentukan.</p>
          {[
            { label: '📢 Iklan Header (Setelah Opening)', name: 'adsense_header', defaultValue: settings?.adsense_header },
            { label: '📢 Iklan Tengah Artikel', name: 'adsense_middle', defaultValue: settings?.adsense_middle },
            { label: '📢 Iklan Footer (Sebelum Kesimpulan)', name: 'adsense_footer', defaultValue: settings?.adsense_footer },
          ].map(({ label, name, defaultValue }) => (
            <div key={name}>
              <label className="block text-sm font-sans font-semibold text-ink-700 mb-1">{label}</label>
              <textarea
                name={name}
                defaultValue={defaultValue || ''}
                rows={4}
                placeholder="<script async src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'..."
                className="w-full px-4 py-3 border border-ink-200 rounded-xl font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary">💾 Simpan Pengaturan</button>
        </div>
      </form>
    </div>
  )
}
