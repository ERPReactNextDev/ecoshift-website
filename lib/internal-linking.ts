/**
 * Internal linking utilities: text link counter (from/to) and internal
 * linking suggestions, computed from the actual crawled pages of the site.
 */
import { getTopWords } from './seo-analyzer'

export interface CrawledPage {
  /** Site-relative path, e.g. /products/chairs */
  path: string
  /** Absolute URL the page was fetched from */
  url: string
  title: string
  /** Visible text of the page (scripts/styles stripped) */
  text: string
  /** Site-relative internal link targets found on this page (dupes kept) */
  internalLinks: string[]
}

export interface LinkGraphEntry {
  path: string
  outboundCount: number
  inboundCount: number
  inboundSources: { path: string; count: number }[]
}

export interface LinkingSuggestion {
  from: string
  to: string
  toTitle: string
  toUrl: string
  sharedKeywords: string[]
  reason: string
}

/** Convert any href to a site-relative path, or null if external/invalid */
export function hrefToPath(href: string, siteUrl: string): string | null {
  try {
    const resolved = new URL(href, siteUrl)
    if (resolved.hostname !== new URL(siteUrl).hostname) return null
    return (resolved.pathname.replace(/\/$/, '') || '/')
  } catch {
    if (href.startsWith('/')) return href.replace(/\/$/, '') || '/'
    return null
  }
}

/**
 * Text link counter: for every crawled page, count internal links FROM the
 * page (outbound) and TO the page from all other crawled pages (inbound),
 * with the list of source pages.
 */
export function buildLinkGraph(pages: CrawledPage[]): Record<string, LinkGraphEntry> {
  const graph: Record<string, LinkGraphEntry> = {}

  for (const page of pages) {
    graph[page.path] = {
      path: page.path,
      outboundCount: page.internalLinks.length,
      inboundCount: 0,
      inboundSources: []
    }
  }

  for (const source of pages) {
    // count link occurrences per target from this source
    const perTarget = new Map<string, number>()
    for (const target of source.internalLinks) {
      perTarget.set(target, (perTarget.get(target) ?? 0) + 1)
    }
    for (const [target, count] of perTarget) {
      if (target === source.path) continue // ignore self-links
      const entry = graph[target]
      if (!entry) continue
      entry.inboundCount += count
      entry.inboundSources.push({ path: source.path, count })
    }
  }

  for (const entry of Object.values(graph)) {
    entry.inboundSources.sort((a, b) => b.count - a.count)
  }

  return graph
}

/**
 * Internal linking suggestions for one page: other crawled pages that share
 * the most content keywords with it and are NOT yet linked from it.
 */
export function getLinkingSuggestions(
  target: CrawledPage,
  allPages: CrawledPage[],
  limit = 3
): LinkingSuggestion[] {
  const targetWords = new Set(getTopWords(target.text, 30).map(w => w.word))
  if (targetWords.size === 0) return []

  const alreadyLinked = new Set(target.internalLinks)

  const candidates = allPages
    .filter(page => page.path !== target.path && !alreadyLinked.has(page.path))
    .map(page => {
      const words = getTopWords(page.text, 30).map(w => w.word)
      const shared = words.filter(word => targetWords.has(word))
      return { page, shared }
    })
    .filter(entry => entry.shared.length >= 3) // enough topical overlap to matter

  candidates.sort((a, b) => b.shared.length - a.shared.length)

  return candidates.slice(0, limit).map(({ page, shared }) => ({
    from: target.path,
    to: page.path,
    toTitle: page.title || page.path,
    toUrl: page.url,
    sharedKeywords: shared.slice(0, 5),
    reason: `Shares ${shared.length} key topics with this page`
  }))
}

/**
 * Suggestions for every crawled page — the site-wide version.
 */
export function getAllLinkingSuggestions(
  allPages: CrawledPage[],
  limitPer = 3
): Record<string, LinkingSuggestion[]> {
  const result: Record<string, LinkingSuggestion[]> = {}
  for (const page of allPages) {
    result[page.path] = getLinkingSuggestions(page, allPages, limitPer)
  }
  return result
}
