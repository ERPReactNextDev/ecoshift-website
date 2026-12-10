import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { unstable_cache } from 'next/cache'
import Breadcrumbs from '@/components/Breadcrumbs'
import SchemaGraph from '@/components/SchemaGraph'
import { articleEntity } from '@/lib/schema-framework'
import { buildSocialMeta } from '@/lib/social-meta'
import { SITE_URL } from '@/lib/site'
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

      <header className="mt-6 border-b border-zinc-200 pb-6">
        <p className="text-sm font-semibold text-brand-700">{blog.category || 'Blog'}</p>
        <h1 className="mt-2 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">{blog.title}</h1>
        <p className="mt-3 text-sm text-zinc-500">
          By {blog.author || 'Ecoshift Team'}, {formatDate(blog.published_at)}
        </p>
      </header>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0">
          {blog.cover_image && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-zinc-100">
              <Image src={blog.cover_image} alt={blog.title} fill priority sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
            </div>
          )}

          <article className="mt-8 max-w-3xl text-[1.0625rem] leading-8 text-zinc-700">
            {sections.map(section => (
              <section key={section.section_id} id={`section-${section.section_id}`} className="mt-10 scroll-mt-28 first:mt-0">
                {section.title && (
                  <h2 className="mb-4 text-2xl font-extrabold leading-snug tracking-tight text-zinc-900">{section.title}</h2>
                )}
                {section.description && <RichText text={section.description} />}
                {section.image_url && (
                  <Image
                    src={section.image_url}
                    alt={section.title || blog.title}
                    width={1200}
                    height={800}
                    sizes="(min-width: 1024px) 768px, 100vw"
                    className="mt-6 h-auto w-full rounded-xl"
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

        <aside className="space-y-8 lg:sticky lg:top-28">
          {sections.some(x => x.title) && (
            <nav aria-label="In this article" className="hidden lg:block">
              <p className="text-sm font-bold text-zinc-900">In this article</p>
              <ul className="mt-3 max-h-[45vh] space-y-2 overflow-y-auto border-l border-zinc-200 pl-4 text-sm">
                {sections.filter(x => x.title).map(x => (
                  <li key={x.section_id}>
                    <a href={`#section-${x.section_id}`} className="text-zinc-600 hover:text-brand-700">{x.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="rounded-xl bg-brand-900 p-6">
            <p className="text-lg font-bold text-white">Need lighting for your project?</p>
            <p className="mt-2 text-sm text-white/85">Tell us what you need and our team will prepare a quote.</p>
            <Link href="/quote" className="mt-4 block rounded-md bg-white px-4 py-3 text-center text-sm font-bold text-brand-900">Get a free quote</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

// Blank lines separate paragraphs. A short first line with no ending punctuation is shown as a subheading.
function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n\s*\n/).filter(b => b.trim())
  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        const [first, ...rest] = block.trim().split('\n')
        const isHeading = rest.length > 0 && first.length <= 80 && !/[.:;,!]$/.test(first.trim())
        return (
          <div key={i}>
            {isHeading && <h3 className="mb-1 text-lg font-bold leading-snug text-zinc-900">{first}</h3>}
            <p className="whitespace-pre-line">{isHeading ? rest.join('\n') : block.trim()}</p>
          </div>
        )
      })}
    </div>
  )
}