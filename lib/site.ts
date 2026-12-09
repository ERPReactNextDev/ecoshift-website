const FALLBACK_SITE_URL = 'https://ecoshift-corporation.vercel.app'

function normalizeSiteUrl(value: string | undefined): string | undefined {
  if (!value) return undefined

  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    const hostname = url.hostname.toLowerCase()
    if (
      url.protocol !== 'https:' ||
      hostname === 'example.com' ||
      hostname.endsWith('.example.com') ||
      hostname === 'localhost'
    ) {
      return undefined
    }
    return url.origin
  } catch {
    return undefined
  }
}

export const SITE_URL =
  normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
  normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  FALLBACK_SITE_URL

export const SITE_NAME = 'Ecoshift Corporation'
