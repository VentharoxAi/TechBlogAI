import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Search, Sparkles } from 'lucide-react'
import PublicLayout from '../../components/PublicLayout'
import PostCard from '../../components/PostCard'
import SEO from '../../components/SEO'

export default function SearchPage() {
  const router = useRouter()
  const rawQuery = router.query.q
  const query = (Array.isArray(rawQuery) ? rawQuery[0] || '' : rawQuery || '').trim()
  const [searchValue, setSearchValue] = useState('')
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setSearchValue(query)
    if (!query) {
      setResults([])
      setHasError(false)
      setIsLoading(false)
      return undefined
    }

    const controller = new AbortController()
    const loadResults = async () => {
      setIsLoading(true)
      setHasError(false)
      try {
        const response = await fetch(`/api/posts?search=${encodeURIComponent(query)}&limit=20`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Search request failed')
        const data = await response.json()
        setResults(Array.isArray(data.data) ? data.data : [])
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Search request failed:', error)
          setResults([])
          setHasError(true)
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadResults()
    return () => controller.abort()
  }, [query])

  const handleSearch = (event) => {
    event.preventDefault()
    const searchTerm = searchValue.trim()
    if (searchTerm) router.push(`/search?q=${encodeURIComponent(searchTerm)}`)
  }

  return (
    <PublicLayout>
      <SEO title={query ? `Search: ${query}` : 'Search'} description="Search articles, topics, and practical guides." noindex />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-teal-800">
            <Sparkles size={14} /> Find a useful idea
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Search the journal</h1>
          <p className="mt-2 text-sm text-slate-600">Explore articles, topics, and practical guides.</p>
          <form onSubmit={handleSearch} className="mt-6 flex max-w-2xl gap-2">
            <label htmlFor="article-search" className="sr-only">Search articles</label>
            <div className="relative min-w-0 flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="article-search"
                name="q"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Try “artificial intelligence”"
                className="input-field pl-10"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto min-h-[360px] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {query && (
          <div className="mb-6">
            <p className="text-sm text-slate-600">
              {isLoading ? 'Searching…' : hasError ? 'Search is temporarily unavailable.' : `${results.length} ${results.length === 1 ? 'result' : 'results'} for `}
              {!isLoading && !hasError && <span className="font-semibold text-slate-900">“{query}”</span>}
            </p>
          </div>
        )}

        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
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
        )}

        {!isLoading && !query && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <Search size={28} className="mx-auto text-slate-400" />
            <h2 className="mt-3 font-semibold text-slate-900">What would you like to learn?</h2>
            <p className="mt-1 text-sm text-slate-600">Enter a topic or keyword to find related articles.</p>
          </div>
        )}

        {!isLoading && query && hasError && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-12 text-center">
            <h2 className="font-semibold text-amber-950">We couldn&apos;t complete that search</h2>
            <p className="mt-1 text-sm text-amber-800">Please check your connection and try again.</p>
          </div>
        )}

        {!isLoading && query && !hasError && results.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <h2 className="font-semibold text-slate-900">No matching articles</h2>
            <p className="mt-1 text-sm text-slate-600">Try a broader keyword or a different topic.</p>
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((post) => <PostCard key={post._id || post.slug} post={post} />)}
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
