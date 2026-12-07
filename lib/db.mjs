import { createClient } from '@libsql/client'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    _id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'author',
    avatar TEXT NOT NULL DEFAULT '',
    bio TEXT,
    isActive INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS posts (
    _id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    featuredImage TEXT NOT NULL DEFAULT '',
    featuredImageAlt TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]',
    author TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    publishedAt TEXT,
    metaTitle TEXT,
    metaDescription TEXT,
    canonicalUrl TEXT,
    ogImage TEXT,
    views INTEGER NOT NULL DEFAULT 0,
    readingTime TEXT NOT NULL DEFAULT '5 min read',
    isTrending INTEGER NOT NULL DEFAULT 0,
    isFeatured INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS posts_slug_idx ON posts (slug)',
  'CREATE INDEX IF NOT EXISTS posts_category_status_idx ON posts (category, status)',
  'CREATE INDEX IF NOT EXISTS posts_published_at_idx ON posts (publishedAt DESC)',
  'CREATE INDEX IF NOT EXISTS posts_trending_published_at_idx ON posts (isTrending, publishedAt DESC)',
  'CREATE INDEX IF NOT EXISTS posts_featured_published_at_idx ON posts (isFeatured, publishedAt DESC)',
]

let client
let schemaPromise

export function getClient() {
  if (client) return client

  const url = process.env.TURSO_DATABASE_URL
  const authToken = process.env.TURSO_AUTH_TOKEN
  const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true'

  if (isVercel && (!url || !url.startsWith('libsql://'))) {
    throw new Error('Set TURSO_DATABASE_URL to a libsql:// Turso database URL on Vercel.')
  }
  if (url && url.startsWith('libsql://') && !authToken) {
    throw new Error('Set TURSO_AUTH_TOKEN for the configured Turso database.')
  }
  if (!url && process.env.NODE_ENV === 'production') {
    throw new Error('Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN for production.')
  }

  if (!url) {
    const localPath = join(process.cwd(), 'data', 'techblog.db')
    mkdirSync(dirname(localPath), { recursive: true })
    client = createClient({ url: pathToFileURL(localPath).href })
  } else {
    client = createClient({ url, authToken })
  }

  return client
}

export async function initializeDatabase() {
  if (!schemaPromise) {
    schemaPromise = getClient()
      .batch(schema.map((sql) => ({ sql, args: [] })), 'write')
      .catch((error) => {
        schemaPromise = null
        throw error
      })
  }

  await schemaPromise
}

export async function execute(sql, args = []) {
  await initializeDatabase()
  return getClient().execute({ sql, args })
}
