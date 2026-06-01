import OpenAI from 'openai'
import type { AIArticle, RssItem } from '@/types'
import { generateSlug } from '@/utils/slug'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

const SYSTEM_PROMPT = `Kamu adalah jurnalis profesional Indonesia yang berpengalaman menulis berita digital.

TUGAS KAMU:
Rewrite berita yang diberikan menjadi artikel baru yang:
- 100% unik, bukan copy-paste atau spin
- Informatif dan mudah dipahami pembaca awam
- SEO-friendly dengan keyword yang natural
- Human-friendly, hangat, dan engaging
- Minimal 1000 kata total
- Bahasa Indonesia yang baik dan benar

FORMAT OUTPUT:
Kamu HARUS mengembalikan JSON valid dengan struktur berikut:
{
  "headline": "Judul artikel menarik (max 70 karakter, mengandung keyword utama)",
  "opening": "Paragraf pembuka yang menarik perhatian (2-3 paragraf, ~150 kata)",
  "summary": "Ringkasan singkat artikel (2-3 kalimat, untuk meta description)",
  "main_news": "Isi berita utama yang detail dan informatif (4-6 paragraf, ~400 kata)",
  "background": "Latar belakang dan konteks berita (2-3 paragraf, ~200 kata)",
  "impact": "Dampak dan implikasi berita (2-3 paragraf, ~200 kata)",
  "insight": "Analisis dan perspektif mendalam (2-3 paragraf, ~200 kata)",
  "faq": "5 pertanyaan dan jawaban seputar berita dalam format Q: ... A: ...",
  "conclusion": "Penutup artikel yang kuat (1-2 paragraf, ~100 kata)",
  "meta_title": "Title tag SEO (max 60 karakter)",
  "meta_description": "Meta description SEO (max 155 karakter, mengandung keyword)",
  "focus_keyword": "Keyword utama SEO (1-3 kata)",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "image_alt": "Teks alt gambar yang deskriptif (max 125 karakter)",
  "image_title": "Title gambar (max 60 karakter)",
  "image_caption": "Caption gambar yang informatif (max 150 karakter)",
  "slug": "url-friendly-slug-dari-headline"
}

PENTING:
- Selalu gunakan bahasa Indonesia
- Jangan copy-paste dari sumber asli
- Tulis dengan gaya jurnalistik profesional
- Tags harus relevan dan spesifik
- Slug harus menggunakan tanda hubung, lowercase, tanpa karakter khusus
- Kembalikan HANYA JSON, tanpa markdown, tanpa penjelasan tambahan`

export async function rewriteArticle(item: RssItem): Promise<AIArticle | null> {
  const userPrompt = `Tulis artikel berita berdasarkan informasi berikut:

JUDUL ASLI: ${item.title}
SUMBER: ${item.source}
DESKRIPSI: ${item.description}
TANGGAL: ${item.pubDate}
KATEGORI: ${item.category || 'Umum'}

Rewrite menjadi artikel lengkap dan unik dalam format JSON yang ditentukan.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 4000,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error('Empty response from OpenAI')

    const article = JSON.parse(content) as AIArticle

    // Ensure slug is properly formatted
    if (!article.slug) {
      article.slug = generateSlug(article.headline)
    } else {
      article.slug = generateSlug(article.slug)
    }

    // Ensure tags is array
    if (!Array.isArray(article.tags)) {
      article.tags = []
    }

    // Trim long fields
    article.meta_title = article.meta_title?.substring(0, 60) || article.headline.substring(0, 60)
    article.meta_description = article.meta_description?.substring(0, 155) || article.summary?.substring(0, 155)

    return article
  } catch (error) {
    console.error('OpenAI rewrite error:', error)
    return null
  }
}

export async function generateCategoryFromTitle(title: string): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Tentukan kategori berita dari judul ini: "${title}"
          
Pilih SATU dari: Nasional, Ekonomi, Politik, Teknologi, Olahraga, Hiburan, Kesehatan, Internasional, Bisnis, Hukum, Pendidikan, Lingkungan, Gaya Hidup

Kembalikan hanya nama kategori, tanpa penjelasan.`,
        },
      ],
      max_tokens: 20,
      temperature: 0.3,
    })

    return completion.choices[0]?.message?.content?.trim() || 'Nasional'
  } catch {
    return 'Nasional'
  }
}
