import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import { pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Read the Ecoshift Corporation privacy policy to understand how we collect, use, and protect your data.',
  alternates: { canonical: `${siteUrl}/privacy` }
}

// TODO: replace with the real "last updated" date. Using today's date makes the policy look updated on every visit.
const LAST_UPDATED = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

export default function PrivacyPage() {
  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader eyebrow="Legal" title="Privacy policy" description={`Last updated: ${LAST_UPDATED}`} />
      </div>

      <div className="mt-10 max-w-3xl border-t border-[#d1d9d4] pt-10">
        <div className="prose prose-slate max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-ink prose-h2:mt-10 prose-h2:text-2xl first:prose-h2:mt-0 prose-p:text-[#5a7060] prose-a:text-brand-700 prose-a:underline-offset-4 prose-li:marker:text-brand-600">
          <p>Ecoshift Corporation is committed to protecting your privacy. This policy explains what data we collect, how we use it, and your rights.</p>
          <h2>Data We Collect</h2>
          <ul>
            <li><strong>Quote request data:</strong> Name, company, email, phone, and products selected.</li>
            <li><strong>Contact form data:</strong> Name, email, phone, subject, message, and branch.</li>
            <li><strong>Usage data:</strong> Pages visited, browser type, and IP address via server logs and Google Analytics.</li>
          </ul>
          <h2>Cookies</h2>
          <p>We use cookies for authentication (Supabase auth), analytics (Google Analytics 4), and your quote basket (localStorage — not sent to our server).</p>
          <h2>Google Analytics</h2>
          <p>If configured, we use GA4 to collect anonymous usage data. You can opt out using the Google Analytics opt-out browser add-on.</p>
          <h2>How We Use Your Data</h2>
          <ul>
            <li>To process and respond to quotation requests</li>
            <li>To respond to contact form submissions</li>
            <li>To improve our website through aggregated analytics</li>
          </ul>
          <h2>Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data. Contact us at <a href="mailto:privacy@ecoshift.com">privacy@ecoshift.com</a>.</p>
        </div>
      </div>
    </div>
  )
}