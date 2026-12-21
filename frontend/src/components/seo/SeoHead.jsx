import React from 'react'
import { Helmet } from 'react-helmet'
import { SITE_URL, DEFAULT_OG_IMAGE, buildBreadcrumbSchema } from './schemas'

/**
 * Reusable SEO metadata + JSON-LD head manager for public and private routes.
 */
export default function SeoHead({
  title,
  description,
  canonicalPath = '/',
  noindex = false,
  ogType = 'website',
  image = DEFAULT_OG_IMAGE,
  breadcrumbs = null,
  schemas = [],
}) {
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`
  const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath.replace(/\/+$/, '')}`
  const robotsContent = noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'

  const allSchemas = [
    ...(breadcrumbs && breadcrumbs.length > 0 ? [buildBreadcrumbSchema(breadcrumbs)] : []),
    ...schemas.filter(Boolean),
  ]

  return (
    <Helmet>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={robotsContent} />
      {!noindex && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph */}
      <meta property="og:site_name" content="Clientmark" />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      {!noindex && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={image} />

      {/* JSON-LD Structured Data */}
      {allSchemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  )
}
