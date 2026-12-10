import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CalendarDays, Leaf, UserRound } from 'lucide-react'
import { unstable_cache } from 'next/cache'
import Breadcrumbs from '@/components/Breadcrumbs'
import SchemaGraph from '@/components/SchemaGraph'
import { articleEntity } from '@/lib/schema-framework'
import { buildSocialMeta } from '@/lib/social-meta'
import { SITE_URL } from '@/lib/site'
import { btnAmber, btnGhostDark, panelGreen } from '@/lib/ui'
import { supabaseAdmin } from '@/lib/supabase-server'

const siteUrl = SITE_URL

export const revalidate = 300

interface Props { params: Promise<{ slug: string }> }

const getBlogWithSectionsCached = unstable_cache(
  (slug: string) => {
    return (async () => {
      const { data: blog } = await supabaseAdmin
        .from('blogs')
        .select('id, title, slug, category, author, published_at, cover_image, seo_title, seo_description')
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

      if (!blog) return null

      const { data: sections } = await supabaseAdmin
        .from('blog_sections')
        .select('section_id, type, title, description, image_url, sort_order')
        .eq('blog_id', blog.id)
        .order('sort_order', { ascending: true })

      return { blog, sections: sections || [] }
    })()
  },
  ['ecoshift-blog-post'],
  { revalidate: 300 }
)

async function getBlogWithSections(slug: string) {
  return getBlogWithSectionsCached(slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const result = await getBlogWithSections(slug)

  if (!result) return {}

  const { blog } = result
  const title = blog.seo_title || blog.title
  const description = blog.seo_description || ''
  const { openGraph, twitter } = buildSocialMeta({
    path: `/blog/${slug}`,
    title,
    description,
    image: blog.cover_image || null,
    type: 'article',
    author: blog.author || 'Ecoshift Team',
    publishedAt: blog.published_at,
    articleText: description,
  })

  return {
    title,
    description,
    alternates: { canonical: `${siteUrl}/blog/${slug}` },
    openGraph,
    twitter,
  }
}

function formatDate(iso: string | null) {
  if (!iso) return 'Recently published'
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const result = await getBlogWithSections(slug)

  if (!result) notFound()

  const { blog, sections } = result

  const blogBreadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog' },
    { label: blog.title, href: `/blog/${slug}` }
  ]

  const article = articleEntity({
    path: `/blog/${slug}`,
    headline: blog.title,
    description: sections?.[0]?.description || '',
    image: blog.cover_image || null,
    authorName: blog.author || 'Ecoshift Team',
    datePublished: blog.published_at,
    dateModified: blog.published_at,
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <SchemaGraph
        path={`/blog/${slug}`}
        title={blog.title}
        description={sections?.[0]?.description || ''}
        breadcrumbs={blogBreadcrumbs}
        pageEntity={article}
        includeSite={false}
      />
      <Breadcrumbs items={blogBreadcrumbs} schema={false} />

      {/* Article header */}
      <header className={`${panelGreen} mt-5 px-5 py-10 sm:px-10 sm:py-14 lg:px-14`}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-300/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-emerald-300/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(#16a34a_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-brand-200 bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700">
              {blog.category || 'Blog'}
            </span>
          </div>
          <h1 className="mt-5 text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-900 sm:text-4xl lg:text-5xl">{blog.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-600">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-brand-600" aria-hidden="true" />{formatDate(blog.published_at)}</span>
            <span className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4 text-brand-600" aria-hidden="true" />{blog.author || 'Ecoshift Team'}</span>
          </p>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto mt-10 max-w-3xl">
        {blog.cover_image && (
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-3xl">
            <Image src={blog.cover_image} alt={blog.title} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>
        )}
        <article className="prose prose-lg prose-zinc max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-a:text-brand-700 prose-a:underline-offset-4 prose-blockquote:border-brand-500 prose-img:rounded-3xl prose-li:marker:text-brand-600">
          {(sections || []).map(section => (
            <section key={section.section_id}>
              {section.title && <h2>{section.title}</h2>}
              {section.description && (
                <p className="whitespace-pre-line">{section.description}</p>
              )}
              {section.image_url && (
                <Image
                  src={section.image_url}
                  alt={section.title || blog.title}
                  width={1200}
                  height={800}
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="h-auto w-full rounded-3xl"
                />
              )}
            </section>
          ))}
        </article>

        <div className="mt-10 border-t border-zinc-200 pt-6">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All blog posts
          </Link>
        </div>
      </div>

      {/* Related */}
      {/* For now, skip related posts to avoid extra query; can add later if needed */}
    </div>
  )
}
