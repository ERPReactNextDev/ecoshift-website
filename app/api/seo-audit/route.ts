import { NextRequest, NextResponse } from 'next/server'
import { getAllProducts } from '@/lib/products'
import { getBlogPosts } from '@/lib/blog-data'
import { SITE_URL } from '@/lib/site'
import { analyzeSEO, extractTextAndStructure } from '@/lib/seo-analyzer'
import { detectInclusiveLanguage } from '@/lib/seo-analyzer'
import { getCornerstonePages, normalizePath } from '@/lib/cornerstone'
import {
  buildLinkGraph,
  getAllLinkingSuggestions,
  hrefToPath,
  type CrawledPage
} from '@/lib/internal-linking'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface AuditIssue {
  type: 'critical' | 'warning' | 'info'
  category: string
  page: string
  message: string
  suggestion?: string
}

interface SEOAuditReport {
  summary: {
    totalPages: number
    criticalIssues: number
    warnings: number
    info: number
    inclusiveIssues: number
    cornerstonePages: number
    overallScore: number
  }
  cornerstone: { available: boolean; pages: { page_path: string; page_title: string | null }[]; error?: string }
  issues: AuditIssue[]
  pages: {
    url: string
    path: string
    score: number
    issues: number
    cornerstone: boolean
  }[]
  /** Text link counter: internal links from/to every crawled page */
  linkGraph: Record<string, {
    outboundCount: number
    inboundCount: number
    inboundSources: { path: string; count: number }[]
  }>
  /** Internal linking suggestions per page */
  linkingSuggestions: Record<string, {
    to: string
    toTitle: string
    toUrl: string
    sharedKeywords: string[]
    reason: string
  }[]>
  scannedAt: string
}

async function fetchPageHtml(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) return null
    return await response.text()
  } catch {
    return null
  }
}

function extractMetaTags(html: string): { title: string; description: string; h1: string[] } {
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i)
  const title = titleMatch ? titleMatch[1].trim() : ''

  let description = ''
  const metaTags = html.match(/<meta\b[^>]*>/gi) || []
  for (const tag of metaTags) {
    if (/name\s*=\s*["']description["']/i.test(tag)) {
      const contentMatch = tag.match(/content\s*=\s*["']([^"']*)["']/i)
      if (contentMatch) {
        description = contentMatch[1].trim()
        break
      }
    }
  }

  const h1Matches = html.match(/<h1[^>]*>([\s\S]*?)<\/h1\s*>/gi)
  const h1 = h1Matches ? h1Matches.map(h => h.replace(/<[^>]*>/g, '').trim()).filter(Boolean) : []

  return { title, description, h1 }
}

export async function GET(request: NextRequest) {
  const siteUrl = SITE_URL
  const issues: AuditIssue[] = []
  const crawled: CrawledPage[] = []
  const pageResults: SEOAuditReport['pages'] = []
  let totalPages = 0
  let criticalIssues = 0
  let warnings = 0
  let info = 0
  let inclusiveIssues = 0

  try {
    // Cornerstone list (real data from Supabase; unavailable until the
    // migration is applied — never fabricated)
    const cornerstoneList = await getCornerstonePages()
    const cornerstonePaths = new Set(
      cornerstoneList.available ? cornerstoneList.pages.map(p => p.page_path) : []
    )

    // Collect every page path to audit: key pages, cornerstone pages,
    // product samples and blog samples — the whole site's important surface.
    const keyPaths = [
      '/',
      '/products',
      '/about',
      '/contact',
      '/blog',
      '/careers',
      '/projects',
      '/branches'
    ]
    const pathsToAudit = new Set<string>(keyPaths)

    try {
      const products = await getAllProducts()
      for (const product of products.slice(0, 10)) {
        pathsToAudit.add(`/products/${product.slug}`)
      }
    } catch (error) {
      console.error('[seo-audit] Product listing failed:', error)
      issues.push({
        type: 'warning',
        category: 'crawlability',
        page: '/products',
        message: 'Product catalog could not be loaded to enumerate product pages',
        suggestion: 'Check the Jaries API connection'
      })
      warnings++
    }

    try {
      const posts = await getBlogPosts()
      for (const post of posts.slice(0, 5)) {
        pathsToAudit.add(`/blog/${post.slug}`)
      }
    } catch (error) {
      console.error('[seo-audit] Blog listing failed:', error)
    }

    for (const cp of cornerstonePaths) {
      pathsToAudit.add(cp)
    }

    const auditPage = async (path: string): Promise<void> => {
      const url = path.startsWith('http') ? path : `${siteUrl}${path}`
      const pathKey = normalizePath(url)
      const isCornerstone = cornerstonePaths.has(pathKey)
      const html = await fetchPageHtml(url)

      if (!html) {
        issues.push({
          type: 'critical',
          category: 'crawlability',
          page: url,
          message: `Page failed to load${isCornerstone ? ' (cornerstone page)' : ''}`,
          suggestion: 'Check if the page exists and is accessible'
        })
        criticalIssues++
        return
      }

      totalPages++
      const meta = extractMetaTags(html)
      const { text, links } = extractTextAndStructure(html)

      // Record the page for the link graph and suggestions
      const internalLinks = links
        .map(link => hrefToPath(link.href, siteUrl))
        .filter((p): p is string => p !== null && p !== pathKey)
      crawled.push({ path: pathKey, url, title: meta.title || pathKey, text, internalLinks })

      // Run the analyzer on the page (stricter when cornerstone)
      const analysis = analyzeSEO({
        content: html,
        title: meta.title,
        description: meta.description,
        url,
        html: true,
        cornerstone: isCornerstone
      })

      const pageIssues = analysis.suggestions.filter(s => s.type === 'error' || s.type === 'warning')
      for (const s of pageIssues) {
        const type: AuditIssue['type'] = s.type === 'error' ? 'critical' : 'warning'
        issues.push({
          type,
          category: isCornerstone ? `cornerstone/${s.category}` : s.category,
          page: url,
          message: s.message,
          suggestion: s.suggestion
        })
        if (type === 'critical') criticalIssues++
        else warnings++
      }

      // Inclusive language check
      const findings = detectInclusiveLanguage(text)
      for (const finding of findings) {
        inclusiveIssues += finding.count
        issues.push({
          type: 'warning',
          category: 'inclusive language',
          page: url,
          message: `Non-inclusive language: "${finding.phrase}" (${finding.count}x)`,
          suggestion: `Replace with: ${finding.alternative}. ${finding.reason}.`
        })
        warnings++
      }

      pageResults.push({
        url,
        path: pathKey,
        score: analysis.score.overall,
        issues: pageIssues.length,
        cornerstone: isCornerstone
      })
    }

    // Key pages first, then product/blog/cornerstone extras
    for (const path of keyPaths) {
      await auditPage(path)
    }
    for (const path of pathsToAudit) {
      if (keyPaths.includes(path)) continue
      await auditPage(path)
    }

    // robots.txt and sitemap.xml
    for (const techPath of ['/robots.txt', '/sitemap.xml']) {
      try {
        const res = await fetch(`${siteUrl}${techPath}`, { cache: 'no-store' })
        if (!res.ok) {
          issues.push({
            type: 'critical',
            category: 'technical',
            page: techPath,
            message: `${techPath} is not accessible`,
            suggestion: `Ensure ${techPath} exists and is accessible`
          })
          criticalIssues++
        }
      } catch {
        issues.push({
          type: 'critical',
          category: 'technical',
          page: techPath,
          message: `${techPath} is not accessible`,
          suggestion: `Ensure ${techPath} exists and is accessible`
        })
        criticalIssues++
      }
    }

    // Link graph (text link counter) and linking suggestions
    const linkGraph = buildLinkGraph(crawled)
    const linkingSuggestions = getAllLinkingSuggestions(crawled)

    // Pages with zero inbound internal links — important structure signal
    for (const page of crawled) {
      const entry = linkGraph[page.path]
      if (entry && entry.inboundCount === 0 && page.path !== '/') {
        issues.push({
          type: 'warning',
          category: 'site structure',
          page: page.url,
          message: 'No internal links point to this page (orphan page)',
          suggestion: 'Add links to this page from related pages so visitors and search engines can reach it'
        })
        warnings++
      }
    }

    const overallScore = Math.max(0, 100 - (criticalIssues * 10) - (warnings * 3) - (info * 1))

    const report: SEOAuditReport = {
      summary: {
        totalPages,
        criticalIssues,
        warnings,
        info,
        inclusiveIssues,
        cornerstonePages: cornerstonePaths.size,
        overallScore
      },
      cornerstone: {
        available: cornerstoneList.available,
        pages: cornerstoneList.available
          ? cornerstoneList.pages.map(p => ({ page_path: p.page_path, page_title: p.page_title }))
          : [],
        ...(cornerstoneList.error ? { error: cornerstoneList.error } : {})
      },
      issues,
      pages: pageResults,
      linkGraph,
      linkingSuggestions,
      scannedAt: new Date().toISOString()
    }

    return NextResponse.json(report, {
      headers: {
        'Cache-Control': 'no-store'
      }
    })
  } catch (error) {
    console.error('[api/seo-audit] Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate SEO audit report' },
      { status: 500 }
    )
  }
}
