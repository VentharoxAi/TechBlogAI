import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { format } from 'date-fns'
import { Archive, ArrowUpRight, ChevronLeft, ChevronRight, Eye, FileText, Pencil, Plus, Search, Trash2, TrendingUp } from 'lucide-react'
import AdminLayout from '../../../components/AdminLayout'
import { useAuth } from '../../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  published: 'bg-emerald-50 text-emerald-700',
  draft: 'bg-amber-50 text-amber-700',
  scheduled: 'bg-blue-50 text-blue-700',
}

export default function AdminPosts() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState({})
  const [fetching, setFetching] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return
    fetchPosts()
  }, [user, page, statusFilter, categoryFilter])

  const fetchPosts = async () => {
    setFetching(true)
    try {
      const params = new URLSearchParams({ page, limit: 15 })
      if (statusFilter) params.set('status', statusFilter)
      if (categoryFilter) params.set('category', categoryFilter)
      if (search) params.set('search', search)

      const res = await axios.get(`/api/posts?${params}`)
      setPosts(res.data.data || [])
      setPagination(res.data.pagination || {})
    } catch (err) {
      toast.error('Failed to load posts')
    } finally {
      setFetching(false)
    }
  }

  const handleDelete = async (slug, title) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    try {
      await axios.delete(`/api/posts/${slug}`)
      toast.success('Post deleted')
      fetchPosts()
    } catch (err) {
      toast.error('Delete failed')
    }
  }

  const toggleStatus = async (post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published'
    try {
      await axios.put(`/api/posts/${post.slug}`, { status: newStatus })
      toast.success(`Post ${newStatus}`)
      fetchPosts()
    } catch (err) {
      toast.error('Update failed')
    }
  }

  const handleToggleTrending = async (post) => {
    try {
      await axios.put(`/api/posts/${post.slug}`, { isTrending: !post.isTrending })
      toast.success(post.isTrending ? 'Removed from trending' : 'Marked as trending 🔥')
      fetchPosts()
    } catch (err) {
      toast.error('Update failed')
    }
  }

  if (loading || !user) return null

  return (
    <AdminLayout title="All Posts">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">Create, organize, and publish your articles.</p>
          </div>
          <Link href="/admin/posts/new" className="btn-primary">
            <Plus size={17} /> New post
          </Link>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_160px_180px_auto]">
            <label className="relative block">
              <span className="sr-only">Search posts</span>
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search posts"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchPosts()}
                className="input-field pl-9"
              />
            </label>
            <label>
              <span className="sr-only">Filter by status</span>
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="input-field">
                <option value="">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by category</span>
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }} className="input-field">
                <option value="">All categories</option>
                {['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={fetchPosts} className="btn-secondary">
              <Search size={16} /> Search
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {fetching ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <FileText size={28} className="mx-auto text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-800">No posts match these filters</p>
              <p className="mt-1 text-sm text-slate-500">Try another search or create a new article.</p>
              <Link href="/admin/posts/new" className="btn-secondary mt-4"><Plus size={15} /> Create a post</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Title</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Category</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Views</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {posts.map((post) => (
                    <tr key={post._id} className="transition-colors hover:bg-slate-50/70">
                      <td className="max-w-sm px-4 py-3.5">
                        <div className="truncate font-semibold text-slate-900">{post.title}</div>
                        <div className="mt-1 flex gap-2 text-[11px] font-medium text-slate-500">
                          {post.isTrending && <span className="inline-flex items-center gap-1"><TrendingUp size={12} /> Trending</span>}
                          {post.isFeatured && <span>Featured</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge">
                          {post.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLORS[post.status] || 'bg-slate-100 text-slate-600'}`}>
                          {post.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{post.views || 0}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {post.publishedAt
                          ? format(new Date(post.publishedAt), 'MMM d, yyyy')
                          : format(new Date(post.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleToggleTrending(post)}
                            className={`rounded-md p-2 transition-colors ${post.isTrending ? 'bg-teal-50 text-teal-800' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
                            title={post.isTrending ? 'Remove from trending' : 'Mark as trending'}
                            aria-label={post.isTrending ? 'Remove from trending' : 'Mark as trending'}
                          ><TrendingUp size={15} /></button>
                          <button
                            onClick={() => toggleStatus(post)}
                            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                            title={post.status === 'published' ? 'Unpublish' : 'Publish'}
                            aria-label={post.status === 'published' ? 'Unpublish' : 'Publish'}
                          >
                            {post.status === 'published' ? <Archive size={15} /> : <ArrowUpRight size={15} />}
                          </button>
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                            title="View post"
                            aria-label="View post"
                          ><Eye size={15} /></Link>
                          <Link
                            href={`/admin/posts/edit/${post.slug}`}
                            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                            title="Edit post"
                            aria-label="Edit post"
                          ><Pencil size={15} /></Link>
                          <button
                            onClick={() => handleDelete(post.slug, post.title)}
                            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                            title="Delete post"
                            aria-label="Delete post"
                          ><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <nav aria-label="Post pages" className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="btn-secondary !p-2 disabled:opacity-40"
            ><ChevronLeft size={17} /></button>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition-colors ${p === page ? 'bg-teal-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(Math.min(pagination.pages, page + 1))}
              disabled={page === pagination.pages}
              aria-label="Next page"
              className="btn-secondary !p-2 disabled:opacity-40"
            ><ChevronRight size={17} /></button>
          </nav>
        )}
      </div>
    </AdminLayout>
  )
}
