import posthog from 'posthog-js'

const token = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST

const missing = []
if (!token) missing.push('VITE_PUBLIC_POSTHOG_PROJECT_TOKEN')
if (!host) missing.push('VITE_PUBLIC_POSTHOG_HOST')

if (missing.length === 0) {
  posthog.init(token, {
    api_host: host,
    defaults: '2026-01-30',
  })
} else if (import.meta.env.DEV) {
  const name = missing[0]
  throw new Error(
    `${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`,
  )
}

export default posthog
