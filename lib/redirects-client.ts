/**
 * Edge-safe redirect map client used by the middleware. Fetches the merged
 * map (static + Supabase) from /api/redirects-map and caches it in-process
 * for 60 seconds. No Supabase/next/headers imports — middleware compatible.
 */

interface RedirectTarget {
  destination: string
  statusCode: 301 | 302
}

const g = globalThis as unknown as {
  __ecoEdgeRedirects?: { map: Record<string, RedirectTarget>; ts: number }
}
const CACHE_TTL = 60 * 1000

export async function getEdgeRedirectMap(origin: string): Promise<Record<string, RedirectTarget>> {
  const cached = g.__ecoEdgeRedirects
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.map
  }

  let map: Record<string, RedirectTarget> = {}
  try {
    const res = await fetch(`${origin}/api/redirects-map`, { cache: 'no-store' })
    if (res.ok) {
      const body = (await res.json()) as { map: Record<string, RedirectTarget> }
      map = body.map ?? {}
    }
  } catch (e) {
    console.error('[middleware/redirects] fetch failed:', e instanceof Error ? e.message : e)
  }

  g.__ecoEdgeRedirects = { map, ts: Date.now() }
  return map
}
