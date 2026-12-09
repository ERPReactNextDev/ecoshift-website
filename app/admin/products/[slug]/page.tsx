import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products'
import { getProductSeoOverride } from '@/lib/product-seo-overrides'
import { SITE_URL } from '@/lib/site'
import ProductSeoEditor from './product-seo-editor'

interface Props { params: Promise<{ slug: string }> }

// Guard against catalog fields stored as objects (would render "[object Object]")
function text(v: unknown): string {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    for (const k of ['en', 'name', 'title', 'value', 'text']) {
      if (typeof o[k] === 'string') return o[k] as string
    }
    const first = Object.values(o).find(x => typeof x === 'string')
    if (typeof first === 'string') return first
  }
  return ''
}

export default async function AdminProductSeoPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const override = await getProductSeoOverride(slug)

  const name = text(product.name)
  const catalogTitle = text(product.seo?.title) || name
  const catalogDescription = text(product.seo?.description) || text(product.itemDescription)
  const catalogImage = product.seo?.ogImage ?? product.mainImage ?? ''

  // Effective values: override wins over catalog
  const effective = {
    seo_title: override?.seo_title ?? catalogTitle,
    seo_description: override?.seo_description ?? catalogDescription,
    seo_canonical: override?.seo_canonical ?? `${SITE_URL}/products/${slug}`,
    seo_robots: override?.seo_robots ?? 'index, follow',
    og_title: override?.og_title ?? catalogTitle,
    og_description: override?.og_description ?? catalogDescription,
    og_image: override?.og_image ?? catalogImage,
    twitter_title: override?.twitter_title ?? catalogTitle,
    twitter_description: override?.twitter_description ?? catalogDescription,
    twitter_image: override?.twitter_image ?? catalogImage
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <nav className="flex items-center gap-2 text-sm text-zinc-500" aria-label="Breadcrumb">
        <Link href="/admin/products" className="hover:text-zinc-800 transition-colors">Products</Link>
        <span aria-hidden>/</span>
        <span className="text-zinc-800 truncate">{name || slug}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {product.mainImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.mainImage}
              alt=""
              className="h-16 w-16 shrink-0 rounded-xl object-cover bg-zinc-100 ring-1 ring-zinc-200"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-zinc-900 truncate">{name || 'Untitled product'}</h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              <span className="font-mono">{product.itemCode}</span>
            </p>
          </div>
        </div>
        <a
          href={`${SITE_URL}/products/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
        >
          View live page ↗
        </a>
      </div>

      <ProductSeoEditor
        slug={slug}
        initialValues={effective}
        hasOverride={!!override}
        productName={name}
        mainImage={product.mainImage}
      />
    </div>
  )
}