import Link from 'next/link'

interface PaginationProps {
  currentPage: number
  totalPages: number
  baseUrl: string
  extraParams?: Record<string, string>
}

export default function Pagination({ currentPage, totalPages, baseUrl, extraParams = {} }: PaginationProps) {
  const buildUrl = (page: number) => {
    const params = new URLSearchParams({ ...extraParams, page: String(page) })
    return `${baseUrl}?${params.toString()}`
  }

  const pages = []
  const delta = 2

  for (let i = Math.max(1, currentPage - delta); i <= Math.min(totalPages, currentPage + delta); i++) {
    pages.push(i)
  }

  return (
    <div className="flex items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link href={buildUrl(currentPage - 1)} className="px-4 py-2 rounded-lg border border-ink-200 text-sm font-sans font-semibold hover:bg-ink-50 transition-colors">
          ← Sebelumnya
        </Link>
      )}

      {pages[0] > 1 && (
        <>
          <Link href={buildUrl(1)} className="w-10 h-10 rounded-lg border border-ink-200 flex items-center justify-center text-sm font-sans hover:bg-ink-50 transition-colors">1</Link>
          {pages[0] > 2 && <span className="text-ink-400">...</span>}
        </>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={buildUrl(page)}
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-sans font-semibold transition-colors ${
            page === currentPage
              ? 'bg-brand-600 text-white border border-brand-600'
              : 'border border-ink-200 hover:bg-ink-50'
          }`}
        >
          {page}
        </Link>
      ))}

      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && <span className="text-ink-400">...</span>}
          <Link href={buildUrl(totalPages)} className="w-10 h-10 rounded-lg border border-ink-200 flex items-center justify-center text-sm font-sans hover:bg-ink-50 transition-colors">{totalPages}</Link>
        </>
      )}

      {currentPage < totalPages && (
        <Link href={buildUrl(currentPage + 1)} className="px-4 py-2 rounded-lg border border-ink-200 text-sm font-sans font-semibold hover:bg-ink-50 transition-colors">
          Berikutnya →
        </Link>
      )}
    </div>
  )
}
