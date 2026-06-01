# 🤖 AI News Portal

Portal berita Indonesia otomatis berbasis AI — Next.js 15, Supabase, Cloudinary, OpenAI GPT-4o-mini.

---

## 📋 Fitur Lengkap

- ✅ **Multi RSS Feed** — CNBC Indonesia, Kompas, Detik, Tempo, Antara, Kumparan
- ✅ **AI Rewrite** — GPT-4o-mini menghasilkan artikel 1000+ kata unik
- ✅ **SEO Otomatis** — meta title, description, slug, tags, JSON-LD
- ✅ **Image Cloudinary** — auto upload, WebP, resize, lazy load
- ✅ **Anti Duplikat** — cek source_url, headline, slug sebelum insert
- ✅ **AdSense Ready** — 3 posisi iklan dari database
- ✅ **Sitemap XML** — posts, categories, index
- ✅ **Robots.txt** — auto-generated
- ✅ **Tracking** — views, likes, comments
- ✅ **Admin Panel** — CRUD posts, kategori, komentar, RSS, settings
- ✅ **GitHub Actions** — otomasi setiap 30 menit
- ✅ **ISR** — Incremental Static Regeneration
- ✅ **Mobile First** — responsive di semua device

---

## 🚀 Setup & Deploy

### 1. Clone & Install

```bash
git clone https://github.com/username/ainews-portal.git
cd ainews-portal
npm install
```

### 2. Setup Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** → paste isi `supabase/schema.sql` → **Run**
3. Ambil credentials dari **Settings → API**

### 3. Setup Cloudinary

1. Daftar di [cloudinary.com](https://cloudinary.com)
2. Ambil Cloud Name, API Key, API Secret dari dashboard

### 4. Setup OpenAI

1. Buat API key di [platform.openai.com](https://platform.openai.com)
2. Pastikan akun memiliki kredit

### 5. Environment Variables

Copy `.env.example` ke `.env.local` dan isi semua nilai:

```bash
cp .env.example .env.local
```

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# OpenAI
OPENAI_API_KEY=sk-...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=abc123...

# App
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_SITE_NAME=AI News Portal
AUTOMATION_SECRET=random-secret-string-here

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
```

### 6. Run Development

```bash
npm run dev
```

### 7. Deploy ke Vercel

```bash
npm i -g vercel
vercel --prod
```

Atau connect GitHub repo di [vercel.com](https://vercel.com) dan set environment variables di Vercel Dashboard.

---

## ⚙️ GitHub Actions Setup

### Secret yang diperlukan di GitHub:

| Secret | Nilai |
|--------|-------|
| `SITE_URL` | `https://yourdomain.com` |
| `AUTOMATION_SECRET` | Sama dengan `.env` |
| `VERCEL_TOKEN` | Dari Vercel Account Settings |
| `VERCEL_ORG_ID` | Dari Vercel project |
| `VERCEL_PROJECT_ID` | Dari Vercel project |

Buka **GitHub → Repository → Settings → Secrets → Actions → New repository secret**

---

## 📁 Struktur Project

```
ainews-portal/
├── src/
│   ├── app/
│   │   ├── (site)/              # Frontend publik
│   │   │   ├── page.tsx         # Homepage
│   │   │   ├── [slug]/          # Artikel
│   │   │   ├── kategori/[slug]/ # Halaman kategori
│   │   │   ├── tag/[slug]/      # Halaman tag
│   │   │   ├── pencarian/       # Halaman pencarian
│   │   │   └── populer/         # Berita terpopuler
│   │   ├── admin/               # Panel admin
│   │   │   ├── page.tsx         # Dashboard
│   │   │   ├── posts/           # Manajemen artikel
│   │   │   ├── categories/      # Kategori
│   │   │   ├── comments/        # Moderasi komentar
│   │   │   ├── rss-sources/     # Sumber RSS
│   │   │   └── settings/        # Pengaturan
│   │   ├── api/                 # API Routes
│   │   │   ├── automation/      # Trigger otomasi
│   │   │   ├── posts/           # CRUD posts
│   │   │   ├── comments/        # Komentar
│   │   │   ├── tracking/        # Views & likes
│   │   │   └── search/          # Pencarian
│   │   ├── sitemap.xml/         # Sitemap index
│   │   ├── sitemap-posts.xml/   # Sitemap artikel
│   │   ├── sitemap-categories.xml/
│   │   └── robots.txt/          # Robots
│   ├── components/
│   │   ├── layout/              # Header, Footer
│   │   ├── home/                # Hero, Grid, Breaking, Popular
│   │   ├── article/             # Konten, Sidebar, Komentar
│   │   ├── admin/               # Editor artikel
│   │   └── ui/                  # AdBanner, Like, Share, Pagination
│   ├── lib/
│   │   ├── ai/rewriter.ts       # OpenAI GPT-4o-mini
│   │   ├── rss/parser.ts        # Multi RSS parser
│   │   ├── cloudinary/upload.ts # Image upload
│   │   ├── supabase/
│   │   │   ├── client.ts        # Supabase clients
│   │   │   └── queries.ts       # Database queries
│   │   └── automation/engine.ts # Automation orchestrator
│   ├── types/index.ts           # TypeScript types
│   └── utils/
│       ├── date.ts              # Date formatting
│       └── slug.ts              # Slug generation
├── supabase/
│   └── schema.sql               # Database schema lengkap
├── scripts/
│   └── automation.ts            # Script otomasi manual
├── .github/
│   └── workflows/
│       ├── automation.yml       # Cron setiap 30 menit
│       └── deploy.yml           # Auto deploy ke Vercel
├── .env.example
├── next.config.ts
├── tailwind.config.ts
└── vercel.json
```

---

## 🔧 Cara Kerja Otomasi

```
GitHub Actions (setiap 30 menit)
         ↓
POST /api/automation (dengan Bearer token)
         ↓
engine.ts → Loop RSS Sources dari database
         ↓
fetchRssFeed() → ambil artikel terbaru
         ↓
checkDuplicate() → skip jika sudah ada
         ↓
rewriteArticle() → OpenAI GPT-4o-mini
         ↓
uploadImageFromUrl() → Cloudinary WebP
         ↓
getCategoryId() → cari atau buat kategori
         ↓
createPost() → simpan ke Supabase
         ↓
Update last_fetched di rss_sources
```

---

## 🎨 Admin Panel

Akses: `https://yourdomain.com/admin`

| Halaman | Fitur |
|---------|-------|
| Dashboard | Statistik, artikel terbaru |
| Posts | CRUD, filter, search, status |
| Create/Edit Post | Editor lengkap semua section |
| Categories | Tambah/hapus kategori |
| Comments | Approve/reject/hapus komentar |
| RSS Sources | Tambah/aktif/nonaktif sumber |
| Settings | Site info, AdSense, social media |

---

## 📈 SEO Features

Setiap artikel otomatis generate:
- `<title>` — meta_title dari AI
- `<meta name="description">` — meta_description dari AI
- `<link rel="canonical">` — URL kanonik
- Open Graph tags — Facebook, WhatsApp
- Twitter Card — preview Twitter
- JSON-LD `NewsArticle` — Google News
- JSON-LD `BreadcrumbList` — navigasi
- JSON-LD `Organization` — brand
- `image:image` di sitemap — Google Images

---

## 💡 Tips Produksi

1. **Rate Limit AI**: Maksimal 5 artikel per sumber per run (dapat diubah di `engine.ts`)
2. **ISR**: Homepage revalidate 5 menit, artikel 1 jam
3. **Cloudinary**: Gambar otomatis dikonversi ke WebP 1200×630
4. **Caching**: API routes di-cache dengan `s-maxage`
5. **Admin Auth**: Gunakan password kuat di `ADMIN_PASSWORD`
6. **Monitoring**: Pantau GitHub Actions → tab Actions untuk melihat log otomasi

---

## 🐛 Troubleshooting

**Otomasi gagal?**
- Cek `AUTOMATION_SECRET` di GitHub Secrets sudah sama dengan `.env`
- Cek Vercel function timeout (sudah diset 300s di `vercel.json`)

**AI tidak jalan?**
- Pastikan `OPENAI_API_KEY` valid dan ada kredit

**Gambar tidak upload?**
- Cek Cloudinary credentials
- RSS feed mungkin tidak ada gambar → akan pakai default image

**Admin tidak bisa login?**
- Pastikan `ADMIN_USERNAME` dan `ADMIN_PASSWORD` sudah di-set di env

---

## 📄 License

MIT License — Bebas digunakan untuk project komersial maupun personal.
