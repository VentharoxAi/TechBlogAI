import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowRight, BarChart3, FileText, Globe2, Image, PenLine, Settings, TrendingUp } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'

function StatCard({ label, value, Icon, href }) {
  return (
    <Link href={href} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-colors group-hover:bg-teal-50 group-hover:text-teal-800">
          <Icon size={19} />
        </span>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-teal-800">
        View posts <ArrowRight size={13} />
      </span>
    </Link>
  )
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState(null)
  const [recentPosts, setRecentPosts] = useState([])

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return
    const fetchStats = async () => {
      try {
        const [allRes, pubRes, draftRes, recentRes] = await Promise.all([
          axios.get('/api/posts?limit=1&status='),
          axios.get('/api/posts?limit=1&status=published'),
          axios.get('/api/posts?limit=1&status=draft'),
          axios.get('/api/posts?limit=5&sort=-createdAt'),
        ])
        setStats({
          total: allRes.data.pagination?.total || 0,
          published: pubRes.data.pagination?.total || 0,
          drafts: draftRes.data.pagination?.total || 0,
        })
        setRecentPosts(recentRes.data.data || [])
      } catch (err) {
        console.error('Stats error', err)
      }
    }
    fetchStats()
  }, [user])

  if (loading || !user) return null

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-7">
        <section className="flex flex-col gap-5 rounded-xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-300">Editorial workspace</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">Welcome back, {user.name}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Your next story is one idea away. Manage your articles and keep your publication up to date.
            </p>
          </div>
          <Link href="/admin/posts/new" className="btn-primary shrink-0 bg-teal-600 hover:bg-teal-500">
            <PenLine size={16} /> Write an article
          </Link>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Publication overview</h2>
            <p className="mt-1 text-sm text-slate-500">A quick look at your content library.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="All posts" value={stats?.total ?? '—'} Icon={FileText} href="/admin/posts" />
            <StatCard label="Published" value={stats?.published ?? '—'} Icon={BarChart3} href="/admin/posts?status=published" />
            <StatCard label="Drafts" value={stats?.drafts ?? '—'} Icon={PenLine} href="/admin/posts?status=draft" />
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_.85fr]">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">Recent posts</h2>
                <p className="mt-0.5 text-xs text-slate-500">Your latest updates</p>
              </div>
              <Link href="/admin/posts" className="text-sm font-semibold text-teal-800 hover:text-teal-950">View all</Link>
            </div>
            {recentPosts.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <FileText size={25} className="mx-auto text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-800">No posts yet</p>
                <p className="mt-1 text-xs text-slate-500">Create the first story for your publication.</p>
                <Link href="/admin/posts/new" className="btn-secondary mt-4">Create a post</Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 px-5">
                {recentPosts.map((post) => (
                  <div key={post._id} className="flex items-center gap-3 py-4">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{post.title}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${post.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {post.status}
                        </span>
                        <span className="text-xs text-slate-500">{post.category}</span>
                      </div>
                    </div>
                    <Link href={`/admin/posts/edit/${post.slug}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                      Edit <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Workspace shortcuts</h2>
            <p className="mt-1 text-xs text-slate-500">Jump to a common task.</p>
            <div className="mt-4 space-y-2">
              {[
                { href: '/admin/trends', Icon: TrendingUp, label: 'Explore trending topics' },
                { href: '/admin/media', Icon: Image, label: 'Manage media library' },
                { href: '/admin/settings', Icon: Settings, label: 'Account settings' },
                { href: '/', Icon: Globe2, label: 'View the website', target: '_blank' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  target={item.target}
                  rel={item.target ? 'noopener noreferrer' : undefined}
                  className="group flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-3 transition-colors hover:border-slate-200 hover:bg-slate-50"
                >
                  <item.Icon size={17} className="text-slate-500 group-hover:text-teal-800" />
                  <span className="flex-1 text-sm font-medium text-slate-700">{item.label}</span>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-teal-800" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  )
}
