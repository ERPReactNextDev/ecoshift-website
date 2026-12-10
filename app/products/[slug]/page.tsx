import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowRight,
  Headset,
  MapPin,
  MessageSquare,
  Phone,
  Wrench,
} from 'lucide-react'
import { getProductBySlug, getRelatedProducts, getProductVariants, extractVariantBase } from '@/lib/products'
import { SITE_URL } from '@/lib/site'
import { STORE_BRAND, ECOSHIFT_PATTERN } from '@/lib/store'
import { CONTACT } from '@/lib/branches'
import ProductCard from '@/components/ProductCard'
import Breadcrumbs from '@/components/Breadcrumbs'
import AddToQuoteButton from '@/components/AddToQuoteButton'
import ProductGallery from '@/components/ProductGallery'
import SchemaGraph from '@/components/SchemaGraph'
import { productEntity } from '@/lib/schema-framework'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
}

// Main image first, then gallery images, no duplicates, empty values removed
function collectImages(product: { mainImage?: string; galleryImages?: string[] }): string[] {
  return Array.from(new Set([product.mainImage, ...(product.galleryImages ?? [])].filter((x): x is string => Boolean(x))))
}

function getOgImages(product: { seo?: { ogImage?: string }; mainImage?: string; galleryImages?: string[] }) {
  const imgs = [product.seo?.ogImage, ...collectImages(product)].filter((x): x is string => Boolean(x))
  const unique = Array.from(new Set(imgs)).slice(0, 4)
  return unique.length ? unique.map(url => ({ url })) : undefined
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}
  const title = product.seo?.title || product.name
  const description = product.seo?.description || product.itemDescription || ''
  const { openGraph, twitter } = buildSocialMeta({
    path: `/products/${slug}`,
    title,
    description,
    image: getOgImages(product)?.[0]?.url ?? null,
    type: 'product'
  })
  return {
    title,
    description,
    alternates: { canonical: `${siteUrl}/products/${slug}` },
    openGraph,
    twitter
  }
}

const assurances = [
  { Icon: MapPin, title: 'Nationwide support', text: 'Branches and warehouses in Luzon, Visayas, and Mindanao' },
  { Icon: Wrench, title: 'Design to installation', text: 'Dialux simulation, project management, and in-house installation' },
  { Icon: Headset, title: 'After-sales service', text: 'Our team stays with you after delivery' }
]

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const relatedProducts = await getRelatedProducts(product.productFamily, product.id, 4)
  const variants = await getProductVariants(product.itemCode, product.id)

  const allImages = collectImages(product)
  const hasPrice = product.regularPrice > 0

  // Storefront is Ecoshift-only: show only the Ecoshift item code, never other brands'.
  const ecoCode =
    Object.entries(product.itemCodes).find(([b]) => ECOSHIFT_PATTERN.test(b))?.[1] || product.itemCode

  const intro = product.shortDescription || product.itemDescription
  const normalizeText = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase()
  const showIntro = Boolean(intro.trim()) && normalizeText(intro) !== normalizeText(product.name)
  const hasOverview = Boolean(product.itemDescription)
  const hasUsage = product.productUsage.length > 0
  const hasSpecs = product.technicalSpecs.length > 0
  const hasRelated = relatedProducts.length > 0
  const hasVariants = variants.length > 0

  const colorMap: Record<string, string> = { DL: 'Daylight', WW: 'Warm White', NW: 'Natural White', RGB: 'RGB' }
  const options = [product, ...variants.filter(v => v.id !== product.id)]
    .map(v => {
      const code = Object.entries(v.itemCodes).find(([b]) => ECOSHIFT_PATTERN.test(b))?.[1] || v.itemCode
      const watts = code.match(/(\d+)W(?!W)/i)?.[1]
      const color = code.match(/-(DL|WW|NW|RGB)/i)?.[1].toUpperCase()
      const label = [watts && `${watts}W`, color && colorMap[color]].filter(Boolean).join(' ') || code
      return { id: v.id, slug: v.slug, name: v.name, image: v.mainImage, code, label }
    })
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }))

  const sections = [
    hasVariants && { id: 'variants', label: 'Variants' },
    hasOverview && { id: 'overview', label: 'Overview' },
    hasSpecs && { id: 'specs', label: 'Specifications' },
    hasUsage && { id: 'applications', label: 'Applications' },
    hasRelated && { id: 'related', label: 'Related' }
  ].filter(Boolean) as { id: string; label: string }[]

  const inquiryHref = `/contact?subject=${encodeURIComponent(`Inquiry: ${product.name}`)}`

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: product.name }
  ]

  const productEntity_ = productEntity({
    slug,
    name: product.name,
    description: product.itemDescription || product.shortDescription,
    images: allImages.length ? allImages : undefined,
    sku: ecoCode,
    brandName: STORE_BRAND,
    price: hasPrice ? product.regularPrice : undefined,
    availability: 'InStock'
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:px-8 lg:pb-10">
      <SchemaGraph
        path={`/products/${slug}`}
        title={product.name}
        description={product.shortDescription || product.itemDescription}
        breadcrumbs={breadcrumbs}
        pageEntity={productEntity_}
        includeSite={false}
      />
      <Breadcrumbs items={breadcrumbs} schema={false} />

      {/*
        items-start is REQUIRED: without it the left column stretches to the
        height of the right one and sticky has no room to move.
      */}
      <section className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Gallery — sticky: stays in view while the right column scrolls,
            then scrolls away together with it once the row ends. */}
        <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
          <ProductGallery images={allImages} name={product.name} />
        </div>

        {/* Info — scrolls normally, no sticky */}
        <div className="lg:col-span-5">
          <div className="flex flex-col gap-5">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>

            {ecoCode && (
              <p className="-mt-3 text-sm text-zinc-500">
                Item code <span className="break-all font-semibold text-zinc-800">{ecoCode}</span>
              </p>
            )}

            {/* Variant selector */}
            {hasVariants && (
              <div>
                <p id="options-label" className="text-sm font-bold text-zinc-900">Options</p>
                <ul aria-labelledby="options-label" className="mt-2 flex flex-wrap gap-2">
                  {options.map(o => {
                    const active = o.id === product.id
                    const repeated = options.filter(x => x.label === o.label).length > 1
                    return (
                      <li key={o.id}>
                        <Link
                          href={`/products/${o.slug}`}
                          scroll={false}
                          aria-current={active ? 'page' : undefined}
                          className={`inline-flex min-h-10 items-center rounded-md border px-3.5 text-sm font-semibold ${
                            active
                              ? 'border-brand-700 bg-brand-50 text-brand-900 ring-1 ring-brand-700'
                              : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500'
                          }`}
                        >
                          {repeated ? o.code : o.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {showIntro && <p className="line-clamp-4 leading-relaxed text-zinc-600">{intro}</p>}

            {/* Price + CTA */}
            <div id="quote-card" className="scroll-mt-24 border-y border-zinc-200 py-5">
              <div>
                <div className="mt-1">
                  {hasPrice ? (
                    <span className="text-3xl font-extrabold tracking-tight text-zinc-900">
                      ₱{product.regularPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-brand-700">
                      <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />
                      Price on Request
                    </span>
                  )}
                </div>

                <div className="mt-5">
                  <AddToQuoteButton product={product} variant="stepper" />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                  Add this to your quote request and our team will get back to you with pricing.{' '}
                  <Link href="/quote" className="inline-flex items-center gap-0.5 font-semibold text-brand-700 hover:underline">
                    View quote <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-200/70 pt-4">
                  <Link
                    href={inquiryHref}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" /> Ask a question
                  </Link>
                  <a
                    href={CONTACT.landlineHref}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" /> Call us
                  </a>
                </div>
              </div>
            </div>

            <ul className="space-y-2 text-sm text-zinc-600">
              {assurances.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span><span className="font-semibold text-zinc-900">{title}.</span> {text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {sections.length > 1 && (
        <nav aria-label="Product sections" className="mt-12 border-b border-zinc-200">
          <ul className="flex gap-6 overflow-x-auto">
            {sections.map(s => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="inline-block py-3 text-sm font-semibold text-zinc-600 hover:text-brand-700">{s.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {hasVariants && (
        <section id="variants" className="mt-10 scroll-mt-24" aria-labelledby="variants-heading">
          <h2 id="variants-heading" className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">
            Available wattages and colors
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {options.map(o => {
              const active = o.id === product.id
              return (
                <li key={o.id}>
                  <Link
                    href={`/products/${o.slug}`}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-full items-center gap-4 rounded-lg border bg-white p-3 ${
                      active ? 'border-brand-700 ring-1 ring-brand-700' : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="h-20 w-20 shrink-0 rounded-md bg-white">
                      {o.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={o.image} alt="" loading="lazy" className="h-full w-full object-contain" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-zinc-900">{o.label}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-zinc-600">{o.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">{o.code}</p>
                      {active && <p className="mt-1 text-xs font-semibold text-brand-700">Currently viewing</p>}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {hasOverview && (
        <section id="overview" className="mt-10 max-w-3xl scroll-mt-24" aria-labelledby="overview-heading">
          <h2 id="overview-heading" className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">About this product</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-zinc-600">{product.itemDescription}</p>
        </section>
      )}

      {hasSpecs && (
        <section id="specs" className="mt-12 scroll-mt-24" aria-labelledby="specs-heading">
          <h2 id="specs-heading" className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">Specifications</h2>
          <div className="mt-4 grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
            {product.technicalSpecs.map((group, gi) => (
              <div key={gi}>
                <h3 className="border-b-2 border-zinc-900 pb-2 text-sm font-bold text-zinc-900">{group.specGroup}</h3>
                <dl className="divide-y divide-zinc-200">
                  {group.specs.map((spec, si) => (
                    <div key={si} className="grid grid-cols-5 gap-4 py-2.5 text-sm">
                      <dt className="col-span-2 text-zinc-500">{spec.name}</dt>
                      <dd className="col-span-3 break-words font-medium text-zinc-900">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasUsage && (
        <section id="applications" className="mt-12 scroll-mt-24" aria-labelledby="applications-heading">
          <h2 id="applications-heading" className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">Where you can use it</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {product.productUsage.map(u => (
              <li key={u} className="rounded-md bg-zinc-100 px-3 py-2 text-sm text-zinc-800">{u}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Related */}
      {hasRelated && (
        <section id="related" className="mt-14 scroll-mt-24 sm:mt-20" aria-labelledby="related-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="related-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                Related products
              </h2>
            </div>
            {product.productFamily && (
              <Link
                href={`/products?category=${encodeURIComponent(product.productFamily)}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
              >
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map(p => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Lead CTA */}
      <section className="mt-14 sm:mt-20" aria-labelledby="product-cta">
        <div className="flex flex-col gap-6 rounded-xl bg-brand-900 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="product-cta" className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Planning a project or bulk order?
            </h2>
            <p className="mt-3 text-white/85">
              Tell us your requirements. Our team can recommend the right lighting, prepare a Dialux design, and send a quote.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link href="/quote" className="rounded-md bg-white px-5 py-3 text-center text-sm font-bold text-brand-900 hover:bg-brand-50">Get a free quote</Link>
            <Link href={inquiryHref} className="rounded-md border border-white/60 px-5 py-3 text-center text-sm font-bold text-white hover:bg-white/10">Inquire to our team</Link>
          </div>
        </div>
      </section>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-zinc-500">{product.name}</p>
            <p className="text-sm font-extrabold text-zinc-900">
              {hasPrice ? `₱${product.regularPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : 'Price on Request'}
            </p>
          </div>
          <a
            href="#quote-card"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand-600 px-5 text-sm font-bold text-white shadow-md shadow-brand-600/20 transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Add to quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}