import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Sun } from 'lucide-react'
import { getFeaturedProducts } from '@/lib/products'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'
import { getBlogPosts } from '@/lib/blog-data'
import ProductCard from '@/components/ProductCard'
import HeroBanner from '@/components/HeroBanner'
import ClientsSection from '@/components/ClientSection'
import Reveal from '@/components/Reveal'
import { eyebrow, h2, btnAmber, btnGhostDark, panelEyebrow, panelH2 } from '@/lib/ui'

export const revalidate = 300

const siteUrl = SITE_URL

const { openGraph, twitter } = buildSocialMeta({
  path: '/',
  title: 'Ecoshift Corporation — Energy-Efficient Lighting & Electrical Solutions',
  description: 'Energy-efficient lighting and electrical solutions for businesses across the Philippines.',
  type: 'website'
})
export const metadata: Metadata = {
  alternates: { canonical: siteUrl },
  openGraph,
  twitter
}

export const revalidate = 300

const perks = [
  { title: 'Quote in 30 minutes', text: 'Build a request and we send pricing' },
  { title: 'Nationwide branches', text: 'Luzon, Visayas, and Mindanao' },
  { title: 'Installation support', text: 'In-house technical team' },
  { title: 'After-sales service', text: 'We stay with you after delivery' }
]

const lines = [
  {
    tag: 'LED Lighting',
    cta: 'Explore Our LED Lights',
    title: 'Bright light, small energy bill',
    text: 'Energy-efficient LED fixtures, bulbs, and electrical components for offices, warehouses, retail, and public spaces',
    points: ['Low power consumption', 'Long service life', 'Indoor and outdoor ranges'],
    featured: true
  },
  {
    tag: 'Solar Lights',
    cta: 'Explore Our Solar Lights',
    title: 'Powered by the sun, free from the grid',
    text: 'Solar-powered lighting for streets, parks, campuses, and remote sites where running cable is costly or impossible',
    points: ['No electricity cost', 'Works off-grid', 'Easy, low-maintenance installation'],
    featured: false
  }
]

const impact = [
  { title: 'Use less energy', text: 'LED technology delivers the same light for a fraction of the power' },
  { title: 'Powered by the Sun', text: 'Solar lights turn daylight into night-time safety' },
  { title: 'Last longer, waste less', text: 'Durable products mean fewer replacements and less waste' },
  { title: 'Backed by service', text: 'Design, project management, and installation by our in-house team' }
]

function formatDate(iso: string | null) {
  if (!iso) return 'Recently published'
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export default async function HomePage() {
  const [featuredProducts, blogPosts] = await Promise.all([
    getFeaturedProducts(8).catch(() => []),
    getBlogPosts()
  ])
  const latestPosts = blogPosts.slice(0, 3)

  return (
    <>
      {/* Hero banner */}
      <HeroBanner />

      {/* Store perks */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8" aria-label="Why shop with Ecoshift">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {perks.map(({ title, text }) => (
            <li key={title} className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="text-sm font-bold leading-tight text-zinc-900">{title}</p>
              <p className="mt-1 text-xs leading-snug text-zinc-500">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="featured-heading">
        <Reveal>
          <p className={eyebrow}>Featured</p>
          <h2 id="featured-heading" className={h2}>Featured products</h2>
        </Reveal>
        {featuredProducts.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-5">
            {featuredProducts.map((p, i) => (
              <li key={p.id}>
                <Reveal delay={(i % 4) * 80} className="h-full">
                  <ProductCard product={p} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 py-14 text-center text-zinc-500">
            <Sun className="mx-auto h-8 w-8 text-brand-500" aria-hidden="true" />
            <p className="mt-3">Products will appear here once configured</p>
          </div>
        )}
        <div className="mt-8 flex justify-center">
          <Link href="/products" className={`${btnAmber} min-h-11 px-6`}>
            Show more <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* LED + Solar product lines */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="lines-heading">
        <Reveal>
          <p className={eyebrow}>Our product lines</p>
          <h2 id="lines-heading" className={h2}>Two ways to light up a greener future</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {lines.map(({ tag, cta, title, text, points, featured }, i) => (
            <Reveal key={tag} delay={i * 100} className="h-full">
              <div
                className={`h-full rounded-2xl border p-8 transition-colors duration-200 sm:p-10 ${
                  featured
                    ? 'border-brand-600 bg-brand-600 text-white hover:border-brand-700 hover:bg-brand-700'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-brand-300'
                }`}
              >
                <p className={`text-xs font-bold uppercase tracking-[0.18em] ${featured ? 'text-emerald-100' : 'text-brand-700'}`}>{tag}</p>
                <h3 className={`mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl ${featured ? 'text-white' : 'text-zinc-900'}`}>{title}</h3>
                <p className={`mt-3 max-w-md text-sm leading-relaxed sm:text-base ${featured ? 'text-white/85' : 'text-zinc-600'}`}>{text}</p>
                <ul className={`mt-5 list-inside list-disc space-y-2 text-sm font-medium ${featured ? 'text-white marker:text-emerald-200' : 'text-zinc-800 marker:text-brand-600'}`}>
                  {points.map(p => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <Link
                  href="/products"
                  className={`mt-7 inline-flex text-sm font-bold underline-offset-4 hover:underline ${featured ? 'text-white' : 'text-brand-700'}`}
                >
                  {cta}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Eco impact */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="impact-heading">
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-5 py-10 sm:px-10 sm:py-14 lg:px-14">
          <Reveal>
            <p className={panelEyebrow}>Good for business, good for the planet</p>
            <h2 id="impact-heading" className={`max-w-2xl ${panelH2}`}>
              Lighting that <span className="text-brand-600">cares</span> for the environment
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {impact.map(({ title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 80} className="h-full">
                  <div className="h-full rounded-xl border border-zinc-200 bg-white p-5">
                    <h3 className="font-bold text-zinc-900">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Clients */}
      <ClientsSection />

      {/* Latest blogs */}
      {latestPosts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="blog-heading">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={eyebrow}>From the blog</p>
                <h2 id="blog-heading" className={h2}>Latest articles</h2>
              </div>
              <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                All articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post, i) => (
              <li key={post.id}>
                <Reveal delay={i * 80} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10">
                    <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-zinc-100">
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <span className="text-sm font-semibold text-zinc-400">Ecoshift Journal</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <p className="text-xs font-medium text-zinc-500">{formatDate(post.publishedAt)}</p>
                      <h3 className="mt-2 text-lg font-bold leading-snug text-zinc-900 transition-colors group-hover:text-brand-700">
                        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                          {post.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">{post.excerpt}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(post.tags || []).slice(0, 3).map(tag => (
                          <span key={tag} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{tag}</span>
                        ))}
                      </div>
                      <span className="mt-auto inline-flex pt-5 text-sm font-bold text-brand-700">
                        Read article
                      </span>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="cta-heading">
        <Reveal>
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="mx-auto max-w-3xl">
              <h2 id="cta-heading" className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
                Ready to save on <span className="italic text-brand-700">energy</span>?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg">
                Build a quote request with the LED and solar products you need and our team will get back to you with pricing</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/products" className={btnAmber}>
                  Customize Your Order
                </Link>
                <Link href="/contact" className={btnGhostDark}>Inquire to Our Team</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}