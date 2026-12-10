import type { Metadata } from 'next'
import './globals.css'
import { QuoteProvider } from '@/lib/quote-context'
import ScrollToTop from '@/components/ScrollToTop'
import CookieConsent from '@/components/CookieConsent'
import AuthRedirect from '@/components/auth-redirect'
import { SITE_URL } from '@/lib/site'
import { organizationEntity, websiteEntity } from '@/lib/schema-framework'
import { getVerificationMetaTags } from '@/lib/site-connections'
import ConditionalSiteChrome from '@/components/conditional-site-chrome'
import { AnalyticsTracker } from '@/components/AnalyticsTracker'
import ChatWidget from '@/components/ChatWidget'
import AnnouncementBanner from '@/components/AnnouncementBanner'

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Ecoshift Corporation'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${siteName} — Energy-Efficient Lighting & Electrical Solutions`,
    template: `%s | ${siteName}`
  },
  description: 'Energy-efficient lighting and electrical solutions for businesses across the Philippines. Request a quote today',
  icons: { icon: '/favicon/ecoshift-logo.png' },
  openGraph: {
    type: 'website',
    siteName,
    url: SITE_URL,
    title: `${siteName} — Energy-Efficient Lighting & Electrical Solutions`,
    description: 'Energy-efficient lighting and electrical solutions for businesses across the Philippines. Request a quote today',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: siteName }]
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} — Energy-Efficient Lighting & Electrical Solutions`,
    description: 'Energy-efficient lighting and electrical solutions for businesses across the Philippines. Request a quote today',
    images: ['/opengraph-image']
  },
  robots: { index: true, follow: true }
}

// Site-wide schema graph: Organization + WebSite, connected by stable @id
// references. Pages add their own graph with the WebPage/Product/Article.
const siteSchemaGraph = {
  '@context': 'https://schema.org',
  '@graph': [organizationEntity(), websiteEntity()]
}

const gaId = process.env.NEXT_PUBLIC_GA_ID

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Site connections — verification meta tags for Ahrefs, Baidu, Bing,
  // Google, Pinterest, and Yandex (env fallback, DB-managed)
  const verificationTags = await getVerificationMetaTags()

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchemaGraph) }}
        />
        {verificationTags.map(tag => (
          <meta key={tag.name} name={tag.name} content={tag.content} />
        ))}
      </head>
      <body>
        <AuthRedirect />
        <QuoteProvider>
          <AnalyticsTracker />
          <AnnouncementBanner />
          <div className="flex flex-col min-h-screen">
            <ConditionalSiteChrome>
              {children}
            </ConditionalSiteChrome>
          </div>
          <ScrollToTop />
          <ChatWidget />
        </QuoteProvider>

        <CookieConsent analyticsId={gaId} />
      </body>
    </html>
  )
}

