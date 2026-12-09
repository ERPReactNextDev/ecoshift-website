/**
 * Redirect manager — 301/302 redirects for moved or deleted content.
 *
 * Sources (DB wins over the static legacy map):
 *  1. Supabase table `redirects` (managed from the admin SEO page)
 *  2. Static legacy map below (kept in code for zero-dependency boot)
 *
 * The middleware imports `getRedirectMap()` (cached 60s) so new redirects
 * apply within a minute without a redeploy.
 */
import { supabaseAdmin } from './supabase-server'
import { pingIndexNowSilent } from './indexnow'

/** Legacy static redirects — code-managed */
export const staticRedirectMap: Record<string, string> = {
  '/old-products': '/products',
  '/about-us': '/about',
  '/our-products': '/products',
  '/contact-us': '/contact',
  '/locations': '/branches'
}

export interface RedirectEntry {
  id: string
  source: string
  destination: string
  statusCode: 301 | 302
  note: string | null
  created_at: string
}

export interface RedirectMapResult {
  available: boolean
  redirects: RedirectEntry[]
  error?: string
}

const g = globalThis as unknown as {
  __ecoRedirectMap?: { map: Record<string, { destination: string; statusCode: 301 | 302 }>; ts: number }
}
const CACHE_TTL = 60 * 1000

function isMissingTable(message: string): boolean {
  return message.includes('42P01') || /does not exist/i.test(message)
}

/** Normalize a user-supplied path: ensure leading slash, strip trailing slash */
export function normalizeRedirectPath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed) return ''
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withSlash.replace(/\/$/, '') || '/'
}

/** Full merged redirect map (static + DB), cached 60s. Middleware-compatible. */
export async function getRedirectMap(force = false): Promise<Record<string, { destination: string; statusCode: 301 | 302 }>> {
  const cached = g.__ecoRedirectMap
  if (!force && cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.map
  }

  const map: Record<string, { destination: string; statusCode: 301 | 302 }> = {}
  for (const [source, destination] of Object.entries(staticRedirectMap)) {
    map[source] = { destination, statusCode: 301 }
  }

  const { data, error } = await supabaseAdmin
    .from('redirects')
    .select('id, source, destination, status_code, note, created_at')

  if (!error) {
    for (const row of (data ?? []) as { source: string; destination: string; status_code: number }[]) {
      const source = normalizeRedirectPath(row.source)
      const destination = normalizeRedirectPath(row.destination)
      if (source && destination) {
        map[source] = { destination, statusCode: row.status_code === 302 ? 302 : 301 }
      }
    }
  } else if (!isMissingTable(error.message)) {
    console.error('[redirects] map error:', error.message)
  }

  g.__ecoRedirectMap = { map, ts: Date.now() }
  return map
}

/** Back-compat sync export for the static map only (no DB dependency) */
export const redirectMap = staticRedirectMap

export async function listRedirects(): Promise<RedirectMapResult> {
  const { data, error } = await supabaseAdmin
    .from('redirects')
    .select('id, source, destination, status_code, note, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    if (isMissingTable(error.message)) {
      return { available: false, redirects: [], error: 'redirects table not created yet — run supabase/migrations/20261209140000_add_redirects.sql' }
    }
    console.error('[redirects] list error:', error.message)
    return { available: false, redirects: [], error: error.message }
  }

  return {
    available: true,
    redirects: (data ?? []).map(row => ({
      id: String(row.id),
      source: row.source,
      destination: row.destination,
      statusCode: row.status_code === 302 ? 302 : 301,
      note: row.note ?? null,
      created_at: row.created_at
    }))
  }
}

export async function createRedirect(options: {
  source: string
  destination: string
  statusCode: 301 | 302
  note?: string
}): Promise<{ success: boolean; error?: string }> {
  const source = normalizeRedirectPath(options.source)
  const destination = normalizeRedirectPath(options.destination)

  if (!source || source === '/') return { success: false, error: 'A valid source path is required' }
  if (!destination || destination === '/') return { success: false, error: 'A valid destination path is required' }
  if (source === destination) return { success: false, error: 'Source and destination must differ' }

  // Block redirect loops: A → B → A
  const map = await getRedirectMap(true)
  const dest = map[destination]
  if (dest && normalizeRedirectPath(dest.destination) === source) {
    return { success: false, error: `Loop detected: ${destination} already redirects to ${dest.destination}` }
  }

  const { error } = await supabaseAdmin
    .from('redirects')
    .upsert(
      {
        source,
        destination,
        status_code: options.statusCode,
        note: options.note ?? null
      },
      { onConflict: 'source' }
    )

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'redirects table not created yet — run the migration first' }
    }
    console.error('[redirects] create error:', error.message)
    return { success: false, error: error.message }
  }

  g.__ecoRedirectMap = undefined // invalidate cache
  // Tell search engines the content moved
  pingIndexNowSilent([destination])
  return { success: true }
}

export async function deleteRedirect(id: string): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabaseAdmin.from('redirects').delete().eq('id', id)

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'redirects table not created yet — run the migration first' }
    }
    console.error('[redirects] delete error:', error.message)
    return { success: false, error: error.message }
  }

  g.__ecoRedirectMap = undefined
  return { success: true }
}
