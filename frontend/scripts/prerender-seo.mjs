import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  ORGANIZATION_SCHEMA,
  WEBSITE_SCHEMA,
  SOFTWARE_APPLICATION_SCHEMA,
  FOUNDER_PERSON_SCHEMA,
  buildArticleSchema,
} from '../src/components/seo/schemas.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const buildDir = path.resolve(__dirname, '../build')
const templatePath = path.join(buildDir, 'index.html')

if (!fs.existsSync(templatePath)) {
  console.error('build/index.html not found — run vite build first.')
  process.exit(1)
}

const baseHtml = fs.readFileSync(templatePath, 'utf8')

const ROUTES = [
  {
    route: '/',
    title: 'Clientmark — Agency CRM, WhatsApp Pipelines & Client Portal',
    description:
      'Clientmark is an all-in-one CRM and project delivery platform for digital agencies. Manage leads, run telecaller workflows, send WhatsApp updates, and share an OTP-verified client portal.',
    schemas: [ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, SOFTWARE_APPLICATION_SCHEMA],
  },
  {
    route: '/features',
    title: 'Features — Lead Pipelines, WhatsApp Outreach & Client Portal | Clientmark',
    description:
      "Explore Clientmark's six connected modules: Lead Pipelines, WhatsApp Outreach & Logs, Project Milestones, OTP-Verified Client Portal, Role Dashboards, and RBAC Permissions.",
    schemas: [SOFTWARE_APPLICATION_SCHEMA],
  },
  {
    route: '/pricing',
    title: 'Pricing — Clientmark Agency CRM & Client Portal',
    description:
      'Transparent monthly and annual INR plans for digital agencies. Start free for up to 3 team members with a 14-day trial on paid tiers.',
    schemas: [SOFTWARE_APPLICATION_SCHEMA],
  },
  {
    route: '/use-cases/digital-agencies',
    title: 'CRM with Client Portal for Digital Agencies — Clientmark',
    description:
      'Replace scattered spreadsheets and status-chasing chats. Clientmark combines agency lead pipelines, telecaller workflows, WhatsApp outreach, and a branded client portal.',
    schemas: [SOFTWARE_APPLICATION_SCHEMA],
  },
  {
    route: '/guides/client-management',
    title: 'Complete Guide to Agency Lead & Client Portal Management — Clientmark',
    description:
      'A practical framework for digital agencies to organize inbound leads, structure telecaller-to-delivery handoffs, and give clients real-time visibility without status-meeting bloat.',
    ogType: 'article',
    schemas: [
      buildArticleSchema({
        title: 'Complete Guide to Agency Lead & Client Portal Management',
        description:
          'A practical framework for digital agencies to organize inbound leads, structure telecaller-to-delivery handoffs, and give clients real-time visibility.',
        path: '/guides/client-management',
      }),
    ],
  },
  {
    route: '/about',
    title: 'About Clientmark — Built by Omkar Bagul for Agencies',
    description:
      'Clientmark helps sales and delivery teams stay on top of every lead and keep clients informed in one calm, multi-tenant workspace.',
    schemas: [ORGANIZATION_SCHEMA],
  },
  {
    route: '/about/omkar-bagul',
    title: 'Omkar Bagul — Software Developer & Founder of Clientmark',
    description:
      'Omkar Bagul is a Software Developer and the founder of Clientmark, a multi-tenant agency CRM, WhatsApp outreach, and project delivery platform.',
    ogType: 'profile',
    schemas: [
      { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: FOUNDER_PERSON_SCHEMA },
      ORGANIZATION_SCHEMA,
    ],
  },
  {
    route: '/privacy',
    title: 'Privacy Policy — Clientmark',
    description: 'Plain-English summary of how Clientmark handles workspace data.',
    schemas: [],
  },
  {
    route: '/terms',
    title: 'Terms of Service — Clientmark',
    description: 'Clear ground rules for using Clientmark workspaces.',
    schemas: [],
  },
]

const escapeAttr = (str) => String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

for (const item of ROUTES) {
  const canonicalUrl = `${SITE_URL}${item.route === '/' ? '/' : item.route}`
  const jsonLdTags = item.schemas
    .map((s) => `<script data-react-helmet="true" type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ')

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title data-react-helmet="true">${escapeAttr(item.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" name="description" content="${escapeAttr(item.description)}" />`
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link data-react-helmet="true" rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta property="og:site_name" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" property="og:site_name" content="Clientmark" />`
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" property="og:title" content="${escapeAttr(item.title)}" />`
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" property="og:description" content="${escapeAttr(item.description)}" />`
    )
    .replace(
      /<meta property="og:type" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" property="og:type" content="${item.ogType || 'website'}" />`
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta name="twitter:card" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" name="twitter:card" content="summary_large_image" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" name="twitter:title" content="${escapeAttr(item.title)}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
      `<meta data-react-helmet="true" name="twitter:description" content="${escapeAttr(item.description)}" />`
    )
    .replace(
      '</head>',
      `    <meta data-react-helmet="true" name="robots" content="index, follow, max-image-preview:large" />\n    ${jsonLdTags}\n  </head>`
    )

  if (item.route === '/') {
    fs.writeFileSync(templatePath, html)
  } else {
    const outDir = path.join(buildDir, item.route.replace(/^\/+/, ''))
    fs.mkdirSync(outDir, { recursive: true })
    fs.writeFileSync(path.join(outDir, 'index.html'), html)
  }
}

console.log(`Pre-rendered SEO metadata & JSON-LD for ${ROUTES.length} public routes.`)
