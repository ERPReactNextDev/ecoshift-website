import type { BlogPost, BlogSection } from './types'
import { unstable_cache } from 'next/cache'

const BLOG_CACHE_TTL = 60 * 1000

const g = globalThis as unknown as {
  __ecoBlogs?: { data: BlogPost[]; ts: number }
  __ecoBlogsInflight?: Promise<BlogPost[]>
}

function toIsoDate(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'string') {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const d = (value as { toDate: () => Date }).toDate()
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
  }
  return null
}

async function loadBlogPosts(): Promise<BlogPost[]> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/blogs`, {
    cache: 'no-store',
  })
  if (!response.ok) {
    throw new Error(`Failed to load blogs: ${response.status}`)
  }
  const payload = await response.json()
  if (!Array.isArray(payload.posts)) {
    throw new Error('Invalid blogs response')
  }
  return payload.posts
}

const loadBlogPostsCached = unstable_cache(loadBlogPosts, ['ecoshift-blogs'], {
  revalidate: 300,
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
        console.warn('[blogs] load failed, using fallback:', error)
        const fallback = g.__ecoBlogs?.data ?? []
        g.__ecoBlogs = { data: fallback, ts: Date.now() }
        return fallback
      })
      .finally(() => {
        g.__ecoBlogsInflight = undefined
      })
  }

  return g.__ecoBlogsInflight
}
