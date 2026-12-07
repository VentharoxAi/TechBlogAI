import { useRouter } from 'next/router'
import Link from 'next/link'
import PublicLayout from '../../components/PublicLayout'
import PostCard from '../../components/PostCard'
import SEO from '../../components/SEO'
import { BannerAd } from '../../components/AdSlot'
import { initializeDatabase } from '../../lib/db.mjs'
import { countPosts, listPosts } from '../../lib/posts.mjs'

const LIMIT = 12

export default function BlogPage({ posts, pagination, category }) {
  const router = useRouter()

  const handlePageChange = (page) => {
    router.push({ pathname: '/blog', query: { ...router.query, page } }, undefined, { shallow: true })
  }

  return (
    <PublicLayout>
      <SEO
        title={category ? `${category} Articles` : 'All Articles'}
        description={`Browse all ${category || ''} articles on AI, SQA, and Technology.`}
        url="/blog"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">The journal</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {category ? `${category} articles` : 'Ideas worth exploring'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {pagination.total} {pagination.total === 1 ? 'article' : 'articles'} to explore
          </p>
        </div>

        <BannerAd className="mb-8" />

        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-slate-800">No articles here yet</p>
            <p className="mt-2 text-sm text-slate-500">Try another topic or check back later.</p>
            <Link href="/" className="btn-secondary mt-5">Back to home</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  page === pagination.page
                    ? 'bg-sky-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-sky-50'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  )
}

export async function getServerSideProps({ query }) {
  try {
    await initializeDatabase()
    const { page = 1, category } = query
    const LIMIT = 12
    const skip = (parseInt(page) - 1) * LIMIT
    const filter = { publicOnly: true, publishedBefore: new Date() }
    if (category) filter.category = category

    const [posts, total] = await Promise.all([
      listPosts({ ...filter, authorFields: ['name', 'avatar'], sort: '-publishedAt', offset: skip, limit: LIMIT }),
      countPosts(filter),
    ])

    return {
      props: {
        posts: JSON.parse(JSON.stringify(posts)),
        category: category || null,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / LIMIT) },
      },
    }
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    
    // Fallback to mock data
    const { getMockPostsByCategory, MOCK_POSTS } = await import('../../lib/mockData')
    const { category } = query
    const mockPosts = category ? getMockPostsByCategory(category) : MOCK_POSTS
    const LIMIT = 12
    const page = parseInt(query.page) || 1
    const skip = (page - 1) * LIMIT
    const paginatedPosts = mockPosts.slice(skip, skip + LIMIT)

    return {
      props: {
        posts: paginatedPosts,
        category: category || null,
        pagination: {
          total: mockPosts.length,
          page,
          pages: Math.ceil(mockPosts.length / LIMIT),
        },
      },
    }
  }
}
