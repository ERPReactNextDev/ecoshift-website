import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import QuoteForm from '@/components/QuoteForm'
import { pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'

// The form is a client component, so metadata lives here (client pages cannot export metadata).
export const metadata: Metadata = {
  title: 'Request a Quote',
  description: 'Review your selected LED and solar lighting products, add notes, and send a quote request to the Ecoshift team.',
  alternates: { canonical: `${siteUrl}/quote` }
}

export default function QuotePage() {
  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Request a Quote' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Quote request"
          title="Build your quote"
          description="Review your selected LED and solar products, add notes, and our team will reply with pricing."
        />
      </div>

      <QuoteForm />
    </div>
  )
}