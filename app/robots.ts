import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { getBotRobotsRules } from '@/lib/bot-blocker'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = SITE_URL

  // Bot blocker: AI training directives managed from the admin SEO page.
  // Blocked bots get an explicit rule; allowed bots stay under the
  // site-wide default (allow).
  const botRules = await getBotRobotsRules()

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/admin/', '/api/auth/']
      },
      // One rule per blocked AI bot (userAgent, disallow: /)
      ...botRules.map(rule => ({
        userAgent: rule.userAgent,
        allow: rule.allow || undefined,
        disallow: rule.disallow
      }))
    ],
    sitemap: `${siteUrl}/sitemap.xml`
  }
}
