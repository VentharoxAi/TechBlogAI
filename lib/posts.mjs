import { randomUUID } from 'node:crypto'
import { execute } from './db.mjs'

const writableFields = [
  'title',
  'slug',
  'excerpt',
  'content',
  'featuredImage',
  'featuredImageAlt',
  'category',
  'tags',
  'author',
  'status',
  'publishedAt',
  'metaTitle',
  'metaDescription',
  'canonicalUrl',
  'ogImage',
  'views',
  'readingTime',
  'isTrending',
  'isFeatured',
]

function dateValue(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) throw new Error('Invalid post date')
  return date.toISOString()
}

function mapPost(row) {
  if (!row) return null
  const tags = JSON.parse(row.tags || '[]')
  if (!Array.isArray(tags)) throw new Error('Stored post tags must be a JSON array')

  const post = {
    _id: String(row._id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    featuredImage: row.featuredImage,
    featuredImageAlt: row.featuredImageAlt,
    category: row.category,
    tags,
    status: row.status,
    publishedAt: row.publishedAt,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    canonicalUrl: row.canonicalUrl,
    ogImage: row.ogImage,
    views: Number(row.views || 0),
    readingTime: row.readingTime,
    isTrending: Boolean(row.isTrending),
    isFeatured: Boolean(row.isFeatured),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }

  if (row.author_id) {
    post.author = { _id: String(row.author_id) }
    if (row.author_name !== undefined) post.author.name = row.author_name
    if (row.author_avatar !== undefined) post.author.avatar = row.author_avatar
    if (row.author_bio !== undefined) post.author.bio = row.author_bio
  } else {
    post.author = null
  }

  return post
}

function whereFor(options = {}) {
  const clauses = []
  const args = []

  if (options.status) {
    clauses.push('p.status = ?')
    args.push(options.status)
  }
  if (options.statuses && options.statuses.length) {
    clauses.push(`p.status IN (${options.statuses.map(() => '?').join(', ')})`)
    args.push(...options.statuses)
  }
  if (options.publicOnly) {
    clauses.push("p.status = 'published'")
    clauses.push('p.publishedAt IS NOT NULL')
    clauses.push('p.publishedAt <= ?')
    args.push(dateValue(options.publishedBefore || new Date()))
  }
  if (options.category) {
    clauses.push('p.category = ?')
    args.push(options.category)
  }
  if (options.tag) {
    clauses.push("EXISTS (SELECT 1 FROM json_each(p.tags) WHERE lower(value) = lower(?))")
    args.push(options.tag)
  }
  if (options.trending) clauses.push('p.isTrending = 1')
  if (options.featured) clauses.push('p.isFeatured = 1')
  if (options.excludeId) {
    clauses.push('p._id <> ?')
    args.push(options.excludeId)
  }
  if (options.search) {
    const search = String(options.search).slice(0, 200)
    clauses.push(`(
      instr(lower(p.title), lower(?)) > 0 OR
      instr(lower(p.excerpt), lower(?)) > 0 OR
      EXISTS (SELECT 1 FROM json_each(p.tags) WHERE instr(lower(value), lower(?)) > 0)
    )`)
    args.push(search, search, search)
  }

  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', args }
}

function authorSelect(fields = ['name', 'avatar']) {
  const aliases = {
    name: 'author_name',
    avatar: 'author_avatar',
    bio: 'author_bio',
  }
  return fields
    .filter((field) => Object.prototype.hasOwnProperty.call(aliases, field))
    .map((field) => `u.${field} AS ${aliases[field]}`)
}

function orderBy(sort = '-publishedAt') {
  const descending = sort.startsWith('-')
  const field = descending ? sort.slice(1) : sort
  const columns = {
    publishedAt: 'p.publishedAt',
    createdAt: 'p.createdAt',
    updatedAt: 'p.updatedAt',
    views: 'p.views',
    title: 'p.title',
  }
  return `${columns[field] || columns.publishedAt} ${descending ? 'DESC' : 'ASC'}`
}

export async function listPosts(options = {}) {
  const { sql, args } = whereFor(options)
  const postFields = [
    '_id', 'title', 'slug', 'excerpt', 'content', 'featuredImage', 'featuredImageAlt',
    'category', 'tags', 'author', 'status', 'publishedAt', 'metaTitle', 'metaDescription',
    'canonicalUrl', 'ogImage', 'views', 'readingTime', 'isTrending', 'isFeatured',
    'createdAt', 'updatedAt',
  ]
  const postSelect = options.fields?.length
    ? [...new Set(['_id', ...options.fields])]
      .filter((field) => postFields.includes(field))
      .map((field) => `p.${field}`)
    : ['p.*']
  const select = [...postSelect, 'u._id AS author_id', ...authorSelect(options.authorFields)]
  let query = `SELECT ${select.join(', ')}
    FROM posts p
    LEFT JOIN users u ON u._id = p.author
    ${sql}
    ORDER BY ${orderBy(options.sort)}`

  if (options.limit !== undefined) {
    query += ' LIMIT ?'
    args.push(Math.max(0, Math.min(Number(options.limit) || 0, 100)))
  }
  if (options.offset !== undefined) {
    if (options.limit === undefined) query += ' LIMIT -1'
    query += ' OFFSET ?'
    args.push(Math.max(0, Number(options.offset) || 0))
  }

  const result = await execute(query, args)
  return result.rows.map(mapPost)
}

export async function getPostBySlug(slug, options = {}) {
  const { sql, args } = whereFor(options)
  const fields = ['u._id AS author_id', ...authorSelect(options.authorFields)]
  const result = await execute(
    `SELECT p.*, ${fields.join(', ')}
      FROM posts p
      LEFT JOIN users u ON u._id = p.author
      ${sql ? `${sql} AND p.slug = ?` : 'WHERE p.slug = ?'}
      LIMIT 1`,
    [...args, slug]
  )
  return mapPost(result.rows[0])
}

export async function countPosts(options = {}) {
  const { sql, args } = whereFor(options)
  const result = await execute(`SELECT COUNT(*) AS total FROM posts p ${sql}`, args)
  return Number(result.rows[0].total)
}

export async function getCategoryCounts(publishedBefore = new Date()) {
  const result = await execute(
    "SELECT category, COUNT(*) AS count FROM posts WHERE status = 'published' AND publishedAt IS NOT NULL AND publishedAt <= ? GROUP BY category",
    [dateValue(publishedBefore)]
  )
  return result.rows.map((row) => ({ _id: row.category, count: Number(row.count) }))
}

export async function createPost(data) {
  const title = String(data.title || '').trim()
  const slug = String(data.slug || '').trim().toLowerCase()
  const excerpt = String(data.excerpt || '').trim()
  const content = String(data.content || '')
  const category = String(data.category || '')
  const status = data.status || 'draft'
  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || excerpt
  const categories = ['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews']

  if (!title || !excerpt || !content) throw new Error('Title, excerpt, and content are required')
  if (!slug) throw new Error('Post slug is required')
  if (!data.author) throw new Error('Post author is required')
  if (title.length > 200) throw new Error('Title cannot exceed 200 characters')
  if (excerpt.length > 500) throw new Error('Excerpt cannot exceed 500 characters')
  if (metaTitle.length > 70) throw new Error('Meta title cannot exceed 70 characters')
  if (metaDescription.length > 160) throw new Error('Meta description cannot exceed 160 characters')
  if (!categories.includes(category)) throw new Error('Invalid post category')
  if (!['draft', 'published', 'scheduled'].includes(status)) throw new Error('Invalid post status')

  const now = new Date().toISOString()
  const values = {
    _id: randomUUID(),
    title,
    slug,
    excerpt,
    content,
    featuredImage: data.featuredImage || '',
    featuredImageAlt: data.featuredImageAlt || '',
    category,
    tags: JSON.stringify(Array.isArray(data.tags) ? data.tags.map((tag) => String(tag).toLowerCase().trim()) : []),
    author: data.author,
    status,
    publishedAt: dateValue(data.publishedAt),
    metaTitle,
    metaDescription,
    canonicalUrl: data.canonicalUrl || null,
    ogImage: data.ogImage || null,
    views: Number(data.views || 0),
    readingTime: data.readingTime || '5 min read',
    isTrending: data.isTrending ? 1 : 0,
    isFeatured: data.isFeatured ? 1 : 0,
    createdAt: dateValue(data.createdAt) || now,
    updatedAt: dateValue(data.updatedAt) || now,
  }
  const columns = Object.keys(values)

  await execute(
    `INSERT INTO posts (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    columns.map((column) => values[column])
  )
  return getPostBySlug(values.slug, { authorFields: ['name', 'avatar'] })
}

export async function updatePostBySlug(slug, updates) {
  const fields = Object.keys(updates).filter((field) => writableFields.includes(field))
  if (!fields.length) return getPostBySlug(slug)
  if (updates.title !== undefined && (!String(updates.title).trim() || String(updates.title).length > 200)) {
    throw new Error('Title is required and cannot exceed 200 characters')
  }
  if (updates.excerpt !== undefined && (!String(updates.excerpt).trim() || String(updates.excerpt).length > 500)) {
    throw new Error('Excerpt is required and cannot exceed 500 characters')
  }
  if (updates.content !== undefined && !String(updates.content)) {
    throw new Error('Content is required')
  }
  if (updates.category !== undefined && !['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews'].includes(updates.category)) {
    throw new Error('Invalid post category')
  }
  if (updates.status !== undefined && !['draft', 'published', 'scheduled'].includes(updates.status)) {
    throw new Error('Invalid post status')
  }
  if (updates.metaTitle !== undefined && String(updates.metaTitle).length > 70) {
    throw new Error('Meta title cannot exceed 70 characters')
  }
  if (updates.metaDescription !== undefined && String(updates.metaDescription).length > 160) {
    throw new Error('Meta description cannot exceed 160 characters')
  }

  const values = fields.map((field) => {
    const value = updates[field]
    if (field === 'tags') return JSON.stringify(Array.isArray(value) ? value.map((tag) => String(tag).toLowerCase().trim()) : [])
    if (field === 'publishedAt') return dateValue(value)
    if (field === 'title' || field === 'excerpt') return String(value).trim()
    if (field === 'slug') return String(value).toLowerCase()
    if (field === 'isTrending' || field === 'isFeatured') return value ? 1 : 0
    return value
  })
  values.push(new Date().toISOString(), slug)

  await execute(
    `UPDATE posts SET ${fields.map((field) => `${field} = ?`).join(', ')}, updatedAt = ? WHERE slug = ?`,
    values
  )
  return getPostBySlug(updates.slug || slug, { authorFields: ['name', 'avatar'] })
}

export async function incrementPostViews(slug) {
  await execute('UPDATE posts SET views = views + 1, updatedAt = ? WHERE slug = ?', [
    new Date().toISOString(),
    slug,
  ])
}

export async function deletePostBySlug(slug) {
  const result = await execute('DELETE FROM posts WHERE slug = ?', [slug])
  return result.rowsAffected > 0
}
