import 'server-only'
import { supabaseAdmin } from '@/lib/supabase-server'
import type { BlogSection } from './types'

/**
 * Blog storage in Supabase (not Firebase/JARIES).
 *
 * The admin panel creates/updates/deletes blog posts directly in Supabase.
 * The public website will need a corresponding public API route (or fetch via admin API with caching).
 *
 * Schema (see migration 20261210020000_blogs_supabase.sql):
 *   - blogs: id, title, slug, category, author, status, is_published, scheduled_for,
 *           published_at, cover_image, seo_title, seo_slug, seo_description, created_at, updated_at
 *   - blog_sections: id, blog_id, section_id, type, title, description, image_url, sort_order
 */

export interface BlogSectionInput {
  id: string
  type: 'paragraph' | 'image-detail'
  title?: string
  description?: string
  imageUrl?: string
}

export interface BlogAdminPost {
  id: string
  title: string
  slug: string
  category: string
  website: string // for compatibility with UI; always "Ecoshift Corporation"
  status: 'Published' | 'Draft' | 'Scheduled'
  isPublished: boolean
  scheduledFor: string | null
  publishedAt: string | null
  author: string
  coverImage: string | null
  sections: BlogSectionInput[]
  seo: { title: string; slug: string; description: string }
  createdAt: string | null
  updatedAt: string | null
}

export interface BlogWritePayload {
  title: string
  slug: string
  category: string
  coverImage: string | null
  author: string
  status: 'Published' | 'Draft' | 'Scheduled'
  scheduledFor: string | null // ISO string
  sections: BlogSectionInput[]
  seo: { title: string; slug: string; description: string }
}

const WEBSITE_NAME = 'Ecoshift Corporation'

function toIso(value: unknown): string | null {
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

function parseSections(rows: any[]): BlogSectionInput[] {
  if (!Array.isArray(rows)) return []
  return rows
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map(row => ({
      id: row.section_id || `section-${row.id}`,
      type: row.type === 'image-detail' ? 'image-detail' : 'paragraph',
      title: row.title || undefined,
      description: row.description || undefined,
      imageUrl: row.image_url || undefined,
    }))
}

function docToPost(blog: any, sections: any[]): BlogAdminPost {
  const isPublished = blog.is_published === true
  const scheduledFor = toIso(blog.scheduled_for)
  const publishedAt = toIso(blog.published_at)
  const status: BlogAdminPost['status'] =
    blog.status === 'Published' || blog.status === 'Draft' || blog.status === 'Scheduled'
      ? blog.status
      : scheduledFor
        ? 'Scheduled'
        : isPublished
          ? 'Published'
          : 'Draft'

  return {
    id: blog.id,
    title: blog.title || '',
    slug: blog.slug || '',
    category: blog.category || '',
    website: WEBSITE_NAME,
    status,
    isPublished,
    scheduledFor,
    publishedAt,
    author: blog.author || 'Ecoshift Team',
    coverImage: blog.cover_image || null,
    sections: parseSections(sections),
    seo: {
      title: blog.seo_title || blog.title || '',
      slug: blog.seo_slug || blog.slug || '',
      description: blog.seo_description || '',
    },
    createdAt: toIso(blog.created_at),
    updatedAt: toIso(blog.updated_at),
  }
}

export function isJariesConfigured(): boolean {
  // Always true now (using Supabase instead of Firebase)
  return true
}

export async function listBlogPosts(): Promise<BlogAdminPost[]> {
  const { data: blogs, error } = await supabaseAdmin
    .from('blogs')
    .select('id, title, slug, category, author, status, is_published, scheduled_for, published_at, cover_image, seo_title, seo_slug, seo_description, created_at, updated_at')
    .order('created_at', { ascending: false, nullsFirst: false })
    .limit(200)

  if (error) throw new Error(`Failed to load blogs: ${error.message}`)

  const posts = []
  for (const blog of blogs || []) {
    const { data: sections } = await supabaseAdmin
      .from('blog_sections')
      .select('id, section_id, type, title, description, image_url, sort_order')
      .eq('blog_id', blog.id)
      .order('sort_order', { ascending: true })

    posts.push(docToPost(blog, sections || []))
  }

  return posts
}

export async function getBlogPost(id: string): Promise<BlogAdminPost | null> {
  const { data: blog, error } = await supabaseAdmin
    .from('blogs')
    .select('id, title, slug, category, author, status, is_published, scheduled_for, published_at, cover_image, seo_title, seo_slug, seo_description, created_at, updated_at')
    .eq('id', id)
    .single()

  if (error || !blog) return null

  const { data: sections } = await supabaseAdmin
    .from('blog_sections')
    .select('id, section_id, type, title, description, image_url, sort_order')
    .eq('blog_id', blog.id)
    .order('sort_order', { ascending: true })

  return docToPost(blog, sections || [])
}

export async function createBlogPost(payload: BlogWritePayload): Promise<string> {
  const scheduledForDate = payload.status === 'Scheduled' && payload.scheduledFor
    ? new Date(payload.scheduledFor)
    : null
  const publishedAt =
    payload.status === 'Published'
      ? (scheduledForDate || new Date()).toISOString()
      : scheduledForDate
        ? scheduledForDate.toISOString()
        : null

  const { data: blog, error } = await supabaseAdmin
    .from('blogs')
    .insert({
      title: payload.title,
      slug: payload.slug,
      category: payload.category,
      author: payload.author || 'Ecoshift Team',
      status: payload.status,
      is_published: payload.status === 'Published',
      scheduled_for: scheduledForDate ? scheduledForDate.toISOString() : null,
      published_at: publishedAt,
      cover_image: payload.coverImage || null,
      seo_title: payload.seo.title || payload.title,
      seo_slug: payload.seo.slug || payload.slug,
      seo_description: payload.seo.description,
    })
    .select('id')
    .single()

  if (error || !blog) throw new Error(`Failed to create blog: ${error?.message}`)

  // Insert sections
  if (payload.sections.length > 0) {
    const sectionRows = payload.sections.map((s, i) => ({
      blog_id: blog.id,
      section_id: s.id,
      type: s.type,
      title: s.title || null,
      description: s.description || null,
      image_url: s.type === 'image-detail' ? (s.imageUrl || null) : null,
      sort_order: i,
    }))
    const { error: sectionsError } = await supabaseAdmin
      .from('blog_sections')
      .insert(sectionRows)
    if (sectionsError) throw new Error(`Failed to create sections: ${sectionsError.message}`)
  }

  return blog.id
}

export async function updateBlogPost(id: string, payload: BlogWritePayload): Promise<void> {
  const scheduledForDate = payload.status === 'Scheduled' && payload.scheduledFor
    ? new Date(payload.scheduledFor)
    : null
  const publishedAt =
    payload.status === 'Published'
      ? (scheduledForDate || new Date()).toISOString()
      : scheduledForDate
        ? scheduledForDate.toISOString()
        : null

  const { error } = await supabaseAdmin
    .from('blogs')
    .update({
      title: payload.title,
      slug: payload.slug,
      category: payload.category,
      author: payload.author || 'Ecoshift Team',
      status: payload.status,
      is_published: payload.status === 'Published',
      scheduled_for: scheduledForDate ? scheduledForDate.toISOString() : null,
      published_at: publishedAt,
      cover_image: payload.coverImage || null,
      seo_title: payload.seo.title || payload.title,
      seo_slug: payload.seo.slug || payload.slug,
      seo_description: payload.seo.description,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) throw new Error(`Failed to update blog: ${error.message}`)

  // Replace sections (delete existing, insert new)
  await supabaseAdmin.from('blog_sections').delete().eq('blog_id', id)

  if (payload.sections.length > 0) {
    const sectionRows = payload.sections.map((s, i) => ({
      blog_id: id,
      section_id: s.id,
      type: s.type,
      title: s.title || null,
      description: s.description || null,
      image_url: s.type === 'image-detail' ? (s.imageUrl || null) : null,
      sort_order: i,
    }))
    const { error: sectionsError } = await supabaseAdmin
      .from('blog_sections')
      .insert(sectionRows)
    if (sectionsError) throw new Error(`Failed to update sections: ${sectionsError.message}`)
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  const { error } = await supabaseAdmin.from('blogs').delete().eq('id', id)
  if (error) throw new Error(`Failed to delete blog: ${error.message}`)
}
