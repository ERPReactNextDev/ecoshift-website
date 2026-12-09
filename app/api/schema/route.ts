/**
 * SEO REST API endpoint (Yoast-compatible shape).
 *
 * GET /api/schema              → @graph for the whole site (org + website + products + blog)
 * GET /api/schema?path=/blog/x → @graph for a single URL: webpage + breadcrumb + article/product
 * GET /api/schema?type=...     → specific schema type (organization|website|products|blog|breadcrumb)
 *
 * Also used by LLMs / headless consumers for consistent schema output.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getProducts } from '@/lib/products'
import { getBlogPosts } from '@/lib/blog-data'
import { SITE_URL, SITE_NAME } from '@/lib/site'
import {
  organizationEntity,
  websiteEntity,
  webpageEntity,
  breadcrumbEntity,
  productEntity,
  articleEntity,
  buildSchemaGraph,
  type SchemaEntity
} from '@/lib/schema-framework'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function asString(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    for (const key of ['title', 'name', 'value', 'label', 'text', 'en']) {
      if (typeof obj[key] === 'string') return obj[key] as string
    }
    return JSON.stringify(obj)
  }
  return ''
}

async function getProductSchemas(): Promise<SchemaEntity[]> {
  try {
    const { products } = await getProducts({ perPage: 100 })
    return products
      .slice(0, 50)
      .filter(p => {
        const name = asString(p.name)
        return name && !name.includes('[object')
      })
      .map(p => productEntity({
        slug: p.slug,
        name: asString(p.name) || p.itemCode,
        description: asString(p.shortDescription) || asString(p.itemDescription),
        images: p.mainImage ? [p.mainImage] : undefined,
        sku: p.itemCode,
        brandName: asString(p.brand) || 'Ecoshift',
        price: p.regularPrice > 0 ? p.regularPrice : undefined,
        availability: p.status === 'published' ? 'InStock' : 'OutOfStock'
      }))
  } catch {
    return []
  }
}

async function getBlogSchemas(): Promise<SchemaEntity[]> {
  try {
    const posts = await getBlogPosts()
    return posts.slice(0, 20).map(post => articleEntity({
      path: `/blog/${post.slug}`,
      headline: asString(post.title) || 'Blog Post',
      description: asString(post.excerpt),
      image: asString(post.coverImage) || null,
      authorName: asString(post.author) || 'Ecoshift',
      datePublished: post.publishedAt,
      dateModified: post.publishedAt
    }))
  } catch {
    return []
  }
}

function breadcrumbFromPath(pathname: string): ReturnType<typeof breadcrumbEntity> | null {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length < 2) return null
  const items = [
    { label: 'Home', href: '/' },
    ...segments.map((seg, index) => ({
      label: seg.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      href: `/${segments.slice(0, index + 1).join('/')}`
    }))
  ]
  return breadcrumbEntity(pathname, items)
}

/**
 * Build a per-URL metadata response (Yoast-compatible REST API shape).
 * Returns all schema entities needed for a single page, plus open-graph
 * metadata fields that headless consumers can use directly.
 */
async function buildUrlMeta(pathname: string): Promise<Record<string, unknown>> {
  const url = `${SITE_URL}${pathname === '/' ? '' : pathname}`
  const graph: SchemaEntity[] = [organizationEntity(), websiteEntity()]
  let title = SITE_NAME
  let description = ''

  // Detect the route and populate graph + title/description
  if (pathname.startsWith('/products/')) {
    const slug = pathname.split('/products/')[1]
    try {
      const { products } = await getProducts({ perPage: 100 })
      const product = products.find(p => p.slug === slug)
      if (product) {
        title = `${asString(product.name)} | ${SITE_NAME}`
        description = asString(product.shortDescription) || asString(product.itemDescription)
        const pe = productEntity({
          slug,
          name: asString(product.name),
          description,
          images: product.mainImage ? [product.mainImage] : undefined,
          sku: product.itemCode,
          brandName: asString(product.brand) || 'Ecoshift',
          price: product.regularPrice > 0 ? product.regularPrice : undefined,
          availability: product.status === 'published' ? 'InStock' : 'OutOfStock'
        })
        const wp = webpageEntity({ path: pathname, title, description, breadcrumbId: `${url}#breadcrumb` })
        const bc = breadcrumbFromPath(pathname)
        if (bc) { wp.breadcrumb = { '@id': bc['@id'] }; graph.push(bc) }
        wp.mainEntity = { '@id': pe['@id'] }
        graph.push(wp, pe)
      }
    } catch { /* fall through to generic */ }
  } else if (pathname.startsWith('/blog/')) {
    const slug = pathname.split('/blog/')[1]
    try {
      const posts = await getBlogPosts()
      const post = posts.find(p => p.slug === slug)
      if (post) {
        title = `${asString(post.title)} | ${SITE_NAME}`
        description = asString(post.excerpt)
        const ae = articleEntity({
          path: pathname,
          headline: asString(post.title),
          description,
          image: asString(post.coverImage) || null,
          authorName: asString(post.author) || 'Ecoshift',
          datePublished: post.publishedAt,
          dateModified: post.publishedAt
        })
        const wp = webpageEntity({ path: pathname, title, description, breadcrumbId: `${url}#breadcrumb` })
        const bc = breadcrumbFromPath(pathname)
        if (bc) { wp.breadcrumb = { '@id': bc['@id'] }; graph.push(bc) }
        wp.mainEntity = { '@id': ae['@id'] }
        graph.push(wp, ae)
      }
    } catch { /* fall through to generic */ }
  } else {
    const wp = webpageEntity({ path: pathname, title: SITE_NAME, breadcrumbId: `${url}#breadcrumb` })
    const bc = breadcrumbFromPath(pathname)
    if (bc) { wp.breadcrumb = { '@id': bc['@id'] }; graph.push(bc) }
    graph.push(wp)
  }

  if (graph.length === 2) {
    // No specific entity — add a generic webpage
    const wp = webpageEntity({ path: pathname, title })
    const bc = breadcrumbFromPath(pathname)
    if (bc) { wp.breadcrumb = { '@id': bc['@id'] }; graph.push(bc) }
    graph.push(wp)
  }

  return {
    title,
    description,
    canonical: url,
    og: { type: 'website', url, title, description, site_name: SITE_NAME },
    twitter: { card: 'summary_large_image', title, description },
    schema: { '@context': 'https://schema.org', '@graph': graph },
    robots: 'index, follow'
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const type = searchParams.get('type') || 'all'
  const pathname = searchParams.get('path') || '/'

  // Per-URL metadata endpoint (Yoast REST API style)
  if (searchParams.has('path')) {
    const meta = await buildUrlMeta(pathname)
    return NextResponse.json(meta, {
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' }
    })
  }

  // Type-filtered graph endpoint
  const graph: SchemaEntity[] = []

  switch (type) {
    case 'organization':
      graph.push(organizationEntity())
      break
    case 'website':
      graph.push(websiteEntity())
      break
    case 'products':
      graph.push(...await getProductSchemas())
      break
    case 'blog':
      graph.push(...await getBlogSchemas())
      break
    case 'breadcrumb': {
      const bc = breadcrumbFromPath(pathname)
      if (bc) graph.push(bc)
      break
    }
    case 'all':
    default:
      graph.push(organizationEntity(), websiteEntity())
      graph.push(...await getProductSchemas())
      graph.push(...await getBlogSchemas())
  }

  return NextResponse.json(
    { '@context': 'https://schema.org', '@graph': graph },
    { headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/ld+json' } }
  )
}
