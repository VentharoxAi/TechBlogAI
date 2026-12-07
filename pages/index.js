import Link from 'next/link'
import PublicLayout from '../components/PublicLayout'
import PostCard from '../components/PostCard'
import SEO from '../components/SEO'
import { initializeDatabase } from '../lib/db.mjs'
import { getCategoryCounts, listPosts } from '../lib/posts.mjs'
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'

export default function Home({ featuredPosts, recentPosts, trendingPosts, categories }) {
  const categoryPaths = {
    AI: 'ai',
    SQA: 'sqa',
    Technology: 'technology',
    News: 'news',
    Tutorials: 'tutorials',
    Reviews: 'reviews',
  }

  return (
    <PublicLayout>
      <SEO
        title={null}
        description="Clear, practical perspectives on AI, software, and the technology shaping how we build."
      />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-14 lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-teal-800">
              <Sparkles size={15} /> Ideas for builders
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.6rem]">
              Understand the technology shaping what&apos;s next.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              Clear perspectives, practical guides, and thoughtful reporting for people building with technology.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/blog" className="btn-primary px-5 py-3">
                <BookOpen size={17} /> Explore articles <ArrowRight size={16} />
              </Link>
              <Link href="/news" className="btn-secondary px-5 py-3">
                Latest news
              </Link>
            </div>
            <div className="mt-8 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Explore a topic</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {categories.slice(0, 4).map((category) => (
                  <Link
                    key={category.name}
                    href={`/category/${categoryPaths[category.name] || category.name.toLowerCase()}`}
                    className="text-sm font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-teal-800"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div>
            {featuredPosts[0] ? (
              <PostCard post={featuredPosts[0]} featured />
            ) : (
              <div className="flex min-h-[340px] flex-col justify-end rounded-2xl bg-slate-900 p-7 text-white sm:min-h-[400px] sm:p-9">
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-300">A better signal in a noisy world</p>
                <h2 className="mt-4 max-w-lg text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Useful ideas for your next big build.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
                  Explore practical writing across AI, software, security, and modern development.
                </p>
                <Link href="/blog" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-teal-200">
                  Start exploring <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {featuredPosts.length > 1 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Editor&apos;s picks</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Featured stories</h2>
            </div>
            <Link href="/blog" className="hidden items-center gap-1 text-sm font-semibold text-slate-600 hover:text-teal-800 sm:inline-flex">
              All articles <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPosts.slice(1, 4).map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </section>
      )}

      {trendingPosts.length > 0 && (
        <section className="border-y border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Reader favorites</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Trending now</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {trendingPosts.slice(0, 3).map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Fresh perspectives</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Latest articles</h2>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-teal-800">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        {recentPosts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentPosts.slice(0, 6).map((post) => (
              <PostCard key={post._id} post={post} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <BookOpen className="mx-auto text-slate-400" size={28} />
            <h3 className="mt-3 font-semibold text-slate-900">New stories are on the way</h3>
            <p className="mt-1 text-sm text-slate-600">Check back soon for the latest articles and guides.</p>
          </div>
        )}
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-7 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Browse by interest</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Explore topics</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Find a starting point and go deeper into the ideas that matter to your work.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/category/${categoryPaths[category.name] || category.name.toLowerCase()}`}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
              >
                <span>
                  <span className="block font-semibold text-slate-900 group-hover:text-teal-800">{category.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">{category.count} articles</span>
                </span>
                <ArrowRight size={17} className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-teal-800" />
              </Link>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 px-6 py-7 text-white sm:flex-row sm:items-center sm:px-8">
            <div>
              <h3 className="text-lg font-semibold text-white">Keep learning, one idea at a time.</h3>
              <p className="mt-1 text-sm text-slate-300">Browse all our latest writing and find your next useful read.</p>
            </div>
            <Link href="/blog" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-teal-50">
              Browse articles <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}

export async function getStaticProps() {
  try {
    await initializeDatabase()
    const now = new Date()

    const [featuredPosts, trendingPosts, recentPosts, rawCategories] = await Promise.all([
      listPosts({ publicOnly: true, publishedBefore: now, featured: true, sort: '-publishedAt', limit: 5 }),
      listPosts({ publicOnly: true, publishedBefore: now, trending: true, sort: '-publishedAt', limit: 6 }),
      listPosts({ publicOnly: true, publishedBefore: now, sort: '-publishedAt', limit: 10 }),
      getCategoryCounts(now),
    ])

    const categoryEmojis = {
      AI: '🤖', ML: '🧠', 'Web Dev': '🌐', DevOps: '⚙️', Security: '🔒', Cloud: '☁️',
      SQA: '🧪', Technology: '💻', News: '📰', Tutorials: '📚', Reviews: '⭐',
    }

    const categories = ['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews'].map((name) => ({
      name,
      emoji: categoryEmojis[name],
      count: rawCategories.find((c) => c._id === name)?.count || 0,
    }))

    const serialize = (data) => JSON.parse(JSON.stringify(data))

    return {
      props: {
        featuredPosts: serialize(featuredPosts),
        trendingPosts: serialize(trendingPosts),
        recentPosts: serialize(recentPosts),
        categories,
      },
      revalidate: 60,
    }
  } catch (error) {
    console.error('Error fetching posts for homepage:', error)
    
    // Fallback to mock data
    const { MOCK_POSTS, getMockFeaturedPosts, getMockTrendingPosts, getMockRecentPosts } = await import('../lib/mockData')
    
    const categoryEmojis = {
      AI: '🤖', ML: '🧠', 'Web Dev': '🌐', DevOps: '⚙️', Security: '🔒', Cloud: '☁️',
      SQA: '🧪', Technology: '💻', News: '📰', Tutorials: '📚', Reviews: '⭐',
    }

    const categories = ['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews'].map((name) => ({
      name,
      emoji: categoryEmojis[name],
      count: MOCK_POSTS.filter((post) => post.category === name).length,
    }))

    return {
      props: {
        featuredPosts: getMockFeaturedPosts(),
        trendingPosts: getMockTrendingPosts(),
        recentPosts: getMockRecentPosts(),
        categories,
      },
      revalidate: 30,
    }
  }
}
