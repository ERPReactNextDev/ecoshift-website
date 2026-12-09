import type { BlogPost, BlogSection } from './types'
import { ECOSHIFT_JARIES_API_KEY, JARIES_API_URL } from './jaries-api'
import { unstable_cache } from 'next/cache'

const BLOG_CACHE_TTL = 60 * 1000

const g = globalThis as unknown as {
  __ecoBlogs?: { data: BlogPost[]; ts: number }
  __ecoBlogsInflight?: Promise<BlogPost[]>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function toIsoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function parseSections(value: unknown): BlogSection[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((entry, index) => {
    if (!isRecord(entry)) return []
    if (entry.type !== 'paragraph' && entry.type !== 'image-detail') return []

    return [{
      id: getString(entry.id) || `section-${index}`,
      type: entry.type,
      title: getString(entry.title) || undefined,
      description: getString(entry.description) || undefined,
      imageUrl: getString(entry.imageUrl) || undefined
    }]
  })
}

function parseBlogPost(value: unknown): BlogPost | null {
  if (!isRecord(value)) return null
  const seo = isRecord(value.seo) ? value.seo : {}
  const title = getString(value.title).trim()
  const slug = (getString(value.slug) || getString(seo.slug)).trim()
  if (!title || !slug) return null

  const sections = parseSections(value.sections)
  const category = getString(value.category).trim()
  const firstDescription = sections.find(section => section.description)?.description || ''
  const seoDescription = getString(seo.description).trim()

  return {
    id: getString(value.id) || slug,
    slug,
    title,
    excerpt: seoDescription || firstDescription.slice(0, 180),
    author: getString(value.author).trim() || 'Ecoshift Team',
    publishedAt: toIsoDate(value.publishedAt) || toIsoDate(value.createdAt) || toIsoDate(value.updatedAt),
    category,
    tags: category ? [category] : [],
    coverImage: getString(value.coverImage).trim() || null,
    sections,
    seo: {
      title: getString(seo.title).trim() || title,
      description: seoDescription
    }
  }
}

function ensureUniqueSlugs(posts: BlogPost[]): BlogPost[] {
  const usedSlugs = new Set<string>()

  return posts.map(post => {
    let slug = post.slug
    let suffix = 2
    while (usedSlugs.has(slug)) {
      slug = `${post.slug}-${post.id}${suffix === 2 ? '' : `-${suffix}`}`
      suffix += 1
    }
    usedSlugs.add(slug)
    return slug === post.slug ? post : { ...post, slug }
  })
}

async function loadBlogPosts(): Promise<BlogPost[]> {
  if (!ECOSHIFT_JARIES_API_KEY) {
    throw new Error('ECOSHIFT_JARIES_API_KEY is required to load Ecoshift blog posts')
  }
  if (!JARIES_API_URL) {
    throw new Error('JARIES_API_URL is required to load Ecoshift blog posts')
  }

  const url = new URL(JARIES_API_URL)
  url.searchParams.set('endpoint', 'blogs')

  const response = await fetch(url.toString(), {
    headers: { 'X-API-Key': ECOSHIFT_JARIES_API_KEY },
    cache: 'no-store'
  })

  if (!response.ok) {
    // Hindi na dina-dump ang buong HTML sa log; origin at path lang ang ipapakita
    throw new Error(`JARIS blogs API ${response.status} at ${url.origin}${url.pathname}`)
  }

  const payload: unknown = await response.json()
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error('JARIS API returned an invalid blogs response')
  }

  const posts = payload.data
    .map(parseBlogPost)
    .filter((post): post is BlogPost => post !== null)
  return ensureUniqueSlugs(posts)
}

const loadBlogPostsCached = unstable_cache(loadBlogPosts, ['ecoshift-jaries-blogs'], {
  revalidate: 300
})

export async function getBlogPosts(): Promise<BlogPost[]> {
  const cached = g.__ecoBlogs
  if (cached && Date.now() - cached.ts < BLOG_CACHE_TTL) return cached.data

  if (!g.__ecoBlogsInflight) {
    g.__ecoBlogsInflight = loadBlogPostsCached()
      .then(data => {
        g.__ecoBlogs = { data, ts: Date.now() }
        return data
      })
      .catch(error => {
        // console.warn imbes na console.error para hindi lumabas ang red overlay
        console.warn(
          '[blogs] load failed, using fallback:',
          error instanceof Error ? error.message.slice(0, 200) : error
        )
        // Gamitin ang huling good data, o empty array kung wala pa
        const fallback = g.__ecoBlogs?.data ?? []
        // I-cache ang fallback para hindi paulit-ulit tinatamaan ang API
        g.__ecoBlogs = { data: fallback, ts: Date.now() }
        return fallback
      })
      .finally(() => {
        g.__ecoBlogsInflight = undefined
      })
  }

  return g.__ecoBlogsInflight
}