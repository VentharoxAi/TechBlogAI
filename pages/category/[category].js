import PublicLayout from '../../components/PublicLayout'
import PostCard from '../../components/PostCard'
import SEO from '../../components/SEO'
import { initializeDatabase } from '../../lib/db.mjs'
import { countPosts, listPosts } from '../../lib/posts.mjs'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'

const CATEGORY_DESCRIPTIONS = {
  ai: { 
    label: 'Artificial Intelligence', 
    emoji: '🤖',
    desc: 'Latest developments in AI, machine learning, LLMs, and automation.',
    color: 'from-purple-500 to-blue-500'
  },
  ml: { 
    label: 'Machine Learning', 
    emoji: '🧠',
    desc: 'Deep learning, neural networks, and ML frameworks.',
    color: 'from-cyan-500 to-blue-500'
  },
  webdev: { 
    label: 'Web Development', 
    emoji: '🌐',
    desc: 'Frontend, backend, full-stack development, and modern frameworks.',
    color: 'from-green-500 to-emerald-500'
  },
  devops: { 
    label: 'DevOps', 
    emoji: '⚙️',
    desc: 'CI/CD, containerization, infrastructure as code, and deployment.',
    color: 'from-orange-500 to-red-500'
  },
  security: { 
    label: 'Security', 
    emoji: '🔒',
    desc: 'Cybersecurity, penetration testing, and best practices.',
    color: 'from-red-500 to-pink-500'
  },
  cloud: { 
    label: 'Cloud Computing', 
    emoji: '☁️',
    desc: 'AWS, Azure, GCP, and cloud architecture.',
    color: 'from-blue-500 to-indigo-500'
  },
  sqa: { 
    label: 'Software Quality Assurance', 
    emoji: '🧪',
    desc: 'Testing strategies, automation tools, and QA best practices.',
    color: 'from-emerald-500 to-green-500'
  },
  technology: { 
    label: 'Technology', 
    emoji: '💻',
    desc: 'Web development, cloud computing, cybersecurity, and more.',
    color: 'from-blue-500 to-purple-500'
  },
  news: { 
    label: 'Tech News', 
    emoji: '📰',
    desc: 'Breaking news from the world of technology and startups.',
    color: 'from-orange-500 to-yellow-500'
  },
  tutorials: { 
    label: 'Tutorials', 
    emoji: '📚',
    desc: 'Step-by-step guides and how-to articles for developers.',
    color: 'from-green-500 to-teal-500'
  },
  reviews: { 
    label: 'Reviews', 
    emoji: '⭐',
    desc: 'In-depth reviews of tools, frameworks, and products.',
    color: 'from-pink-500 to-rose-500'
  },
}

const CATEGORY_VALUES = {
  ai: 'AI',
  ml: 'AI',
  webdev: 'Technology',
  devops: 'Technology',
  security: 'Technology',
  cloud: 'Technology',
  sqa: 'SQA',
  technology: 'Technology',
  news: 'News',
  tutorials: 'Tutorials',
  reviews: 'Reviews',
}

export default function CategoryPage({ posts, category, total }) {
  const info = CATEGORY_DESCRIPTIONS[category.toLowerCase()] || { label: category, emoji: '💻', desc: '', color: 'from-gray-500 to-slate-500' }

  return (
    <PublicLayout>
      <SEO
        title={`${info.label} Articles`}
        description={info.desc}
        url={`/category/${category.toLowerCase()}`}
      />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex items-start gap-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-teal-800 shadow-sm ring-1 ring-slate-200 sm:h-14 sm:w-14">
              <BookOpen size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Topic collection · {total} {total === 1 ? 'article' : 'articles'}</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
                {info.label}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{info.desc}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <BookOpen size={29} className="mx-auto text-slate-400" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">No articles in this topic yet</h2>
            <p className="mt-1 text-sm text-slate-600">Explore the journal for more practical guides and ideas.</p>
            <Link href="/blog" className="btn-secondary mt-5">
              Browse all articles <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-semibold text-slate-900">Keep exploring {info.label.toLowerCase()}</h2>
                <p className="mt-1 text-sm text-slate-600">Browse the full journal for more in-depth guides and perspectives.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/blog" className="btn-primary">
                    View all articles <ArrowRight size={15} />
                  </Link>
                <Link href="/" className="btn-secondary">
                    Home
                  </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  )
}

export async function getStaticPaths() {
  return {
    paths: Object.keys(CATEGORY_DESCRIPTIONS).map((cat) => ({ params: { category: cat } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const category = CATEGORY_VALUES[params.category.toLowerCase()]

  try {
    await initializeDatabase()
    const [posts, total] = await Promise.all([
      listPosts({ category, publicOnly: true, publishedBefore: new Date(), authorFields: ['name', 'avatar'], sort: '-publishedAt', limit: 24 }),
      countPosts({ category, status: 'published' }),
    ])

    return {
      props: {
        posts: JSON.parse(JSON.stringify(posts)),
        category: params.category,
        total,
      },
      revalidate: 300,
    }
  } catch (error) {
    console.error(`Error fetching posts for category ${category}:`, error)
    
    // Fallback to mock data
    const { getMockPostsByCategory } = await import('../../lib/mockData')
    const mockPosts = getMockPostsByCategory(category)

    return {
      props: {
        posts: mockPosts,
        category: params.category,
        total: mockPosts.length,
      },
      revalidate: 60,
    }
  }
}
