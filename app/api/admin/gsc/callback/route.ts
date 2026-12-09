import { NextRequest, NextResponse } from 'next/server'
import { exchangeGSCCode } from '@/lib/gsc-api'
import { supabaseAdmin } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code) {
      return NextResponse.redirect(new URL('/admin/seo?error=no_code', request.url))
    }

    // Exchange code for tokens
    const tokens = await exchangeGSCCode(code)
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString()

    // Store tokens in database
    const { error } = await supabaseAdmin
      .from('gsc_credentials')
      .upsert({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: expiresAt,
        scope: ['https://www.googleapis.com/auth/webmasters.readonly'],
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' })

    if (error) {
      console.error('Failed to store GSC credentials:', error)
      return NextResponse.redirect(new URL('/admin/seo?error=storage_failed', request.url))
    }

    return NextResponse.redirect(new URL('/admin/seo?gsc=connected', request.url))
  } catch (error) {
    console.error('GSC callback error:', error)
    return NextResponse.redirect(new URL('/admin/seo?error=auth_failed', request.url))
  }
}
