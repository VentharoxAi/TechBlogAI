import { listPosts } from '../../lib/posts.mjs'

export default async function handler(req, res) {
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'
  const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'TechBlog Pro'

  const posts = await listPosts({
    publicOnly: true,
    publishedBefore: new Date(),
    authorFields: ['name'],
    sort: '-publishedAt',
    limit: 50,
  })

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}</link>
    <description>Latest AI, SQA and Technology articles</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/api/rss.xml" rel="self" type="application/rss+xml"/>
    ${posts
      .map(
        (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${SITE_URL}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
      <description><![CDATA[${post.excerpt}]]></description>
      <author>${post.author?.name || 'Admin'}</author>
      <category>${post.category}</category>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>`
      )
      .join('')}
  </channel>
</rss>`

  res.setHeader('Content-Type', 'application/rss+xml; charset=UTF-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600')
  return res.send(rss)
}
