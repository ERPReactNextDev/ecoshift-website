import type { BlogPost, BlogSection } from './types'
import { supabaseAdmin } from './supabase-server'
import { unstable_cache } from 'next/cache'

function toIsoDate(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'string') {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const d = (value as { toDate: () => Date }).toDate()
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
  }
  return null
}

async function loadBlogPosts(): Promise<BlogPost[]> {
  const { data: blogs, error } = await supabaseAdmin
    .from('blogs')
    .select('id, title, slug, category, author, status, is_published, published_at, cover_image, seo_title, seo_slug, seo_description, created_at, updated_at')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(50)

  if (error) throw new Error(`Failed to load blogs: ${error.message}`)

  if (!blogs || blogs.length === 0) return []

  // Fetch all sections in a single query
  const blogIds = blogs.map(b => b.id)
  const { data: allSections } = await supabaseAdmin
    .from('blog_sections')
    .select('id, section_id, type, title, description, image_url, sort_order, blog_id')
    .in('blog_id', blogIds)
    .order('sort_order', { ascending: true })

  // Group sections by blog_id
  const sectionsByBlogId = new Map<string, any[]>()
  for (const section of allSections || []) {
    if (!sectionsByBlogId.has(section.blog_id)) {
      sectionsByBlogId.set(section.blog_id, [])
    }
    sectionsByBlogId.get(section.blog_id)!.push(section)
  }

  const posts: BlogPost[] = []
  for (const blog of blogs) {
    const sections = sectionsByBlogId.get(blog.id) || []

    const firstParagraph = sections.find(s => s.type === 'paragraph' && s.description)
    const excerptText = (firstParagraph?.description || '').replace(/\s+/g, ' ').trim()
    const excerpt = excerptText.length > 160 ? `${excerptText.slice(0, 157).trimEnd()}…` : excerptText

    posts.push({
      id: blog.id,
      title: blog.title,
      slug: blog.slug,
      category: blog.category,
      author: blog.author || 'Ecoshift Team',
      excerpt,
      tags: blog.category ? [blog.category] : [],
      publishedAt: blog.published_at,
      createdAt: blog.created_at,
      updatedAt: blog.updated_at,
      coverImage: blog.cover_image,
      sections: sections.map(s => ({
        id: s.section_id || s.id,
        type: s.type === 'image-detail' ? 'image-detail' : 'paragraph',
        title: s.title || undefined,
        description: s.description || undefined,
        imageUrl: s.image_url || undefined,
      })),
      seo: {
        title: blog.seo_title || blog.title,
        slug: blog.seo_slug || blog.slug,
        description: blog.seo_description || '',
      },
    })
  }

  return posts
}

const loadBlogPostsCached = unstable_cache(loadBlogPosts, ['ecoshift-blogs'], {
  revalidate: 300,
})

export async function getBlogPosts(): Promise<BlogPost[]> {
  return loadBlogPostsCached()
}
