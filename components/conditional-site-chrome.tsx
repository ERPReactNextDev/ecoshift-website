'use client'

import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import AnnouncementBanner from './AnnouncementBanner'

/**
 * Renders the public website Header and Footer only on non-admin pages.
 * The admin section has its own shell (sidebar layout in app/admin/layout.tsx).
 */
export default function ConditionalSiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/admin')

  if (isAdmin) {
    return <>{children}</>
  }

  return (
    <>
      <Header />
      <AnnouncementBanner />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
    </>
  )
}
