export const SITE_URL = 'https://www.clientmark.app'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`

export const FOUNDER_PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': `${SITE_URL}/about/omkar-bagul#person`,
  name: 'Omkar Bagul',
  jobTitle: 'Software Developer & Founder',
  url: 'https://omkar-dev.vercel.app',
  mainEntityOfPage: `${SITE_URL}/about/omkar-bagul`,
  worksFor: {
    '@id': `${SITE_URL}/#organization`,
  },
  sameAs: [
    'https://omkar-dev.vercel.app',
    'https://github.com/youknowom',
    'https://www.linkedin.com/in/omkar-bagul/',
  ],
}

export const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'Clientmark',
  url: SITE_URL,
  logo: `${SITE_URL}/logo512.png`,
  email: 'hello@clientmark.app',
  description:
    'Multi-tenant CRM, WhatsApp outreach, and project delivery platform with an OTP-verified client portal built for digital agencies.',
  founder: FOUNDER_PERSON_SCHEMA,
  sameAs: [
    'https://github.com/youknowom',
    'https://www.linkedin.com/in/omkar-bagul/',
  ],
}

export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Clientmark',
  url: SITE_URL,
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
}

export const SOFTWARE_APPLICATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#software`,
  name: 'Clientmark',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: SITE_URL,
  description:
    'All-in-one agency CRM and project delivery workspace featuring lead pipelines, telecaller workflows, WhatsApp templates, RBAC permissions, and a branded client tracking portal.',
  author: FOUNDER_PERSON_SCHEMA,
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
  offers: [
    {
      '@type': 'Offer',
      name: 'Free Plan',
      price: '0',
      priceCurrency: 'INR',
      url: `${SITE_URL}/pricing`,
    },
    {
      '@type': 'Offer',
      name: 'Starter Plan',
      price: '999',
      priceCurrency: 'INR',
      url: `${SITE_URL}/pricing`,
    },
    {
      '@type': 'Offer',
      name: 'Professional Plan',
      price: '2499',
      priceCurrency: 'INR',
      url: `${SITE_URL}/pricing`,
    },
    {
      '@type': 'Offer',
      name: 'Enterprise Plan',
      price: '4999',
      priceCurrency: 'INR',
      url: `${SITE_URL}/pricing`,
    },
  ],
}

export const buildBreadcrumbSchema = (items = []) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
})

export const buildFaqSchema = (faqs = []) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.a,
    },
  })),
})

export const buildArticleSchema = ({
  title,
  description,
  path,
  datePublished = '2026-12-22',
  dateModified = '2026-12-22',
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  mainEntityOfPage: `${SITE_URL}${path}`,
  image: DEFAULT_OG_IMAGE,
  datePublished,
  dateModified,
  author: FOUNDER_PERSON_SCHEMA,
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
})
