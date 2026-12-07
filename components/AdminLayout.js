import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  FileText,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  PenLine,
  Settings,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/admin/posts', label: 'All posts', Icon: FileText },
  { href: '/admin/posts/new', label: 'New post', Icon: PenLine },
  { href: '/admin/posts/generate', label: 'AI writing', Icon: Sparkles },
  { href: '/admin/trends', label: 'Trending topics', Icon: TrendingUp },
  { href: '/admin/media', label: 'Media library', Icon: Image },
  { href: '/admin/settings', label: 'Settings', Icon: Settings },
]

export default function AdminLayout({ children, title = 'Admin' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    setSidebarOpen(false)
  }, [router.asPath])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/admin/login')
  }

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === href
    if (href === '/admin/posts') return router.pathname === href || router.pathname.startsWith('/admin/posts/edit')
    return router.pathname === href || router.pathname.startsWith(`${href}/`)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        id="admin-navigation"
        className={`admin-sidebar fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-white ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500 text-sm font-bold text-white">
              TB
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-tight">TechBlog</span>
              <span className="block text-[11px] text-slate-400">CONTENT STUDIO</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-[.14em] text-slate-500">
          Workspace
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Admin navigation">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-500/15 text-teal-200'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-teal-200">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name || 'Admin'}</p>
              <p className="truncate text-xs capitalize text-slate-500">{user?.role || 'Administrator'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[68px] items-center border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
            aria-controls="admin-navigation"
          >
            <Menu size={20} />
          </button>
          <h1 className="min-w-0 truncate text-base font-semibold tracking-tight text-slate-900">{title}</h1>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
          >
            View website <span aria-hidden="true">↗</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
