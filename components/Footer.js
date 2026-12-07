import Link from 'next/link'
import { ArrowUpRight, BookOpen, Code2 } from 'lucide-react'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'TechBlog Pro'
const TOPICS = [
  { name: 'Artificial intelligence', slug: 'ai' },
  { name: 'Software quality', slug: 'sqa' },
  { name: 'Technology', slug: 'technology' },
  { name: 'News', slug: 'news' },
  { name: 'Tutorials', slug: 'tutorials' },
  { name: 'Reviews', slug: 'reviews' },
]

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <Code2 size={20} />
              </span>
              <span className="font-bold tracking-tight">{SITE_NAME}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
              Practical ideas, thoughtful analysis, and clear guides for people building with technology.
            </p>
            <Link href="/blog" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-teal-300">
              <BookOpen size={16} /> Browse the latest articles <ArrowUpRight size={15} />
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Explore topics</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {TOPICS.map((topic) => (
                <li key={topic.slug}>
                  <Link href={`/category/${topic.slug}`} className="text-sm text-slate-400 transition-colors hover:text-white">
                    {topic.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Resources</h2>
            <ul className="mt-4 space-y-3">
              <li><Link href="/privacy" className="text-sm text-slate-400 hover:text-white">Privacy policy</Link></li>
              <li><Link href="/api/sitemap.xml" className="text-sm text-slate-400 hover:text-white">Sitemap</Link></li>
              <li><Link href="/api/rss.xml" className="text-sm text-slate-400 hover:text-white">RSS feed</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Made for curious minds and thoughtful builders.</p>
        </div>
      </div>
    </footer>
  )
}
