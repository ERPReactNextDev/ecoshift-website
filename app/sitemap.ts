import type { MetadataRoute } from 'next'
import { getProducts } from '@/lib/products'
import { getBlogPosts } from '@/lib/blog-data'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
  const entries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/projects`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/branches`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/careers`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]
  try {
    const { products } = await getProducts({ perPage: 500 })
    products.forEach(p => entries.push({ url: `${siteUrl}/products/${p.slug}`, changeFrequency: 'weekly', priority: 0.8 }))
  } catch (e) {
    console.error('[sitemap] products error:', e)
  }
  try {
    const blogPosts = await getBlogPosts()
    blogPosts.forEach(post => entries.push({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
      changeFrequency: 'monthly',
      priority: 0.6
    }))
  } catch (error) {
    console.error('[sitemap] blogs error:', error)
  }
  return entries
}