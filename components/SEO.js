import Head from 'next/head'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'TechBlog Pro'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT

export default function SEO({
  title,
  description,
  image,
  url,
  type = 'website',
  publishedAt,
  author,
  tags = [],
  noindex = false,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  const fullUrl = url ? `${SITE_URL}${url}` : SITE_URL
  const ogImage = image || `${SITE_URL}/og-default.png`

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {!noindex && <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />}

      {/* Canonical */}
      <link rel="canonical" href={fullUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Article specific */}
      {type === 'article' && publishedAt && (
        <meta property="article:published_time" content={new Date(publishedAt).toISOString()} />
      )}
      {type === 'article' && author && <meta property="article:author" content={author} />}
      {tags.map((tag) => (
        <meta key={tag} property="article:tag" content={tag} />
      ))}

      {/* Schema.org JSON-LD */}
      {type === 'article' && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: title,
              description,
              image: ogImage,
              url: fullUrl,
              datePublished: publishedAt ? new Date(publishedAt).toISOString() : undefined,
              author: { '@type': 'Person', name: author },
              publisher: {
                '@type': 'Organization',
                name: SITE_NAME,
                logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
              },
              mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
            }),
          }}
        />
      )}

      {/* AdSense */}
      {ADSENSE_CLIENT && (
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      )}

      {/* Sitemap */}
      <link rel="sitemap" type="application/xml" href="/api/sitemap.xml" />
    </Head>
  )
}
