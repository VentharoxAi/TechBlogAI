import {
  deletePostBySlug,
  getPostBySlug,
  incrementPostViews,
  listPosts,
  updatePostBySlug,
} from '../../../lib/posts.mjs'
import { getTokenFromRequest, verifyToken } from '../../../lib/auth'
import slugify from 'slugify'
import readingTime from 'reading-time'

export default async function handler(req, res) {
  const { slug } = req.query

  switch (req.method) {
    case 'GET':
      return getPost(req, res, slug)
    case 'PUT':
      return updatePost(req, res, slug)
    case 'DELETE':
      return deletePost(req, res, slug)
    default:
      return res.status(405).json({ message: 'Method not allowed' })
  }
}

async function getPost(req, res, slug) {
  try {
    // Check if admin (to see drafts)
    const token = getTokenFromRequest(req)
    const user = token ? verifyToken(token) : null

    const post = await getPostBySlug(slug, {
      ...(!user ? { publicOnly: true, publishedBefore: new Date() } : {}),
      authorFields: ['name', 'avatar', 'bio'],
    })

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' })
    }

    // Increment views (only for public)
    if (!user) {
      await incrementPostViews(slug)
    }

    return res.status(200).json({ success: true, data: post })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

async function updatePost(req, res, slug) {
  try {
    // Check if user is authenticated
    const token = getTokenFromRequest(req)
    if (!token) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const user = verifyToken(token)
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token' })
    }

    const post = await getPostBySlug(slug)
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' })
    }

    const updates = { ...req.body }

    // Recalculate reading time if content changed
    if (updates.content) {
      updates.readingTime = readingTime(updates.content).text
    }

    // Regenerate slug if title changed
    if (updates.title && updates.title !== post.title) {
      let newSlug = slugify(updates.title, { lower: true, strict: true })
      const existing = await getPostBySlug(newSlug)
      if (existing) newSlug = `${newSlug}-${Date.now()}`
      updates.slug = newSlug
    }

    // Set publishedAt when first published
    if (updates.status === 'published' && post.status !== 'published') {
      updates.publishedAt = new Date()
    }

    // Update the post
    const updatedPost = await updatePostBySlug(slug, updates)

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found after update' })
    }

    return res.status(200).json({ success: true, data: updatedPost })
  } catch (error) {
    console.error('Update post error:', error)
    return res.status(400).json({ success: false, message: error.message })
  }
}

async function deletePost(req, res, slug) {
  try {
    const post = await getPostBySlug(slug)
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' })
    await deletePostBySlug(slug)

    return res.status(200).json({ success: true, message: 'Post deleted successfully' })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}
