import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { unstable_cache } from 'next/cache'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const getCurrentAnnouncementCached = unstable_cache(
  async () => {
    const now = new Date().toISOString()
    const { data, error } = await supabaseAdmin
      .from('announcements')
      .select('id, title, message, type')
      .eq('is_active', true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order('created_at', { ascending: false })
      .limit(1)

    if (error) {
      console.error('[api/announcements] Error:', error)
      return null
    }

    if (!data || data.length === 0) return null

    const announcement = data[0]
    return {
      id: announcement.id,
      title: announcement.title,
      message: announcement.message,
      type: announcement.type || 'info',
    }
  },
  ['ecoshift-current-announcement'],
  { revalidate: 300 } // Cache for 5 minutes
)

export async function GET() {
  try {
    const announcement = await getCurrentAnnouncementCached()
    return NextResponse.json({ announcement })
  } catch (err: any) {
    console.error('[api/announcements] Error:', err)
    return NextResponse.json({ announcement: null })
  }
}
