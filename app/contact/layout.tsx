import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL

const contactDescription =
  'Contact Ecoshift Corporation for LED and solar lighting quotes, project inquiries, and branch support across the Philippines'

const { openGraph, twitter } = buildSocialMeta({
  path: '/contact',
  title: 'Contact | Ecoshift Corporation',
  description: contactDescription
})

export const metadata: Metadata = {
  title: 'Contact',
  description: contactDescription,
  alternates: { canonical: `${siteUrl}/contact` },
  openGraph,
  twitter
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
