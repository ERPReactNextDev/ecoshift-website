import { NextRequest, NextResponse } from 'next/server'
import { analyzeSEO, type SEOAnalysisOptions } from '@/lib/seo-analyzer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { content, title, description, keywords, url, html } = body

    if (!content && !title && !description) {
      return NextResponse.json(
        { error: 'At least one of content, title, or description is required' },
        { status: 400 }
      )
    }

    const options: SEOAnalysisOptions = {
      content: content || '',
      title: title || '',
      description: description || '',
      keywords: Array.isArray(keywords) ? keywords : (keywords ? [keywords] : []),
      url: url || undefined,
      html: Boolean(html)
    }

    const result = analyzeSEO(options)

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'no-store'
      }
    })
  } catch (error) {
    console.error('[api/seo-analyze] Error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze content' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const content = searchParams.get('content') || ''
  const title = searchParams.get('title') || ''
  const description = searchParams.get('description') || ''
  const keywords = searchParams.get('keywords')?.split(',').filter(Boolean) || []
  const url = searchParams.get('url') || undefined
  const html = searchParams.get('html') === 'true'

  if (!content && !title && !description) {
    return NextResponse.json(
      { error: 'At least one of content, title, or description is required' },
      { status: 400 }
    )
  }

  const options: SEOAnalysisOptions = {
    content,
    title,
    description,
    keywords,
    url,
    html
  }

  const result = analyzeSEO(options)

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'no-store'
    }
  })
}
