import { countPosts, createPost as insertPost, getPostBySlug, listPosts } from '../../../lib/posts.mjs'
import { requireAuth } from '../../../lib/auth'
import slugify from 'slugify'
import readingTime from 'reading-time'

async function handler(req, res) {
  switch (req.method) {
    case 'GET':
      return getPosts(req, res)
    case 'POST':
      return createPost(req, res)
    default:
      return res.status(405).json({ message: 'Method not allowed' })
  }
}

// GET /api/posts - Public: fetch published posts with filters
async function getPosts(req, res) {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      tag,
      search,
      status,
      sort = '-publishedAt',
      trending,
      featured,
    } = req.query

    const filters = {}

    // Only show published for public; admins can see all
    if (!req.user) {
      filters.publicOnly = true
      filters.publishedBefore = new Date()
    } else if (typeof status === 'string') {
      filters.status = status
    }

    if (typeof category === 'string') filters.category = category
    if (typeof tag === 'string') filters.tag = tag.toLowerCase()
    if (trending === 'true') filters.trending = true
    if (featured === 'true') filters.featured = true
    if (typeof search === 'string' && search) filters.search = search

    const currentPage = Math.max(1, parseInt(page, 10) || 1)
    const pageLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10))
    const offset = (currentPage - 1) * pageLimit
    const [total, posts] = await Promise.all([
      countPosts(filters),
      listPosts({
        ...filters,
        authorFields: ['name', 'avatar'],
        sort: typeof sort === 'string' ? sort : '-publishedAt',
        offset,
        limit: pageLimit,
      }),
    ])

    return res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        total,
        page: currentPage,
        pages: Math.ceil(total / pageLimit),
        limit: pageLimit,
      },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// POST /api/posts - Admin: Create post
async function createPost(req, res) {
  try {
    const {
      title,
      excerpt,
      content,
      category,
      tags,
      featuredImage,
      featuredImageAlt,
      metaTitle,
      metaDescription,
      status,
      isTrending,
      isFeatured,
    } = req.body

    // Generate slug
    let slug = slugify(title, { lower: true, strict: true })

    // Ensure unique slug
    const existingPost = await getPostBySlug(slug)
    if (existingPost) {
      slug = `${slug}-${Date.now()}`
    }

    // Calculate reading time
    const stats = readingTime(content)

    const postData = {
      title,
      slug,
      excerpt,
      content,
      category,
      tags: tags ? tags.map((t) => t.toLowerCase().trim()) : [],
      featuredImage: featuredImage || '',
      featuredImageAlt: featuredImageAlt || title,
      author: req.user.id,
      status: status || 'draft',
      readingTime: stats.text,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      isTrending: isTrending || false,
      isFeatured: isFeatured || false,
    }

    if (status === 'published') {
      postData.publishedAt = new Date()
    }

    const post = await insertPost(postData)

    return res.status(201).json({ success: true, data: post })
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message })
  }
}

// Wrap with auth - GET is public, POST requires auth
export default async function mainHandler(req, res) {
  if (req.method === 'GET') {
    return handler(req, res)
  }
  return requireAuth(handler)(req, res)
}
