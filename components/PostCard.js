import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowUpRight, BookOpen, Clock3 } from 'lucide-react'

function categoryClass(category) {
  const classes = {
    AI: 'badge-ai',
    SQA: 'badge-sqa',
    Technology: 'badge-technology',
    News: 'badge-news',
    Tutorials: 'badge-tutorials',
    Reviews: 'badge-reviews',
  }
  return classes[category] || 'badge'
}

function getDate(date) {
  if (!date) return ''
  const value = new Date(date)
  return Number.isNaN(value.getTime()) ? '' : format(value, 'MMM d, yyyy')
}

export default function PostCard({ post, featured = false, compact = false }) {
  if (!post) return null

  const postUrl = `/blog/${post.slug}`
  const publishedDate = getDate(post.publishedAt)
  const image = post.featuredImage || post.coverImage

  if (featured) {
    return (
      <Link href={postUrl} className="group relative block min-h-[360px] overflow-hidden rounded-2xl bg-slate-900 sm:min-h-[420px]">
        {image ? (
          <img
            src={image}
            alt={post.featuredImageAlt || post.title}
            className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-teal-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
        <div className="relative flex min-h-[360px] flex-col justify-end p-6 text-white sm:min-h-[420px] sm:p-9">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-200">
              <Clock3 size={14} /> {post.readingTime || '5 min read'}
            </span>
          </div>
          <h2 className="max-w-3xl text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            {post.title}
          </h2>
          <p className="mt-3 max-w-2xl line-clamp-2 text-sm leading-6 text-slate-200 sm:text-base">
            {post.excerpt}
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4 text-sm">
            <span className="text-slate-200">
              {post.author?.name || 'Editorial team'}
              {publishedDate && <span className="mx-2 text-slate-400">·</span>}
              {publishedDate}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              Read story <ArrowUpRight size={16} />
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={postUrl} className="group block h-full">
      <article className="h-full overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5">
        <div className={`relative overflow-hidden bg-slate-100 ${compact ? 'aspect-[16/10]' : 'aspect-[16/9]'}`}>
          {image ? (
            <img
              src={image}
              alt={post.featuredImageAlt || post.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
              <BookOpen size={32} strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className={`${compact ? 'p-4' : 'p-5'}`}>
          <div className="flex items-center justify-between gap-3">
            <span className={categoryClass(post.category)}>{post.category}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
              <Clock3 size={13} /> {post.readingTime || '5 min'}
            </span>
          </div>
          <h3 className={`mt-3 line-clamp-2 font-semibold leading-snug text-slate-900 transition-colors group-hover:text-teal-800 ${compact ? 'text-base' : 'text-lg'}`}>
            {post.title}
          </h3>
          {!compact && (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{post.excerpt}</p>
          )}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="truncate">{post.author?.name || 'Editorial team'}</span>
            <span className="shrink-0">{publishedDate}</span>
          </div>
        </div>
      </article>
    </Link>
  )
}
