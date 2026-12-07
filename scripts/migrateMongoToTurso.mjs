import nextEnv from '@next/env'
import mongoose from 'mongoose'
import { getClient, initializeDatabase } from '../lib/db.mjs'

nextEnv.loadEnvConfig(process.cwd())

let targetClient

function isoDate(value, fallback = null) {
  if (!value) return fallback
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) throw new Error('MongoDB contains an invalid date.')
  return date.toISOString()
}

function userStatement(user) {
  const now = new Date().toISOString()
  return {
    sql: `INSERT INTO users (_id, name, email, password, role, avatar, bio, isActive, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      String(user._id),
      String(user.name || ''),
      String(user.email || '').toLowerCase(),
      String(user.password || ''),
      String(user.role || 'author'),
      String(user.avatar || ''),
      user.bio || null,
      user.isActive === false ? 0 : 1,
      isoDate(user.createdAt, now),
      isoDate(user.updatedAt, now),
    ],
  }
}

function postStatement(post) {
  const now = new Date().toISOString()
  const tags = Array.isArray(post.tags) ? post.tags.map((tag) => String(tag).toLowerCase().trim()) : []
  return {
    sql: `INSERT INTO posts (
      _id, title, slug, excerpt, content, featuredImage, featuredImageAlt, category,
      tags, author, status, publishedAt, metaTitle, metaDescription, canonicalUrl,
      ogImage, views, readingTime, isTrending, isFeatured, createdAt, updatedAt
    ) VALUES (${new Array(22).fill('?').join(', ')})`,
    args: [
      String(post._id),
      String(post.title || ''),
      String(post.slug || ''),
      String(post.excerpt || ''),
      String(post.content || ''),
      String(post.featuredImage || ''),
      String(post.featuredImageAlt || ''),
      String(post.category || ''),
      JSON.stringify(tags),
      post.author ? String(post.author) : null,
      String(post.status || 'draft'),
      isoDate(post.publishedAt),
      post.metaTitle || null,
      post.metaDescription || null,
      post.canonicalUrl || null,
      post.ogImage || null,
      Number(post.views || 0),
      String(post.readingTime || '5 min read'),
      post.isTrending ? 1 : 0,
      post.isFeatured ? 1 : 0,
      isoDate(post.createdAt, now),
      isoDate(post.updatedAt, now),
    ],
  }
}

async function migrate() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI to the source MongoDB database.')
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    throw new Error('Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to the destination database.')
  }

  await mongoose.connect(process.env.MONGODB_URI)
  const [users, posts] = await Promise.all([
    mongoose.connection.collection('users').find({}).toArray(),
    mongoose.connection.collection('posts').find({}).toArray(),
  ])

  await initializeDatabase()
  targetClient = getClient()
  const [userCount, postCount] = await Promise.all([
    targetClient.execute('SELECT COUNT(*) AS count FROM users'),
    targetClient.execute('SELECT COUNT(*) AS count FROM posts'),
  ])
  if (Number(userCount.rows[0].count) || Number(postCount.rows[0].count)) {
    throw new Error('Turso destination is not empty. Migration stopped to avoid overwriting data.')
  }

  const transaction = await targetClient.transaction('write')
  try {
    for (const user of users) await transaction.execute(userStatement(user))
    for (const post of posts) await transaction.execute(postStatement(post))
    await transaction.commit()
  } catch (error) {
    await transaction.rollback()
    throw error
  }

  console.log(`Migration complete: ${users.length} users and ${posts.length} posts copied.`)
}

migrate()
  .catch((error) => {
    const message = String(error.message || error).replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, 'mongodb://[redacted]')
    console.error('MongoDB to Turso migration failed:', message)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
    if (targetClient) await targetClient.close()
  })
