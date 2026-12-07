import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Newspaper } from 'lucide-react'
import PublicLayout from '../../components/PublicLayout'
import SEO from '../../components/SEO'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function NewsPage() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('general')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const CATEGORIES = [
    { name: 'general', label: 'All news' },
    { name: 'AI', label: 'AI & ML' },
    { name: 'technology', label: 'Technology' },
    { name: 'business', label: 'Business' },
    { name: 'science', label: 'Science' },
  ]

  useEffect(() => {
    fetchNews()
  }, [category, page])

  const fetchNews = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/news', {
        params: { category, page },
      })

      if (res.data.success) {
        setArticles(res.data.articles || [])
        const total = Math.ceil((res.data.totalArticles || 0) / (res.data.pageSize || 12))
        setTotalPages(Math.max(1, total))
      } else {
        toast.error('Failed to load news')
        setArticles([])
      }
    } catch (error) {
      console.error('Error fetching news:', error)
      toast.error('Error loading news articles')
      setArticles([])
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory)
    setPage(1)
  }

  return (
    <PublicLayout>
      <SEO
        title="Latest Tech News - DevInsights"
        description="Stay updated with the latest news in technology, AI, machine learning, and software development."
        url="/news"
      />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-teal-800">
            <Newspaper size={15} /> The latest headlines
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Technology news</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            News and developments across technology, science, business, and artificial intelligence.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <section aria-label="Filter news by category" className="mb-8">
          <p className="mb-3 text-sm font-semibold text-slate-800">Browse topics</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                aria-pressed={category === cat.name}
                onClick={() => handleCategoryChange(cat.name)}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  category === cat.name
                    ? 'border-teal-800 bg-teal-800 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="overflow-hidden rounded-xl border border-slate-200">
                <div className="skeleton aspect-[16/9] rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-4 w-24" />
                  <div className="skeleton h-5 w-full" />
                  <div className="skeleton h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article, idx) => (
                <a
                  key={article.id || idx}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  {article.image ? (
                    <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                      <img
                        src={article.image}
                        alt={article.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-slate-50 text-slate-300">
                      <Newspaper size={32} strokeWidth={1.4} />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="badge">{article.category || 'News'}</span>
                      <span className="shrink-0 text-xs text-slate-500">
                        {article.publishedAt && !Number.isNaN(new Date(article.publishedAt).getTime())
                          ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : ''}
                      </span>
                    </div>
                    <h2 className="line-clamp-3 text-base font-semibold leading-6 text-slate-900 transition-colors group-hover:text-teal-800">
                      {article.title}
                    </h2>
                    {article.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{article.description}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="truncate text-xs font-medium text-slate-500">{article.source}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-teal-800">
                        Read story <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {totalPages > 1 && (
              <nav aria-label="News pages" className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  aria-label="Previous page"
                  className="btn-secondary !p-2 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (page <= 3) {
                      pageNum = i + 1
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = page - 2 + i
                    }
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setPage(pageNum)}
                        aria-current={page === pageNum ? 'page' : undefined}
                        className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition-colors ${
                          page === pageNum
                            ? 'bg-teal-800 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  aria-label="Next page"
                  className="btn-secondary !p-2 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <Newspaper size={30} className="mx-auto text-slate-400" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">No articles found</h2>
            <p className="mt-1 text-sm text-slate-600">Try another topic or check back later.</p>
            <button
              type="button"
              onClick={() => handleCategoryChange('general')}
              className="btn-secondary mt-5"
            >
              <ArrowLeft size={15} /> View all news
            </button>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-semibold text-slate-900">Looking for in-depth guides?</h2>
            <p className="mt-1 text-sm text-slate-600">Browse original tutorials and perspectives from our journal.</p>
          </div>
          <Link href="/blog" className="btn-secondary shrink-0">Explore articles <ArrowRight size={15} /></Link>
        </div>
      </div>
    </PublicLayout>
  )
}
