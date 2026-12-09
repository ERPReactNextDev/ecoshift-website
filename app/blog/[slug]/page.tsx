import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import { blogPosts } from '@/lib/blog-data'
import { btnOutlineWhite, btnWhite, card, cardHover, ctaBlock, eyebrow, pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find(p => p.slug === slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${siteUrl}/blog/${slug}` },
    openGraph: { title: post.title, description: post.excerpt, url: `${siteUrl}/blog/${slug}`, type: 'article', images: post.ogImage ? [{ url: post.ogImage }] : undefined }
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = blogPosts.find(p => p.slug === slug)
  if (!post) notFound()

  const related = blogPosts.filter(p => p.slug !== slug && p.tags.some(t => post.tags.includes(t))).slice(0, 3)

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    author: { '@type': 'Organization', name: post.author },
    datePublished: post.publishedAt,
    url: `${siteUrl}/blog/${slug}`
  }

  return (
    <div className={pageWrap}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: post.title }]} />

      {/* Article header */}
      <header className="mx-auto mt-10 max-w-3xl lg:mt-14">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map(tag => (
            <span key={tag} className="border border-brand-200 bg-transparent px-2 py-0.5 text-xs font-medium text-brand-700">{tag}</span>
          ))}
        </div>
        <h1 className="mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[44px]">
          {post.title}
        </h1>
        <p className="mt-4 text-sm text-[#5a7060]">
          {formatDate(post.publishedAt)} · {post.author}
        </p>
      </header>

      {/* Body */}
      <div className="mx-auto mt-10 max-w-3xl">
        <article
          className="prose prose-slate max-w-none sm:prose-lg prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-ink prose-p:text-[#5a7060] prose-a:text-brand-700 prose-a:underline-offset-4 prose-blockquote:border-brand-600 prose-img:rounded-none prose-li:marker:text-brand-600"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <div className="mt-10 border-t border-slate-200 pt-6">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline-offset-4 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All blog posts
          </Link>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16 lg:mt-20" aria-labelledby="related-heading">
          <p className={eyebrow}>Keep reading</p>
          <h2 id="related-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Related articles</h2>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {related.map(rp => (
              <li key={rp.slug} className="h-full">
                <Link href={`/blog/${rp.slug}`} className={`${card} ${cardHover} group flex h-full flex-col p-5`}>
                  <p className="text-sm text-[#5a7060]">{formatDate(rp.publishedAt)}</p>
                  <h3 className="mt-2 font-semibold leading-snug text-ink group-hover:text-brand-700">{rp.title}</h3>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-brand-700">
                    Read <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section className="mt-20 lg:mt-24" aria-labelledby="post-cta">
        <div className={ctaBlock}>
          <h2 id="post-cta" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Planning an LED or solar project?</h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/85">
            Tell us what you need and our team will recommend the right lighting.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/quote" className={btnWhite}>Request a quote</Link>
            <Link href="/contact" className={btnOutlineWhite}>Contact us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}