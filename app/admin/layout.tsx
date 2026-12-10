'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AdminSidebarClient } from '@/components/admin/sidebar-client'
import type { Profile } from '@/lib/types'

/**
 * Admin shell — completely isolated from the public website.
 * No website header or footer. Full-height sidebar + content area.
 * Does NOT render the sidebar on login/register pages.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAuthPage = pathname === '/admin/login' || pathname === '/admin/register' || pathname === '/admin/reset-password'
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    if (isAuthPage) return
    fetch('/api/admin/me', { cache: 'no-store' })
      .then(async res => {
        if (!res.ok) return
        const data = await res.json()
        if (data.profile) setProfile(data.profile)
      })
      .catch(() => {})
  }, [isAuthPage])

  // Auth pages get a simple centered layout without sidebar
  if (isAuthPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 font-sans">
      {/* Sidebar */}
      <AdminSidebarClient role={profile?.role ?? 'customer'} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 shrink-0 flex items-center justify-between px-6 bg-white border-b border-zinc-200">
          <div />
          <div className="flex items-center gap-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-500 hover:text-zinc-700 transition-colors"
            >
              View site ↗
            </a>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="text-xs font-medium text-red-600 hover:text-red-700 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
