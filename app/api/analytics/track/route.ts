import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Helper to generate a session ID
function getSessionId(request: NextRequest): string {
  // Try to get existing session ID from cookie
  const sessionId = request.cookies.get('ecoshift_session')?.value
  if (sessionId) return sessionId

  // Generate new session ID
  return crypto.randomUUID()
}

// Helper to get client IP (anonymized)
function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0] || request.headers.get('x-real-ip') || 'unknown'
  // Anonymize IP by removing last octet
  if (ip === 'unknown') return ip
  const parts = ip.split('.')
  if (parts.length === 4) {
    parts[3] = '0'
    return parts.join('.')
  }
  return ip
}

// Helper to get user agent
function getUserAgent(request: NextRequest): string {
  return request.headers.get('user-agent') || 'unknown'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data } = body

    const sessionId = getSessionId(request)
    const ipAddress = getClientIp(request)
    const userAgent = getUserAgent(request)
    const referrer = request.headers.get('referer') || request.headers.get('referrer') || null

    let result

    if (type === 'page_visit') {
      // Track page visit
      const { page_path, page_title } = data
      result = await supabaseAdmin.from('page_visits').insert({
        page_path,
        page_title: page_title || null,
        referrer,
        user_agent: userAgent,
        ip_address: ipAddress,
        session_id: sessionId
      })
    } else if (type === 'click') {
      // Track click
      const { click_type, element_id, page_path, page_title } = data
      result = await supabaseAdmin.from('clicks').insert({
        click_type,
        element_id: element_id || null,
        page_path,
        page_title: page_title || null,
        user_agent: userAgent,
        ip_address: ipAddress,
        session_id: sessionId
      })
    } else if (type === 'general_visit') {
      // Track general visit (session start)
      const { landing_page } = data
      // First check if session exists
      const { data: existing } = await supabaseAdmin
        .from('general_visits')
        .select('id')
        .eq('session_id', sessionId)
        .single()

      if (existing) {
        // Update last_seen for existing session
        result = await supabaseAdmin
          .from('general_visits')
          .update({ last_seen: new Date().toISOString() })
          .eq('session_id', sessionId)
      } else {
        // Insert new session
        result = await supabaseAdmin.from('general_visits').insert({
          session_id: sessionId,
          user_agent: userAgent,
          ip_address: ipAddress,
          referrer,
          landing_page: landing_page || null
        })
      }
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    if (result.error) {
      console.error('Analytics tracking error:', result.error)
      return NextResponse.json({ error: 'Failed to track' }, { status: 500 })
    }

    // Set session cookie if not already set
    const response = NextResponse.json({ success: true })
    if (!request.cookies.get('ecoshift_session')) {
      response.cookies.set('ecoshift_session', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      })
    }

    return response
  } catch (error) {
    console.error('Analytics tracking error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
