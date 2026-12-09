import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Headset,
  MapPin,
  MessageSquare,
  Phone,
  Wrench
} from 'lucide-react'
import { getProductBySlug, getRelatedProducts } from '@/lib/products'
import { STORE_BRAND, ECOSHIFT_PATTERN } from '@/lib/store'
import { CONTACT } from '@/lib/branches'
import { btnOutline, btnOutlineWhite, btnPrimary, btnWhite, card, cardHover, eyebrow } from '@/lib/home-ui'
import ProductCard from '@/components/ProductCard'
import Breadcrumbs from '@/components/Breadcrumbs'
import AddToQuoteButton from '@/components/AddToQuoteButton'
import ProductGallery from '@/components/ProductGallery'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'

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
  return {
    title: product.seo?.title || product.name,
    description: product.seo?.description || product.itemDescription,
    alternates: { canonical: `${siteUrl}/products/${slug}` },
    openGraph: {
      title: product.seo?.title || product.name,
      description: product.seo?.description || product.itemDescription,
      url: `${siteUrl}/products/${slug}`,
      images: getOgImages(product)
    }
  }
}

const assurances = [
  { Icon: MapPin, title: 'Nationwide support', text: 'Branches and warehouses in Luzon, Visayas, and Mindanao.' },
  { Icon: Wrench, title: 'Design to installation', text: 'Dialux simulation, project management, and in-house installation.' },
  { Icon: Headset, title: 'After-sales service', text: 'Our team stays with you after delivery.' }
]

const whyPoints = [
  'Energy-efficient, durable, and future-ready',
  'Branches and warehouses across the Philippines',
  'B2B pricing through our quote-request system',
  'Lighting design and installation services available'
]

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const relatedProducts = await getRelatedProducts(product.productFamily, product.id, 4)

  const allImages = collectImages(product)
  const hasPrice = product.regularPrice > 0

  // Storefront is Ecoshift-only: show only the Ecoshift item code, never other brands'.
  const ecoCode =
    Object.entries(product.itemCodes).find(([b]) => ECOSHIFT_PATTERN.test(b))?.[1] || product.itemCode

  // Up to 4 short, scannable specs for the "at a glance" block
  const quickSpecs = product.technicalSpecs
    .flatMap(g => g.specs)
    .filter(s => s.name && s.value && String(s.value).length <= 28)
    .slice(0, 4)

  const intro = product.shortDescription || product.itemDescription
  const hasOverview = Boolean(product.itemDescription)
  const hasUsage = product.productUsage.length > 0
  const hasSpecs = product.technicalSpecs.length > 0
  const hasRelated = relatedProducts.length > 0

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

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.itemDescription || product.shortDescription,
    image: allImages.length ? allImages : undefined,
    sku: ecoCode,
    brand: { '@type': 'Brand', name: STORE_BRAND },
    offers: hasPrice
      ? {
          '@type': 'Offer',
          price: product.regularPrice,
          priceCurrency: 'PHP',
          url: `${siteUrl}/products/${slug}`
        }
      : undefined
  }

  const sectionHeading = 'mt-2 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl'

  return (
    <div className="w-full px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Breadcrumbs items={breadcrumbs} />

      <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery images={allImages} name={product.name} />
        </div>

        {/* Info: stays in view while the page scrolls on desktop */}
        <div className="lg:col-span-5">
          <div className="flex flex-col gap-5 lg:sticky lg:top-28">
            <div className="flex flex-wrap items-center gap-2">
              {product.productFamily && (
                <Link
                  href={`/products?category=${encodeURIComponent(product.productFamily)}`}
                  className="inline-flex w-fit items-center border border-brand-200 bg-transparent px-2.5 py-1 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50"
                >
                  {product.productFamily}
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <BadgeCheck className="h-4 w-4 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                Official {STORE_BRAND}
              </span>
            </div>

            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
              {product.name}
            </h1>

            {ecoCode && (
              <p className="text-sm text-[#5a7060]">
                Item code: <span className="font-mono text-ink">{ecoCode}</span>
              </p>
            )}

            {intro && <p className="line-clamp-4 text-base leading-relaxed text-slate-600">{intro}</p>}

            {/* At a glance */}
            {quickSpecs.length > 0 && (
              <dl className="grid grid-cols-2 gap-3">
                {quickSpecs.map((s, i) => (
                  <div key={`${s.name}-${i}`} className="border border-[#d1d9d4] bg-white p-3.5">
                    <dt className="truncate text-xs text-[#5a7060]">{s.name}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Price + CTA */}
            <div id="quote-card" className={`${card} scroll-mt-28 p-5 sm:p-6`}>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#5a7060]">
                {hasPrice ? 'Price' : 'Pricing'}
              </p>
              <div className="mt-1">
                {hasPrice ? (
                  <span className="text-3xl font-semibold tracking-tight text-ink">
                    ₱{product.regularPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                ) : (
                  <span className="text-xl font-semibold tracking-tight text-ink">Provided per quote</span>
                )}
              </div>

              <div className="mt-5">
                <AddToQuoteButton product={product} variant="stepper" />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Add this to your quote request and our team will get back to you with pricing.{' '}
                <Link href="/quote" className="inline-flex items-center gap-0.5 font-medium text-brand-700 underline-offset-4 hover:underline">
                  View quote <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#d1d9d4] pt-5">
                <Link href={inquiryHref} className={`${btnOutline} px-3`}>
                  <MessageSquare className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> Ask a question
                </Link>
                <a href={CONTACT.phoneHref} className={`${btnOutline} px-3`}>
                  <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> Call us
                </a>
              </div>
            </div>

            {/* Assurances */}
            <ul className="space-y-4 border-t border-[#d1d9d4] pt-5">
              {assurances.map(({ Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-sm leading-snug">
                    <span className="block font-semibold text-slate-700">{title}</span>
                    <span className="text-slate-600">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      {sections.length > 1 && (
        <nav aria-label="Product sections" className="mt-14 lg:mt-20">
          <ul className="-mx-4 flex gap-6 overflow-x-auto border-b border-[#d1d9d4] px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {sections.map(s => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-medium text-[#5a7060] transition-colors hover:border-brand-600 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Overview */}
      {hasOverview && (
        <section id="overview" className="mt-12 scroll-mt-28 lg:mt-16" aria-labelledby="overview-heading">
          <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
            <div className="lg:col-span-3">
              <p className={eyebrow}>Overview</p>
              <h2 id="overview-heading" className={sectionHeading}>About this product</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-600">{product.itemDescription}</p>
            </div>

            <div className="h-fit border border-[#d1d9d4] bg-[#f4f7f5] p-6 sm:p-8 lg:col-span-2">
              <p className={eyebrow}>Why choose {STORE_BRAND}</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                {whyPoints.map(t => (
                  <li key={t} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/quote" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline">
                Start your quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Applications */}
      {hasUsage && (
        <section id="applications" className="mt-16 scroll-mt-28 lg:mt-20" aria-labelledby="applications-heading">
          <p className={eyebrow}>Best for</p>
          <h2 id="applications-heading" className={sectionHeading}>Where you can use it</h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {product.productUsage.map(u => (
              <li key={u} className="flex items-center gap-2.5 border border-[#d1d9d4] bg-white px-4 py-3.5">
                <Check className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span className="text-sm font-medium leading-snug text-slate-700">{u}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Technical specs */}
      {hasSpecs && (
        <section id="specs" className="mt-16 scroll-mt-28 lg:mt-20" aria-labelledby="specs-heading">
          <p className={eyebrow}>Details</p>
          <h2 id="specs-heading" className={sectionHeading}>Technical specifications</h2>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
            {product.technicalSpecs.map((group, gi) => (
              <div key={gi} className="overflow-hidden border border-[#d1d9d4] bg-white">
                <h3 className="border-b border-[#d1d9d4] bg-[#f4f7f5] px-5 py-3.5 text-sm font-semibold text-slate-700">
                  {group.specGroup}
                </h3>
                <dl className="divide-y divide-slate-100">
                  {group.specs.map((spec, si) => (
                    <div key={si} className="grid grid-cols-1 gap-0.5 px-5 py-3 text-sm sm:grid-cols-5 sm:gap-4">
                      <dt className="font-medium text-slate-700 sm:col-span-2">{spec.name}</dt>
                      <dd className="break-words text-slate-600 sm:col-span-3">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {hasRelated && (
        <section id="related" className="mt-16 scroll-mt-28 lg:mt-24" aria-labelledby="related-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>Keep exploring</p>
              <h2 id="related-heading" className={sectionHeading}>Related products</h2>
            </div>
            {product.productFamily && (
              <Link
                href={`/products?category=${encodeURIComponent(product.productFamily)}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
              >
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map(p => (
              <li key={p.id} className="h-full">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Lead CTA */}
      <section className="mt-20 lg:mt-24" aria-labelledby="product-cta">
        <div className="bg-brand-600 px-6 py-12 text-center sm:px-12 sm:py-14">
          <h2 id="product-cta" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Planning a project or bulk order?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/85">
            Tell us your requirements. Our team can recommend the right lighting, prepare a Dialux design, and send a quote.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/quote" className={btnWhite}>
              Request a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={inquiryHref} className={btnOutlineWhite}>Talk to our team</Link>
          </div>
        </div>
      </section>

      {/* Mobile sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d1d9d4] bg-white px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-[#5a7060]">{product.name}</p>
            <p className="text-sm font-semibold text-ink">
              {hasPrice ? `₱${product.regularPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : 'Price per quote'}
            </p>
          </div>
          <a href="#quote-card" className={`${btnPrimary} shrink-0`}>
            Add to quote
          </a>
        </div>
      </div>
    </div>
  )
}