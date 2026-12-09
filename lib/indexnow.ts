/**
 * IndexNow — automatically ping Bing and Yandex whenever a page is
 * published, updated, or deleted, so it gets re-crawled immediately.
 *
 * Setup:
 *  1. Generate a key at https://www.bing.com/indexnow
 *  2. Set INDEXNOW_KEY=<your-key> in .env.local (and Vercel env vars)
 *  3. Add a file at /public/<your-key>.txt containing just the key —
 *     search engines verify ownership by fetching that URL.
 *
 * Usage:
 *   await pingIndexNow(['/products/solar-panel', '/blog/my-post'])
 */
import { SITE_URL } from './site'

const INDEXNOW_ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow',
  'https://yandex.com/indexnow'
]

export interface IndexNowResult {
  success: boolean
  pinged: number
  skipped: number
  errors: string[]
}

/**
 * Ping search engines about one or more URLs via IndexNow.
 * Silently skips when INDEXNOW_KEY is not configured.
 */
export async function pingIndexNow(paths: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim()
  if (!key) {
    return { success: false, pinged: 0, skipped: paths.length, errors: ['INDEXNOW_KEY not configured'] }
  }

  const urls = paths.map(p => {
    const path = p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? p : `/${p}`}`
    return path.replace(/\/$/, '') || SITE_URL
  })

  const body = {
    host: new URL(SITE_URL).hostname,
    key,
    keyLocation: `${SITE_URL}/${key}.txt`,
    urlList: urls
  }

  const errors: string[] = []
  let pinged = 0

  // Send to all endpoints in parallel; a failure at one does not block the others
  await Promise.allSettled(
    INDEXNOW_ENDPOINTS.map(async endpoint => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(10_000)
        })

        if (res.status === 200 || res.status === 202) {
          pinged++
        } else {
          const text = await res.text().catch(() => '')
          errors.push(`${endpoint}: HTTP ${res.status}${text ? ` — ${text.slice(0, 120)}` : ''}`)
        }
      } catch (e) {
        errors.push(`${endpoint}: ${e instanceof Error ? e.message : String(e)}`)
      }
    })
  )

  if (pinged > 0) {
    console.info(`[indexnow] Pinged ${pinged}/${INDEXNOW_ENDPOINTS.length} endpoints for ${urls.length} URL(s)`)
  }

  return { success: pinged > 0, pinged, skipped: 0, errors }
}

/**
 * Best-effort fire-and-forget wrapper — catches errors so it never
 * blocks the caller (use in API route after a save/delete action).
 */
export function pingIndexNowSilent(paths: string[]): void {
  pingIndexNow(paths).catch(e =>
    console.error('[indexnow] unexpected error:', e instanceof Error ? e.message : e)
  )
}
