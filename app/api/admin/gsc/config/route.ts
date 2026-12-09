import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { setGSCConfig, getGSCConfigPublic } from '@/lib/gsc-api'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function requireStaff(): Promise<boolean> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'staff' || profile?.role === 'admin'
}

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const config = await getGSCConfigPublic()
  return NextResponse.json(config)
}

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { clientId, clientSecret, siteUrl } = body

    const result = await setGSCConfig(clientId, clientSecret, siteUrl)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('GSC config error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save config' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Delete config
    await supabaseAdmin.from('gsc_config').delete().neq('id', null)

    // Delete credentials as well
    await supabaseAdmin.from('gsc_credentials').delete().neq('id', null)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('GSC config delete error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete config' },
      { status: 500 }
    )
  }
}
