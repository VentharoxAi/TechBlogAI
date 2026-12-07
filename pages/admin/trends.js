import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Lightbulb, RefreshCw, Sparkles, TrendingUp } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

const CATEGORIES = ['AI', 'SQA', 'Technology', 'News']

export default function TrendingTopics() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [trends, setTrends] = useState([])
  const [fetching, setFetching] = useState(false)
  const [selectedCat, setSelectedCat] = useState('AI')
  const [source, setSource] = useState('')

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return
    fetchTrends(selectedCat)
  }, [selectedCat, user])

  const fetchTrends = async (category) => {
    setFetching(true)
    try {
      const res = await axios.get(`/api/trends?category=${category}`)
      setTrends(res.data.trends || [])
      setSource(res.data.source)
    } catch (err) {
      toast.error('Failed to fetch trends')
    } finally {
      setFetching(false)
    }
  }

  const useAsTitle = (trend) => {
    const titleToUse = trend.suggestedTitle || `${trend.title}: Complete Guide ${new Date().getFullYear()}`
    // Pass trending topic data to new post page
    router.push({
      pathname: '/admin/posts/new',
      query: {
        title: titleToUse,
        category: selectedCat,
        tags: trend.title.toLowerCase(),
        trendingTopic: trend.title, // New: pass trending topic
      },
    })
  }

  if (loading || !user) return null

  return (
    <AdminLayout title="Trending Topics">
      <div className="max-w-5xl space-y-6">
        <div>
          <p className="text-sm text-slate-600">Find timely topics and turn them into your next article.</p>
        </div>
        <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-800"><TrendingUp size={19} /></span>
            <div>
              <p className="font-semibold text-slate-900">Topic discovery</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Discover what people are searching for and create targeted content to drive organic traffic.
                <span className="ml-1 text-slate-500">
                  {source === 'google-trends' ? 'Connected to Google Trends.' : 'Showing curated topic suggestions.'}
                </span>
              </p>
            </div>
        </section>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              aria-pressed={selectedCat === cat}
              onClick={() => setSelectedCat(cat)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${selectedCat === cat ? 'border-teal-800 bg-teal-800 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {cat}
            </button>
          ))}
          <button type="button" onClick={() => fetchTrends(selectedCat)} className="btn-secondary ml-auto py-2 text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {fetching ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4">
                <div className="skeleton h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-1/2" />
                  <div className="skeleton h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {trends.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <TrendingUp size={26} className="mx-auto text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-800">No topics available right now</p>
                <p className="mt-1 text-sm text-slate-500">Try refreshing or choose another category.</p>
              </div>
            )}
            {trends.map((trend, i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${i < 3 ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>
                  {i + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900">{trend.title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{trend.traffic}</p>
                  {trend.suggestedTitle && (
                    <p className="mt-1 inline-flex gap-1 text-xs text-slate-500">
                      <Lightbulb size={13} className="shrink-0" /> Suggested: <em>{trend.suggestedTitle}</em>
                    </p>
                  )}
                </div>

                <div className="flex flex-shrink-0 flex-wrap gap-2">
                  <button
                    onClick={() => useAsTitle(trend)}
                    className="btn-secondary px-3 py-2 text-xs"
                    title="Create post about this topic"
                  >
                    Write
                  </button>
                  <button
                    onClick={() =>
                      router.push(
                        `/admin/posts/generate?title=${encodeURIComponent(trend.suggestedTitle || trend.title)}&category=${encodeURIComponent(selectedCat)}&keywords=${encodeURIComponent(trend.title.toLowerCase())}`
                      )
                    }
                    className="btn-primary px-3 py-2 text-xs"
                    title="Generate with AI"
                  >
                    <Sparkles size={14} /> AI draft
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-slate-900">Content strategy tips</h2>
          <ul className="space-y-2 text-sm leading-6 text-slate-600">
            <li>• Write articles about trending topics within 24-48 hours for maximum SEO impact</li>
            <li>• Use trending keywords in your title, first paragraph, and meta description</li>
            <li>• Aim for 1500+ words for comprehensive coverage of technical topics</li>
            <li>• Add internal links to related articles on your blog</li>
            <li>• Include a FAQ section to capture question-based searches</li>
          </ul>
        </section>
      </div>
    </AdminLayout>
  )
}
