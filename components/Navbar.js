import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowRight, BookOpen, Code2, Menu, Search, X } from 'lucide-react'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'TechBlog Pro'
const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Articles', href: '/blog' },
  { label: 'News', href: '/news' },
  { label: 'AI', href: '/category/ai' },
  { label: 'Technology', href: '/category/technology' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [router.asPath])

  const handleSearch = (event) => {
    event.preventDefault()
    const searchTerm = query.trim()
    if (!searchTerm) return
    router.push(`/search?q=${encodeURIComponent(searchTerm)}`)
    setQuery('')
    setSearchOpen(false)
  }

  const linkClass = (href) => {
    const active = href === '/'
      ? router.pathname === '/'
      : router.asPath === href || router.asPath.startsWith(`${href}/`)
    return `rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
      active ? 'text-teal-800' : 'text-slate-600 hover:text-slate-950'
    }`
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label={`${SITE_NAME} home`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Code2 size={21} strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold leading-tight tracking-tight text-slate-950">
              {SITE_NAME}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">
              IDEAS FOR BUILDERS
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            onClick={() => setSearchOpen((open) => !open)}
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            aria-expanded={searchOpen}
            aria-controls="site-search"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
            <span className="hidden xl:inline">Search</span>
          </button>
          <Link
            href="/blog"
            className="hidden items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 sm:inline-flex"
          >
            <BookOpen size={16} />
            Explore articles
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id="site-search" className="border-t border-slate-100 bg-white px-4 py-4 sm:px-6">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-3xl gap-2">
            <label htmlFor="site-search-input" className="sr-only">Search articles</label>
            <input
              id="site-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search articles, topics, and guides"
              className="input-field"
              autoFocus
            />
            <button type="submit" className="btn-primary shrink-0">
              Search <ArrowRight size={16} />
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden" aria-label="Mobile navigation">
          <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
