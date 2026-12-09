import type { Metadata } from 'next'
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import { regions, allBranches, mapsUrl, CONTACT, type BranchKind } from '@/lib/branches'
import { card, cardHover, eyebrow, h2, pageWrap, textLink } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
export const metadata: Metadata = {
  title: 'Branches',
  description: 'Find an Ecoshift Corporation branch near you, with offices and warehouses across Luzon, Visayas, and Mindanao.',
  alternates: { canonical: `${siteUrl}/branches` }
}

const kindLabel: Record<BranchKind, string> = { office: 'Head office', warehouse: 'Warehouse', branch: 'Branch' }

export default function BranchesPage() {
  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Branches' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Nationwide reach"
          title={`${allBranches.length} locations across the Philippines`}
          description="Visit any branch for product inquiries, quote requests, and technical support on our LED and solar lighting."
        />
      </div>

      <div className="mt-14 space-y-16 lg:mt-16">
        {regions.map(region => (
          <section key={region.name} aria-labelledby={`region-${region.name}`}>
            <p className={eyebrow}>{region.tagline}</p>
            <h2 id={`region-${region.name}`} className={h2}>{region.name}</h2>
            <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {region.branches.map(b => (
                <li key={b.name} className="h-full">
                  <div className={`${card} ${cardHover} flex h-full flex-col p-6 sm:p-7`}>
                    <p className={eyebrow}>{kindLabel[b.kind]}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">{b.name}</h3>
                    <ul className="mt-5 space-y-3 text-sm text-[#5a7060]">
                      <li className="flex gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                        {b.address}
                      </li>
                      <li className="flex gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                        {CONTACT.hours}
                      </li>
                    </ul>
                    <a
                      href={mapsUrl(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${textLink} mt-auto pt-6`}
                    >
                      Open in Google Maps <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Contact strip */}
      <section className="mt-20 lg:mt-24" aria-labelledby="reach-us">
        <div className="border border-[#d1d9d4] bg-[#f4f7f5] px-6 py-10 sm:px-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className={eyebrow}>Can&rsquo;t visit?</p>
              <h2 id="reach-us" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Reach us directly</h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-[#5a7060]">
                Our team will route your inquiry to the branch nearest your project.
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              <li>
                <a href={`mailto:${CONTACT.email}`} className={`${card} ${cardHover} flex items-center gap-3 p-4`}>
                  <Mail className="h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 break-words text-sm font-medium text-ink">{CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a href={CONTACT.phoneHref} className={`${card} ${cardHover} flex items-center gap-3 p-4`}>
                  <Phone className="h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-sm font-medium text-ink">{CONTACT.phone}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}