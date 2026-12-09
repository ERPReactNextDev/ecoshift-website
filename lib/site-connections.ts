/**
 * Site connections — verification meta tags for Ahrefs, Baidu, Bing,
 * Google, Pinterest, and Yandex. Verify the site with each platform and
 * the matching meta tag is rendered on every page.
 *
 * Codes come from two sources (DB wins):
 *  1. Supabase table `site_connections` (managed from the admin SEO page)
 *  2. Environment variables (useful for first setup / Vercel env)
 */
import { supabaseAdmin } from './supabase-server'
import { unstable_cache } from 'next/cache'

export interface SiteConnectionPlatform {
  platform: 'ahrefs' | 'baidu' | 'bing' | 'google' | 'pinterest' | 'yandex'
  label: string
  /** The meta tag name each platform looks for */
  metaName: string
  /** Where to get the code */
  instructions: string
  signupUrl: string
  /** Env var fallback */
  envVar: string
}

export const SITE_CONNECTION_PLATFORMS: SiteConnectionPlatform[] = [
  {
    platform: 'ahrefs',
    label: 'Ahrefs',
    metaName: 'ahrefs-site-verification',
    instructions: 'Get your verification code in Ahrefs (Site Explorer → ownership verification).',
    signupUrl: 'https://ahrefs.com/website-verification',
    envVar: 'AHREFS_SITE_VERIFICATION'
  },
  {
    platform: 'baidu',
    label: 'Baidu',
    metaName: 'baidu-site-verification',
    instructions: 'Get your verification code in Baidu Webmaster tools (Ziyuan).',
    signupUrl: 'https://ziyuan.baidu.com/',
    envVar: 'BAIDU_SITE_VERIFICATION'
  },
  {
    platform: 'bing',
    label: 'Bing',
    metaName: 'msvalidate.01',
    instructions: 'Get your verification code in Bing Webmaster tools.',
    signupUrl: 'https://www.bing.com/webmasters',
    envVar: 'BING_SITE_VERIFICATION'
  },
  {
    platform: 'google',
    label: 'Google',
    metaName: 'google-site-verification',
    instructions: 'Get your verification code in Google Search Console.',
    signupUrl: 'https://search.google.com/search-console',
    envVar: 'NEXT_PUBLIC_GSC_VERIFICATION' // existing var, kept for compatibility
  },
  {
    platform: 'pinterest',
    label: 'Pinterest',
    metaName: 'p:domain_verify',
    instructions: 'Claim your site over at Pinterest (Settings → Claim your website).',
    signupUrl: 'https://pinterest.com/settings/claim',
    envVar: 'PINTEREST_SITE_VERIFICATION'
  },
  {
    platform: 'yandex',
    label: 'Yandex',
    metaName: 'yandex-verification',
    instructions: 'Get your verification code in Yandex Webmaster tools.',
    signupUrl: 'https://webmaster.yandex.com/',
    envVar: 'YANDEX_VERIFICATION'
  }
]

export interface SiteConnection {
  platform: SiteConnectionPlatform['platform']
  label: string
  metaName: string
  instructions: string
  signupUrl: string
  envVar: string
  code: string | null
  source: 'database' | 'env' | 'none'
}

export interface SiteConnectionsResult {
  available: boolean
  connections: SiteConnection[]
  verifiedCount: number
  error?: string
}

/** 60s in-process cache so the root layout does not hit Supabase per request */
const g = globalThis as unknown as { __ecoSiteConnections?: { data: SiteConnectionsResult; ts: number } }
const CACHE_TTL = 60 * 1000

function isMissingTable(message: string): boolean {
  return message.includes('42P01') || /does not exist/i.test(message)
}

async function fetchSiteConnections(): Promise<SiteConnectionsResult> {
  let dbCodes = new Map<string, string>()
  let available = true
  let error: string | undefined

  const { data, error: dbError } = await supabaseAdmin
    .from('site_connections')
    .select('platform, code')

  if (dbError) {
    if (isMissingTable(dbError.message)) {
      available = false
      error = 'site_connections table not created yet — run supabase/migrations/20261209130000_add_site_connections.sql'
    } else {
      // Non-fatal: fall back to env-only
      console.error('[site-connections] db error:', dbError.message)
      error = dbError.message
    }
  } else {
    for (const row of (data ?? []) as { platform: string; code: string }[]) {
      if (row.platform && row.code) dbCodes.set(row.platform, row.code)
    }
  }

  const connections: SiteConnection[] = SITE_CONNECTION_PLATFORMS.map(def => {
    const dbCode = dbCodes.get(def.platform)
    if (dbCode) {
      return { ...def, code: dbCode, source: 'database' as const }
    }
    const envCode = process.env[def.envVar]?.trim()
    if (envCode) {
      return { ...def, code: envCode, source: 'env' as const }
    }
    return { ...def, code: null, source: 'none' as const }
  })

  return {
    available,
    connections,
    verifiedCount: connections.filter(c => c.code).length,
    ...(error ? { error } : {})
  }
}

// Next.js data cache: the root layout awaits this on every page, so cache the
// Supabase lookup across requests/restarts instead of hitting the DB each time.
const fetchSiteConnectionsCached = unstable_cache(fetchSiteConnections, ['site-connections'], {
  revalidate: 300
})

export async function getSiteConnections(force = false): Promise<SiteConnectionsResult> {
  if (force) return fetchSiteConnections()

  const cached = g.__ecoSiteConnections
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data
  }

  const result = await fetchSiteConnectionsCached()
  g.__ecoSiteConnections = { data: result, ts: Date.now() }
  return result
}

/**
 * The meta tags to render in <head> — only for platforms with a code.
 */
export async function getVerificationMetaTags(): Promise<
  { name: string; content: string }[]
> {
  const { connections } = await getSiteConnections()
  return connections
    .filter(c => c.code)
    .map(c => ({ name: c.metaName, content: c.code as string }))
}

export async function setSiteConnection(
  platform: string,
  code: string
): Promise<{ success: boolean; error?: string }> {
  const def = SITE_CONNECTION_PLATFORMS.find(p => p.platform === platform)
  if (!def) return { success: false, error: `Unknown platform: ${platform}` }
  if (!code.trim()) return { success: false, error: 'Verification code is required' }

  const { error } = await supabaseAdmin
    .from('site_connections')
    .upsert(
      { platform, code: code.trim(), updated_at: new Date().toISOString() },
      { onConflict: 'platform' }
    )

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'site_connections table not created yet — run the migration first' }
    }
    console.error('[site-connections] save error:', error.message)
    return { success: false, error: error.message }
  }

  // Invalidate the cache so new tags render immediately
  g.__ecoSiteConnections = undefined
  return { success: true }
}

export async function clearSiteConnection(
  platform: string
): Promise<{ success: boolean; error?: string }> {
  const def = SITE_CONNECTION_PLATFORMS.find(p => p.platform === platform)
  if (!def) return { success: false, error: `Unknown platform: ${platform}` }

  const { error } = await supabaseAdmin
    .from('site_connections')
    .delete()
    .eq('platform', platform)

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'site_connections table not created yet — run the migration first' }
    }
    console.error('[site-connections] clear error:', error.message)
    return { success: false, error: error.message }
  }

  g.__ecoSiteConnections = undefined
  return { success: true }
}
