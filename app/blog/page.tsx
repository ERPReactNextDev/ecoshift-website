import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, Leaf, Lightbulb, Sun } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import Reveal from '@/components/Reveal'
import BlogPageTransition from '@/components/BlogPageTransition'
import { getBlogPosts } from '@/lib/blog-data'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL
const POSTS_PER_PAGE = 3
export const revalidate = 300

const { openGraph, twitter } = buildSocialMeta({
  path: '/blog',
  title: 'Blog | Ecoshift Corporation',
  description: 'Insights and guides on energy-efficient lighting, LED retrofits, smart lighting controls, and best practices',
  type: 'website'
})
export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights and guides on energy-efficient lighting, LED retrofits, smart lighting controls, and best practices',
  alternates: { canonical: `${siteUrl}/blog` },
  openGraph,
  twitter
}

interface Props {
  searchParams: Promise<{ page?: string }>
}

function formatDate(iso: string | null) {
  if (!iso) return 'Recently published'
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const icons = [Lightbulb, Sun, Leaf]

export default async function BlogPage({ searchParams }: Props) {
  const blogPosts = await getBlogPosts()
  const params = await searchParams
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)

  // Keep the featured post visible on every page; paginate only the remaining posts.
  // The grid always holds POSTS_PER_PAGE cards per page.
  const featuredPost = blogPosts[0]
  const gridPosts = blogPosts.slice(1)

  const totalPages = Math.max(1, Math.ceil(gridPosts.length / POSTS_PER_PAGE))
  const page = Math.min(requestedPage, totalPages)

  const featured = featuredPost
  const rest = gridPosts.slice(
    (page - 1) * POSTS_PER_PAGE,
    page * POSTS_PER_PAGE,
  )

  const pageHref = (target: number) =>
    target === 1 ? '/blog' : `/blog?page=${target}`
  const pageButtonClass =
    'group inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
  const activeButtonClass =
    'border-zinc-200 bg-white text-zinc-700 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 hover:shadow-md active:scale-90'
  const disabledButtonClass = 'border-zinc-100 text-zinc-300'

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} path="/blog" />

      <header className="mt-4 sm:mt-5">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
          <span className="h-0.5 w-7 bg-brand-500" aria-hidden="true" />
          Ecoshift Insights
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
          Ideas for{' '}
          <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
            smarter, greener
          </span>{' '}
          lighting
        </h1>
      </header>

      {featured && (
        <section className="mt-6 sm:mt-8" aria-label="Featured article">
          <Reveal>
            <Link
              href={`/blog/${featured.slug}`}
              className="group relative grid overflow-hidden rounded-3xl border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10 md:grid-cols-5"
            >
              <div className="relative flex min-h-48 items-center justify-center bg-gradient-to-br from-brand-600 to-emerald-500 md:col-span-2">
                {featured.coverImage ? (
                  <Image src={featured.coverImage} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
                ) : (
                  <>
                    <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand-300/25 blur-3xl" aria-hidden="true" />
                    <Sun className="relative h-20 w-20 text-white/90 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" aria-hidden="true" />
                  </>
                )}
              </div>
              <div className="p-6 sm:p-8 md:col-span-3">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Latest article · {formatDate(featured.publishedAt)}</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-900 transition-colors group-hover:text-brand-700 sm:text-3xl">{featured.title}</h2>
                <p className="mt-3 text-zinc-600">{featured.excerpt}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {featured.tags.map(tag => (
                    <span key={tag} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{tag}</span>
                  ))}
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                  Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        </section>
      )}

      <BlogPageTransition page={page}>
        {rest.length > 0 && (
          <section className="mt-10" aria-label={featured ? 'More articles' : 'Articles'}>
            <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, i) => {
                const Icon = icons[i % icons.length]
                return (
                  <li key={post.id}>
                    <Reveal delay={(i % 3) * 80} className="h-full">
                      <article className="group relative h-full overflow-hidden rounded-3xl border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10">
                        <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-emerald-100">
                          {post.coverImage ? (
                            <Image src={post.coverImage} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                          ) : (
                            <>
                              <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-brand-300/25 blur-2xl" aria-hidden="true" />
                              <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(#16a34a_1px,transparent_1px)] [background-size:18px_18px]" aria-hidden="true" />
                              <Icon className="relative h-12 w-12 text-brand-600 transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
                            </>
                          )}
                        </div>
                        <div className="p-5 sm:p-6">
                          <p className="text-xs font-medium text-zinc-500">{formatDate(post.publishedAt)}</p>
                          <h2 className="mt-1.5 text-lg font-bold leading-snug text-zinc-900 transition-colors group-hover:text-brand-700">
                            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                              {post.title}
                            </Link>
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-zinc-600">{post.excerpt}</p>
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {post.tags.map(tag => (
                              <span key={tag} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{tag}</span>
                            ))}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </BlogPageTransition>

      {totalPages > 1 && (
        <nav
          className="mt-10 flex items-center justify-center gap-2"
          aria-label="Blog page navigation"
        >
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              scroll={false}
              className={`${pageButtonClass} ${activeButtonClass}`}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </Link>
          ) : (
            <span
              className={`${pageButtonClass} ${disabledButtonClass}`}
              aria-disabled="true"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </span>
          )}

          <span key={page} className="blog-fade-up px-3 text-sm font-semibold text-zinc-600">
            Page {page} of {totalPages}
          </span>

          {page < totalPages ? (
            <Link
              href={pageHref(page + 1)}
              scroll={false}
              className={`${pageButtonClass} ${activeButtonClass}`}
              aria-label="Next page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ) : (
            <span
              className={`${pageButtonClass} ${disabledButtonClass}`}
              aria-disabled="true"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      )}

      {blogPosts.length === 0 && (
        <div className="mt-12 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 py-14 text-center text-zinc-500">
          Articles are coming soon
        </div>
      )}
    </div>
  )
}