import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import PublicLayout from '../../components/PublicLayout'
import PostCard from '../../components/PostCard'
import SEO from '../../components/SEO'
import { InArticleAd, SidebarAd } from '../../components/AdSlot'
import { initializeDatabase } from '../../lib/db.mjs'
import { getPostBySlug, listPosts } from '../../lib/posts.mjs'

export default function BlogPost({ post, relatedPosts }) {
  if (!post) return null

  return (
    <PublicLayout>
      <SEO
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt}
        image={post.ogImage || post.featuredImage}
        url={`/blog/${post.slug}`}
        type="article"
        publishedAt={post.publishedAt}
        author={post.author?.name}
        tags={post.tags}
      />

      <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-10 lg:flex-row">
          {/* Main article */}
          <div className="flex-1 min-w-0 max-w-3xl">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-slate-500">
              <Link href="/" className="transition-colors hover:text-teal-800">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/category/${post.category.toLowerCase()}`} className="transition-colors hover:text-teal-800">{post.category}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="truncate text-slate-700">{post.title}</span>
            </nav>

            <span className={`badge-${post.category.toLowerCase()} mb-4 inline-flex`}>{post.category}</span>

            <h1 className="mb-4 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              {post.title}
            </h1>

            <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 pb-6 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-800">
                  {post.author?.name?.charAt(0)}
                </div>
                <span className="font-medium text-slate-700">{post.author?.name}</span>
              </div>
              <span aria-hidden="true">·</span>
              <span>{post.publishedAt ? format(new Date(post.publishedAt), 'MMMM d, yyyy') : ''}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
              <span aria-hidden="true">·</span>
              <span>{post.views} views</span>
            </div>

            {post.featuredImage && (
              <div className="relative mb-8 h-64 overflow-hidden rounded-xl bg-slate-100 sm:h-96">
                <Image
                  src={post.featuredImage}
                  alt={post.featuredImageAlt || post.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            <InArticleAd />

            {post.tags && post.tags.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <span className="mr-3 text-sm font-semibold text-slate-700">Topics:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="mb-2 mr-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600 transition-colors hover:bg-teal-50 hover:text-teal-800"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {post.author?.bio && (
              <div className="mt-8 flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-teal-50 text-lg font-bold text-teal-800">
                  {post.author.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{post.author.name}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{post.author.bio}</p>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-semibold text-slate-700">Share this article</span>
              {[
                { label: 'Twitter', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL}/blog/${post.slug}`)}` },
                { label: 'LinkedIn', href: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL}/blog/${post.slug}`)}&title=${encodeURIComponent(post.title)}` },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                  className="rounded-full border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800">
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:w-72 lg:flex-shrink-0">
            <SidebarAd />

            {/* Related posts */}
            {relatedPosts.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 font-semibold text-slate-900">
                  Related articles
                </h2>
                <div className="space-y-4">
                  {relatedPosts.map((related) => (
                    <Link key={related._id} href={`/blog/${related.slug}`} className="flex gap-3 group">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {related.featuredImage ? (
                          <Image src={related.featuredImage} alt={related.title} fill className="object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-2xl">
                            {related.category === 'AI' ? '🤖' : '💻'}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="line-clamp-2 text-sm font-medium text-slate-800 transition-colors group-hover:text-teal-800">
                          {related.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{related.readingTime}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <SidebarAd />
          </aside>
        </div>

        {/* More articles */}
        {relatedPosts.length > 3 && (
          <section className="mt-14 border-t border-slate-200 pt-10">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-950">
              More in {post.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedPosts.slice(0, 4).map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicLayout>
  )
}

export async function getStaticPaths() {
  try {
    await initializeDatabase()
    const posts = await listPosts({ status: 'published', fields: ['slug'] })
    return {
      paths: posts.map((p) => ({ params: { slug: p.slug } })),
      fallback: 'blocking',
    }
  } catch (error) {
    console.error('Error fetching post paths:', error)
    // Fallback to mock data
    const { MOCK_POSTS } = await import('../../lib/mockData')
    return {
      paths: MOCK_POSTS.map((p) => ({ params: { slug: p.slug } })),
      fallback: 'blocking',
    }
  }
}

export async function getStaticProps({ params }) {
  try {
    await initializeDatabase()
    const post = await getPostBySlug(params.slug, {
      status: 'published',
      authorFields: ['name', 'avatar', 'bio'],
    })

    if (!post) {
      // Try mock data
      const { getMockPostBySlug, getMockPostsByCategory } = await import('../../lib/mockData')
      const mockPost = getMockPostBySlug(params.slug)
      
      if (!mockPost) return { notFound: true }

      const relatedPosts = getMockPostsByCategory(mockPost.category).filter(p => p._id !== mockPost._id).slice(0, 5)

      return {
        props: {
          post: mockPost,
          relatedPosts,
        },
        revalidate: 3600,
      }
    }

    const relatedPosts = await listPosts({
      category: post.category,
      status: 'published',
      excludeId: post._id,
      authorFields: ['name', 'avatar'],
      sort: '-publishedAt',
      limit: 5,
    })

    return {
      props: {
        post: JSON.parse(JSON.stringify(post)),
        relatedPosts: JSON.parse(JSON.stringify(relatedPosts)),
      },
      revalidate: 3600,
    }
  } catch (error) {
    console.error('Error fetching post:', error)
    
    // Fallback to mock data
    const { getMockPostBySlug, getMockPostsByCategory } = await import('../../lib/mockData')
    const mockPost = getMockPostBySlug(params.slug)
    
    if (!mockPost) return { notFound: true }

    const relatedPosts = getMockPostsByCategory(mockPost.category).filter(p => p._id !== mockPost._id).slice(0, 5)

    return {
      props: {
        post: mockPost,
        relatedPosts,
      },
      revalidate: 3600,
    }
  }
}
