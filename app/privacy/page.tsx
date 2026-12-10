import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHero, { Glow } from '@/components/PageHero'
import { CookiePreferencesButton } from '@/components/CookieConsent'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/privacy',
  title: 'Privacy Policy | Ecoshift Corporation',
  description: 'Read the Ecoshift Corporation privacy policy to understand how we collect, use, and protect your data'
})
export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Read the Ecoshift Corporation privacy policy to understand how we collect, use, and protect your data',
  alternates: { canonical: `${siteUrl}/privacy` },
  openGraph,
  twitter
}

export const revalidate = 3600 // Static page - cache for 1 hour

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]} path="/privacy" />

      <PageHero
        eyebrow="Legal"
        title={<>Your data, <Glow>handled with care</Glow></>}
        description="Last updated: September 2025"
        compact
      />

      <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10">
        <div className="prose prose-zinc max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-h2:mt-10 prose-h2:text-2xl first:prose-h2:mt-0 prose-a:text-brand-700 prose-li:marker:text-brand-600">
          <p>Ecoshift Corporation (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) values your privacy. This policy explains what information we collect, how we use it, and the choices you have. By using our website <a href="https://www.ecoshiftcorp.com/">www.ecoshiftcorp.com</a>, you agree to the practices described here.</p>
          <h2>Information We Collect</h2>
          <p>We collect personal information that you provide to us, such as your name, contact details, and payment information, when you place an order or register with us. If you transact with us as a company, we may also collect certain business details such as your business name, size, or project requirements. In addition, we collect non-personal information automatically when you browse our site, including your browser type, device details, and usage data, which may be gathered through cookies.</p>
          <h2>How We Use Your Information</h2>
          <p>The information we collect is used to process and deliver your orders, respond to inquiries, and provide customer support. It also helps us improve our website and services, share updates and promotions that may interest you, and ensure compliance with legal and safety requirements. You may opt out of receiving promotional messages at any time.</p>
          <h2>Sharing Your Information</h2>
          <p>We do not sell your personal data. However, we may share your information with trusted service providers, such as payment processors or logistics partners, when it is necessary to deliver our services. We may also disclose information if required by law, or when it is reasonably necessary to protect the rights, safety, and security of Ecoshift, our users, or the public.</p>
          <h2>Cookies</h2>
          <p>Our website uses cookies to enhance your browsing experience, remember your preferences, and improve security. You may disable cookies through your browser settings, but some features of the site may not function properly if cookies are turned off.</p>
          <h2>Data Security</h2>
          <p>We take security seriously and use industry-standard safeguards, including encryption and restricted access, to protect your data. While we make every effort to maintain a secure system, no method of transmission or storage over the Internet can be guaranteed to be completely secure.</p>
          <h2>Your Rights and Choices</h2>
          <p>As a user, you have the right to access and update your personal information, request corrections, and ask for the deletion of your data. You may also choose to stop receiving marketing communications from us. To exercise these rights, you may contact us at <a href="mailto:sales@ecoshiftcorp.com">sales@ecoshiftcorp.com</a>.</p>
          <h2>Changes to This Policy</h2>
          <p>This Privacy Policy may be updated from time to time, and any changes will be posted on this page along with the date of revision. We encourage you to review this policy periodically to stay informed about how we protect your information.</p>
          <p>If you have any questions or concerns regarding this Privacy Policy, you may contact us at <a href="mailto:sales@ecoshiftcorp.com">sales@ecoshiftcorp.com</a> or call us through our official hotlines.</p>
        </div>
        <CookiePreferencesButton />
      </div>
    </div>
  )
}
