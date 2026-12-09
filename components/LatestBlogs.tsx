import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Newspaper } from 'lucide-react'
import { getBlogPosts } from '@/lib/blog-data'
import type { BlogPost } from '@/lib/types'

function formatDate(iso: string | null) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.10)]">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center bg-gradient-to-br from-brand-50 to-emerald-50 text-brand-300">
            <Newspaper className="h-10 w-10" strokeWidth={1.25} aria-hidden="true" />
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xs font-medium text-slate-400">{formatDate(post.publishedAt)}</p>
        <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand-700">
          Read article
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}

export default async function LatestBlogs() {
  const posts = await getBlogPosts()
  const latest = [...posts]
    .sort((a, b) => (b.publishedAt ? new Date(b.publishedAt).getTime() : 0) - (a.publishedAt ? new Date(a.publishedAt).getTime() : 0))
    .slice(0, 3)

  if (!latest.length) return null

  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8" aria-labelledby="latest-blogs-heading">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Ecoshift insights</p>
          <h2 id="latest-blogs-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Latest articles
          </h2>
        </div>
        <Link
          href="/blog"
          className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800 sm:inline-flex"
        >
          View all articles
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {latest.map((post) => (
          <li key={post.slug} className="h-full">
            <BlogCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  )
}
