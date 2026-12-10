import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHero, { Glow } from '@/components/PageHero'
import { CONTACT } from '@/lib/branches'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/faqs',
  title: 'FAQs | Ecoshift Corporation',
  description: 'Frequently asked questions about Ecoshift Corporation branches, ordering, promos, projects, and after-sales service'
})
export const metadata: Metadata = {
  title: 'FAQs',
  description: 'Frequently asked questions about Ecoshift Corporation branches, ordering, promos, projects, and after-sales service',
  alternates: { canonical: `${siteUrl}/faqs` },
  openGraph,
  twitter
}

export const revalidate = 3600 // Static page - cache for 1 hour

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Do you have other branches? Where is your main office located?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes! Our main office is located at Unit 405, J & L Building 251 EDSA Greenhills, Mandaluyong, Philippines. We also have other branches nationwide including Cagayan de Oro, Cebu, and Davao.'
      }
    },
    {
      '@type': 'Question',
      name: 'How can we order your products?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'For wholesale purchases, contact us at +0917 888 1495, +0927 562 4371, +0917 888 0722, or email us. For retail orders, shop on our official online store at eshome.ph.'
      }
    },
    {
      '@type': 'Question',
      name: 'Is there a required minimum order to avail of your promos?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'None. You can avail of our promos whether it\u2019s a retail or wholesale purchase.'
      }
    },
    {
      '@type': 'Question',
      name: 'Can I get a warranty on your promos?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Products on promo, clearance, or sale are eligible for a 7-day replacement or return. If the item is out of stock, we will provide a replacement with a product of equivalent specifications.'
      }
    },
    {
      '@type': 'Question',
      name: 'Until when can I avail of your promos?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Our promos are valid until supplies last.'
      }
    },
    {
      '@type': 'Question',
      name: 'How can we contact you if we want to work with you on a lighting project?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'You may reach us through our hotlines or email, and our project team will be glad to assist you.'
      }
    },
    {
      '@type': 'Question',
      name: 'Do you have after-sales service?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, we offer full after-sales support, including maintenance assistance and warranty claims.'
      }
    }
  ]
}

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="group border-b border-zinc-100 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-zinc-900 [&::-webkit-details-marker]:hidden">
        {question}
        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-5 text-sm leading-relaxed text-zinc-600">{children}</div>
    </details>
  )
}

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'FAQs' }]} path="/faqs" />

      <PageHero
        eyebrow="Support"
        title={<>Frequently Asked <Glow>Questions</Glow></>}
        description="Find answers about our branches, ordering, promos, and services"
        compact
      />

      <div className="mx-auto mt-10 max-w-3xl space-y-8">
        {/* Branch and Location */}
        <section aria-labelledby="faq-branches">
          <h2 id="faq-branches" className="text-lg font-extrabold tracking-tight text-zinc-900">Branch and Location</h2>
          <div className="mt-3 rounded-3xl border border-zinc-200 bg-white px-5 sm:px-7">
            <FaqItem question="Do you have other branches? Where is your main office located?">
              <p>
                Yes! Our main office is located at Unit 405, J &amp; L Building 251 EDSA Greenhills, Mandaluyong,
                Philippines. We also have other branches nationwide to serve you better.
              </p>
              <ul className="mt-3 space-y-1.5">
                <li><strong className="text-zinc-800">Cagayan de Oro branch</strong> &ndash; Warehouse # 29, Alwana Business Park, Cugman, Cagayan de Oro, 9000 Misamis Oriental</li>
                <li><strong className="text-zinc-800">Cebu branch</strong> &ndash; Unit # 1 RGY Bldg. J De Veyra St., NRA, Carreta, Cebu City</li>
                <li><strong className="text-zinc-800">Davao branch</strong> &ndash; Saavedra Bldg., No.3 Pag-Asa Village, Davao City, Matina Aplaya</li>
              </ul>
              <p className="mt-3">
                <Link href="/branches" className="font-semibold text-brand-700 hover:underline">View all branches</Link>
              </p>
            </FaqItem>
          </div>
        </section>

        {/* Order and Promos */}
        <section aria-labelledby="faq-orders">
          <h2 id="faq-orders" className="text-lg font-extrabold tracking-tight text-zinc-900">Order and Promos</h2>
          <div className="mt-3 rounded-3xl border border-zinc-200 bg-white px-5 sm:px-7">
            <FaqItem question="How can we order your products?">
              <p>
                For wholesale purchases, you can contact us at{' '}
                <a href="tel:+639178881495" className="font-semibold text-brand-700 hover:underline">+0917 888 1495</a>,{' '}
                <a href="tel:+639275624371" className="font-semibold text-brand-700 hover:underline">+0927 562 4371</a>,{' '}
                <a href="tel:+639178880722" className="font-semibold text-brand-700 hover:underline">+0917 888 0722</a>, or{' '}
                <a href={`mailto:${CONTACT.email}`} className="font-semibold text-brand-700 hover:underline">{CONTACT.email}</a>.
              </p>
              <p className="mt-2">
                For retail orders, you can shop on our official online store{' '}
                <a href="https://eshome.ph/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">eshome.ph</a>.
              </p>
            </FaqItem>
            <FaqItem question="Is there a required minimum order to avail of your promos?">
              <p>None. You can avail of our promos whether it&rsquo;s a retail or wholesale purchase.</p>
            </FaqItem>
            <FaqItem question="Can I get a warranty on your promos?">
              <p>
                Products on promo, clearance, or sale are eligible for a 7-day replacement or return.
                If the item is out of stock, we will provide a replacement with a product of equivalent specifications.
              </p>
            </FaqItem>
            <FaqItem question="Until when can I avail of your promos?">
              <p>Our promos are valid until supplies last.</p>
            </FaqItem>
          </div>
        </section>

        {/* Project and Services */}
        <section aria-labelledby="faq-services">
          <h2 id="faq-services" className="text-lg font-extrabold tracking-tight text-zinc-900">Project and Services</h2>
          <div className="mt-3 rounded-3xl border border-zinc-200 bg-white px-5 sm:px-7">
            <FaqItem question="How can we contact you if we want to work with you on a lighting project?">
              <p>
                You may reach us through our{' '}
                <Link href="/contact" className="font-semibold text-brand-700 hover:underline">hotlines or email</Link>,
                and our project team will be glad to assist you.
              </p>
            </FaqItem>
            <FaqItem question="Do you have after-sales service?">
              <p>Yes, we offer full after-sales support, including maintenance assistance and warranty claims.</p>
              <p className="mt-2">
                <Link href="/warranty" className="font-semibold text-brand-700 hover:underline">View our warranty policy</Link>
              </p>
            </FaqItem>
          </div>
        </section>

        {/* Still need help? */}
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-8 text-center sm:px-10">
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900">Still have questions?</h2>
          <p className="mt-2 text-sm text-zinc-600">Our team is happy to help with your lighting needs</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition-colors hover:bg-brand-700"
            >
              Contact Us
            </Link>
            <Link
              href="/quote"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-800 transition-colors hover:border-brand-500 hover:text-brand-700"
            >
              Get a Free Quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
