import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { data: blogs, error } = await supabaseAdmin
      .from('blogs')
      .select('id, title, slug, category, author, status, is_published, published_at, cover_image, seo_title, seo_slug, seo_description, created_at, updated_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(50)

    if (error) throw new Error(`Failed to load blogs: ${error.message}`)

    const posts = []
    for (const blog of blogs || []) {
      const { data: sections } = await supabaseAdmin
        .from('blog_sections')
        .select('id, section_id, type, title, description, image_url, sort_order')
        .eq('blog_id', blog.id)
        .order('sort_order', { ascending: true })

      const firstParagraph = (sections || []).find(s => s.type === 'paragraph' && s.description)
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
        sections: (sections || []).map(s => ({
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

    return NextResponse.json({ posts }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } })
  } catch (err: any) {
    console.error('[/api/blogs GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load blogs' }, { status: 500 })
  }
}
