/**
 * Schema framework: outputs a single @graph per page so every person,
 * product, organization, and piece of content is consistently readable
 * to search engines and language models. Entities are connected with
 * stable @id references.
 */
import { SITE_URL, SITE_NAME } from './site'

export type SchemaEntity = Record<string, unknown> & { '@type': string; '@id': string }

export interface BreadcrumbItem {
  label: string
  /** Optional — items without href render as the current page */
  href?: string
}

export function organizationEntity(): SchemaEntity {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: `${SITE_URL}/logo/ecoshift.png`
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      availableLanguage: 'English',
      url: `${SITE_URL}/contact`
    },
    sameAs: [
      'https://www.facebook.com/ecoshift',
      'https://www.linkedin.com/company/ecoshift'
    ]
  }
}

export function websiteEntity(): SchemaEntity {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/products?search={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  }
}

export function webpageEntity(options: {
  path: string
  title: string
  description?: string
  breadcrumbId?: string
}): SchemaEntity {
  const url = `${SITE_URL}${options.path === '/' ? '' : options.path}`
  return {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: options.title,
    ...(options.description ? { description: options.description } : {}),
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(options.breadcrumbId ? { breadcrumb: { '@id': options.breadcrumbId } } : {})
  }
}

export function breadcrumbEntity(path: string, items: BreadcrumbItem[]): SchemaEntity {
  const url = `${SITE_URL}${path === '/' ? '' : path}`
  const breadcrumbId = `${url}#breadcrumb`

  const seen = new Set<string>()
  const itemListElement = items
    .filter(item => {
      const key = item.href ?? item.label
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .map((item, index) => {
      const href = item.href ?? path
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        item: `${SITE_URL}${href === '/' ? '' : href}`
      }
    })

  return {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement
  }
}

export function productEntity(options: {
  slug: string
  name: string
  description?: string
  images?: string[]
  sku?: string
  brandName: string
  price?: number
  priceCurrency?: string
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder'
}): SchemaEntity {
  const url = `${SITE_URL}/products/${options.slug}`
  const hasPrice = typeof options.price === 'number' && options.price > 0

  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: options.name,
    ...(options.description ? { description: options.description } : {}),
    ...(options.images && options.images.length ? { image: options.images } : {}),
    ...(options.sku ? { sku: options.sku } : {}),
    brand: { '@type': 'Brand', name: options.brandName },
    ...(hasPrice
      ? {
          offers: {
            '@type': 'Offer',
            url,
            price: options.price,
            priceCurrency: options.priceCurrency || 'PHP',
            availability: `https://schema.org/${options.availability || 'InStock'}`,
            seller: { '@id': `${SITE_URL}/#organization` }
          }
        }
      : {})
  }
}

export function articleEntity(options: {
  path: string
  headline: string
  description?: string
  image?: string | null
  authorName: string
  datePublished?: string | null
  dateModified?: string | null
}): SchemaEntity {
  const url = `${SITE_URL}${options.path}`
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: options.headline,
    ...(options.description ? { description: options.description } : {}),
    ...(options.image ? { image: options.image } : {}),
    author: {
      '@type': 'Person',
      name: options.authorName,
      ...(options.authorName === 'Ecoshift Team'
        ? { 'affiliation': { '@id': `${SITE_URL}/#organization` } }
        : {})
    },
    publisher: { '@id': `${SITE_URL}/#organization` },
    ...(options.datePublished ? { datePublished: options.datePublished } : {}),
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    isPartOf: { '@id': `${url}#webpage` },
    mainEntityOfPage: { '@id': `${url}#webpage` }
  }
}

/**
 * Build the single graph for a page: organization + website + webpage +
 * breadcrumb + the page's main entity (product, article, ...), all linked
 * by stable @id references.
 *
 * includeSite: false when the root layout already emits the
 * Organization + WebSite graph on the same page (product/blog pages) —
 * the page graph then only references them by @id.
 */
export function buildSchemaGraph(options: {
  path: string
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  pageEntity?: SchemaEntity
  includeSite?: boolean
}): { '@context': string; '@graph': SchemaEntity[] } {
  const url = `${SITE_URL}${options.path === '/' ? '' : options.path}`
  const breadcrumbId = options.breadcrumbs ? `${url}#breadcrumb` : undefined

  const graph: SchemaEntity[] = []

  if (options.includeSite !== false) {
    graph.push(organizationEntity(), websiteEntity())
  }

  graph.push(
    webpageEntity({
      path: options.path,
      title: options.title,
      description: options.description,
      breadcrumbId
    })
  )

  if (options.breadcrumbs) {
    graph.push(breadcrumbEntity(options.path, options.breadcrumbs))
  }

  if (options.pageEntity) {
    // Let the WebPage point at its main entity
    const webpage = graph.find(g => (g['@type'] as string) === 'WebPage' || (g['@id'] as string).includes('#webpage')) as SchemaEntity
    if (webpage) webpage.mainEntity = { '@id': options.pageEntity['@id'] }
    graph.push(options.pageEntity)
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  }
}
