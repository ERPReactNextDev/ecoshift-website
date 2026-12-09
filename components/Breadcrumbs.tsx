import Link from 'next/link'
import type { BreadcrumbItem } from '@/lib/types'
import { breadcrumbEntity } from '@/lib/schema-framework'
import { SITE_URL } from '@/lib/site'

interface Props {
  items: BreadcrumbItem[]
  /** false when the page's schema graph already includes the BreadcrumbList */
  schema?: boolean
  /** Current page path — used as the item URL for entries without href */
  path?: string
}

/**
 * Breadcrumb UI + linked JSON-LD. Uses the shared framework so the
 * BreadcrumbList carries a stable @id and isPartOf reference.
 */
export default function Breadcrumbs({ items, schema = true, path }: Props) {
  // The component renders before the page path is known; derive it from
  // the current location is not available server-side, so pages that
  // include breadcrumbs in their own graph pass schema={false}.
  const lastHref = items[items.length - 1]?.href
  const resolvedPath = path ?? (lastHref && lastHref !== '/' ? lastHref : '/')
  const schemaEntity = breadcrumbEntity(resolvedPath, items)
  // breadcrumbEntity prefixes SITE_URL to each href — hrefs here may
  // already be relative; ensure they are treated as site-relative.
  for (const entry of (schemaEntity.itemListElement as { item?: string }[])) {
    if (entry.item && !entry.item.startsWith('http')) entry.item = `${SITE_URL}${entry.item}`
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#5a7060]">
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden="true" className="text-[#d1d9d4]">/</span>
              )}
              {item.href && i < items.length - 1 ? (
                <Link href={item.href} className="transition-colors hover:text-brand-600">
                  {item.label}
                </Link>
              ) : (
                <span className="font-semibold text-ink" aria-current={i === items.length - 1 ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {schema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [schemaEntity] }) }} />
      )}
    </>
  )
}
