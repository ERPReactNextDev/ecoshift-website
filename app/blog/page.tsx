import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import { blogPosts } from '@/lib/blog-data'
import { card, cardHover, eyebrow, pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights and guides on energy-efficient lighting, LED retrofits, smart lighting controls, and best practices.',
  alternates: { canonical: `${siteUrl}/blog` }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const tagClass = 'border border-brand-200 bg-transparent text-brand-700 px-2 py-0.5 text-xs font-medium'

export default function BlogPage() {
  const [featured, ...rest] = blogPosts

  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Ecoshift insights"
          title="Guides on energy-efficient lighting"
          description="Articles on LED retrofits, solar lighting, and energy-saving best practices from the Ecoshift team."
        />
      </div>

      {featured && (
        <section className="mt-12 lg:mt-16" aria-label="Featured article">
          <Link
            href={`/blog/${featured.slug}`}
            className={`${card} ${cardHover} group block p-6 sm:p-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2`}
          >
            <p className={eyebrow}>Latest article · {formatDate(featured.publishedAt)}</p>
            <h2 className="mt-2 max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-ink group-hover:text-brand-700 sm:text-3xl">
              {featured.title}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#5a7060]">{featured.excerpt}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {featured.tags.map(tag => <span key={tag} className={tagClass}>{tag}</span>)}
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
              Read article <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </section>
      )}

      {rest.length > 0 && (
        <section className="mt-6" aria-label="More articles">
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map(post => (
              <li key={post.slug} className="h-full">
                <article className={`${card} ${cardHover} group relative flex h-full flex-col p-6`}>
                  <p className="text-sm text-[#5a7060]">{formatDate(post.publishedAt)}</p>
                  <h2 className="mt-2 text-lg font-semibold leading-snug text-ink group-hover:text-brand-700">
                    <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5a7060]">{post.excerpt}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.map(tag => <span key={tag} className={tagClass}>{tag}</span>)}
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-brand-700">
                    Read article <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {blogPosts.length === 0 && (
        <div className="mt-12 border border-dashed border-[#d1d9d4] bg-paper py-14 text-center text-sm text-[#5a7060]">
          Articles are coming soon.
        </div>
      )}
    </div>
  )
}