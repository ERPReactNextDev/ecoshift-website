import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase-server'
import AnnouncementsList from './announcements-list'

export const metadata: Metadata = {
  title: 'Announcements',
}

export const dynamic = 'force-dynamic'

export default async function AnnouncementsPage() {
  const { data: announcements, error } = await supabaseAdmin
    .from('announcements')
    .select('id, title, message, type, is_active, starts_at, ends_at, created_at, updated_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[admin/announcements] Error loading:', error)
  }

  const announcementsData = (announcements || []).map(row => ({
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type || 'info',
    isActive: row.is_active,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-900">Announcements</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Manage announcements that appear on the website
        </p>
      </div>
      <AnnouncementsList announcements={announcementsData} />
    </div>
  )
}
