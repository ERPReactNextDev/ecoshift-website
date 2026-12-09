import { buildSchemaGraph, type BreadcrumbItem, type SchemaEntity } from '@/lib/schema-framework'

interface Props {
  path: string
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  pageEntity?: SchemaEntity
  /** false when the layout already emits the site-wide graph */
  includeSite?: boolean
}

/**
 * Renders the page's single schema.org @graph in one JSON-LD script tag.
 */
export default function SchemaGraph({ path, title, description, breadcrumbs, pageEntity, includeSite }: Props) {
  const graph = buildSchemaGraph({ path, title, description, breadcrumbs, pageEntity, includeSite })

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  )
}
