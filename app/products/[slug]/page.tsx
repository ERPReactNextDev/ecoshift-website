import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  Headset,
  Lightbulb,
  MapPin,
  MessageSquare,
  Phone,
  Wrench,
} from 'lucide-react'
import { getProductBySlug, getRelatedProducts, getProductVariants, extractVariantBase } from '@/lib/products'
import { SITE_URL } from '@/lib/site'
import { STORE_BRAND, ECOSHIFT_PATTERN } from '@/lib/store'
import { CONTACT } from '@/lib/branches'
import { btnAmber, btnGhostDark } from '@/lib/ui'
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

  const sections = [
    hasOverview && { id: 'overview', label: 'Overview' },
    hasUsage && { id: 'applications', label: 'Applications' },
    hasSpecs && { id: 'specs', label: 'Specifications' },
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

            {/* Item code badge */}
            {ecoCode && (
              <div className="inline-flex w-fit max-w-full items-baseline gap-2 bg-brand-600 px-4 py-3 text-white">
                <span className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-white">Item code:</span>
                <span className="truncate font-mono text-sm font-bold tracking-wide text-white">{ecoCode}</span>
              </div>
            )}

            {/* Variant selector */}
            {hasVariants && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Options:</span>
                <div className="flex flex-wrap gap-2">
                  {variants.map(v => {
                    const variantCode = Object.entries(v.itemCodes).find(([b]) => ECOSHIFT_PATTERN.test(b))?.[1] || v.itemCode
                    // Extract wattage (e.g., 30W) and color (e.g., DL, WW) from item code
                    const wattageMatch = variantCode.match(/(\d+)W/i)
                    const wattage = wattageMatch ? `${wattageMatch[1]}W` : ''
                    const colorMatch = variantCode.match(/-(DL|WW|NW|RGB)/i)
                    const colorMap: Record<string, string> = { DL: 'Daylight', WW: 'Warm White', NW: 'Natural White', RGB: 'RGB' }
                    const color = colorMatch ? colorMap[colorMatch[1].toUpperCase()] || colorMatch[1] : ''
                    const label = [wattage, color].filter(Boolean).join(' ') || variantCode
                    const isActive = v.id === product.id
                    return (
                      <Link
                        key={v.id}
                        href={`/products/${v.slug}`}
                        className={`inline-flex items-center rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-brand-600 text-white shadow-md'
                            : 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                        }`}
                      >
                        {label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {showIntro && <p className="line-clamp-4 leading-relaxed text-zinc-600">{intro}</p>}

            {hasSpecs && (
              <section id="specs" className="scroll-mt-24" aria-labelledby="specs-heading">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Details</p>
                <h2 id="specs-heading" className="mt-2 text-xl font-extrabold tracking-tight text-zinc-900">
                  Technical specifications
                </h2>

                <div className="mt-4 grid gap-4">
                  {product.technicalSpecs.map((group, gi) => (
                    <div key={gi} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                      <h3 className="bg-brand-600 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white">
                        {group.specGroup}
                      </h3>
                      <dl>
                        {group.specs.map((spec, si) => (
                          <div
                            key={si}
                            className={`grid grid-cols-1 gap-0.5 px-4 py-2.5 text-sm sm:grid-cols-5 sm:gap-4 ${si % 2 === 1 ? 'bg-zinc-50' : 'bg-white'}`}
                          >
                            <dt className="font-semibold text-zinc-800 sm:col-span-2">{spec.name}</dt>
                            <dd className="break-words text-zinc-600 sm:col-span-3">{spec.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Price + CTA */}
            <div id="quote-card" className="scroll-mt-24 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
              <div className="h-1.5 bg-gradient-to-r from-brand-600 via-emerald-500 to-brand-400" aria-hidden="true" />
              <div className="bg-gradient-to-b from-white to-brand-50/60 p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {hasPrice ? 'Price' : 'Pricing'}
                </p>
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
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" /> Ask a question
                  </Link>
                  <a
                    href={CONTACT.landlineHref}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" /> Call us
                  </a>
                </div>
              </div>
            </div>

            {/* Assurances */}
            <ul className="space-y-3 rounded-3xl border border-zinc-200 bg-zinc-50 p-5">
              {assurances.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm leading-snug">
                    <span className="block font-bold text-zinc-900">{title}</span>
                    <span className="text-zinc-600">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      {sections.length > 1 && (
        <nav aria-label="Product sections" className="mt-10 sm:mt-14">
          <ul className="-mx-4 flex gap-2 overflow-x-auto border-b border-zinc-200 px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {sections.map(s => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition-colors hover:border-brand-500 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Variants */}
      {hasVariants && (
        <section id="variants" className="mt-12 scroll-mt-24 sm:mt-16" aria-labelledby="variants-heading">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Variants</p>
          <h2 id="variants-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
            Available wattages and colors
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            This product is available in different specifications. Choose the one that fits your needs.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {variants.map(v => (
              <li key={v.id}>
                <Link
                  href={`/products/${v.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-lg hover:shadow-brand-900/10"
                >
                  {v.mainImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={v.mainImage}
                      alt={v.name}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover bg-zinc-100"
                    />
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-400">
                      —
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900 group-hover:text-brand-700 transition-colors">
                      {v.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {Object.entries(v.itemCodes).find(([b]) => ECOSHIFT_PATTERN.test(b))?.[1] || v.itemCode}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-brand-600 transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Overview */}
      {hasOverview && (
        <section id="overview" className="mt-10 scroll-mt-24 sm:mt-14" aria-labelledby="overview-heading">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Overview</p>
              <h2 id="overview-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                About this product
              </h2>
              <p className="mt-4 whitespace-pre-line leading-relaxed text-zinc-600">{product.itemDescription}</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-brand-600 p-6 text-white sm:p-8 lg:col-span-2">
              <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">Why choose {STORE_BRAND}</h3>
              <ul className="mt-4 space-y-3 text-sm text-white/90">
                {[
                  'Energy-efficient, durable, and future-ready',
                  'Branches and warehouses across the Philippines',
                  'Competitive B2B pricing through our quote-request system',
                  'Lighting design and installation services available'
                ].map(t => (
                  <li key={t} className="flex gap-2.5">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/quote" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-white underline-offset-4 hover:underline">
                Start your quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Applications */}
      {hasUsage && (
        <section id="applications" className="mt-12 scroll-mt-24 sm:mt-16" aria-labelledby="applications-heading">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Best for</p>
          <h2 id="applications-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
            Where you can use it
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {product.productUsage.map(u => (
              <li key={u} className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-lg hover:shadow-brand-900/10">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold leading-snug text-zinc-800">{u}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Related */}
      {hasRelated && (
        <section id="related" className="mt-14 scroll-mt-24 sm:mt-20" aria-labelledby="related-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Keep exploring</p>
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
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="max-w-3xl">
            <h2 id="product-cta" className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
              Planning a project or bulk order?
            </h2>
            <p className="mt-3 text-zinc-600">
              Tell us your requirements. Our team can recommend the right lighting, prepare a Dialux design, and send a quote
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/quote" className={btnAmber}>Get a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href={inquiryHref} className={btnGhostDark}>Inquire to Our Team</Link>
            </div>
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