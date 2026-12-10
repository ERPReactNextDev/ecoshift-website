import type { MetadataRoute } from 'next'
import { getAllProducts } from '@/lib/products'
import { getBlogPosts } from '@/lib/blog-data'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

function staticPages(siteUrl: string): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/projects`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/branches`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/careers`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/faqs`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/warranty`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: 'yearly', priority: 0.3 }
  ]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE_URL
  const entries: MetadataRoute.Sitemap = staticPages(siteUrl)

  try {
    const products = await getAllProducts()
    const seenSlugs = new Set<string>()
    for (const product of products) {
      const slug = product.slug.trim()
      const normalizedSlug = slug.toLowerCase()
      if (
        !slug ||
        normalizedSlug === 'object-object' ||
        normalizedSlug === '[object object]' ||
        seenSlugs.has(normalizedSlug)
      ) continue
      seenSlugs.add(normalizedSlug)
      entries.push({
        url: `${siteUrl}/products/${encodeURIComponent(slug)}`,
        changeFrequency: 'weekly',
        priority: 0.8
      })
    }
  } catch (e) {
    console.error('[sitemap] products error:', e)
  }

  try {
    const blogPosts = await getBlogPosts()
    for (const post of blogPosts) {
      entries.push({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
        changeFrequency: 'monthly',
        priority: 0.6
      })
    }
  } catch (error) {
    console.error('[sitemap] blogs error:', error)
  }

  return entries
}
