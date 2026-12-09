import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import ContactForm from '@/components/ContactForm'
import { pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'

// The form is a client component, so metadata lives here (client pages cannot export metadata).
export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Ecoshift Corporation for LED and solar lighting inquiries, project consultations, and quote requests across the Philippines.',
  alternates: { canonical: `${siteUrl}/contact` }
}

export default function ContactPage() {
  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Contact Ecoshift"
          title="Talk to our team"
          description="Have a question about LED or solar lighting, or need a quote? Fill out the form and we will get back to you shortly."
        />
      </div>

      <ContactForm />
    </div>
  )
}