import type { Metadata } from 'next'
import { ArrowUpRight, Clock, MapPin, Sprout, Sun, Users, type LucideIcon } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHeader from '@/components/Pageheader'
import { btnPrimary, btnWhite, card, cardHover, ctaBlock, eyebrow, h2, pageWrap } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
export const metadata: Metadata = {
  title: 'Careers',
  description: 'Join the Ecoshift Corporation team. Explore open positions in sales, engineering, project coordination, and operations across our branches nationwide.',
  alternates: { canonical: `${siteUrl}/careers` }
}

const positions = [
  { title: 'Sales Engineer', location: 'Mandaluyong City, Metro Manila', type: 'Full-time', description: 'Drive B2B sales of our energy-efficient lighting products. Requires strong technical aptitude and client relationship skills.' },
  { title: 'Lighting Design Specialist', location: 'Mandaue City, Cebu', type: 'Full-time', description: 'Create lighting layouts and specifications for commercial projects. Proficiency in Dialux or similar tools is a plus.' },
  { title: 'Project Coordinator', location: 'Davao City, Davao', type: 'Full-time', description: 'Coordinate delivery schedules, vendor logistics, and client communications for installation projects.' },
  { title: 'Warehouse Associate', location: 'Pasig City, Metro Manila', type: 'Full-time', description: 'Manage inventory, process orders, and ensure accurate fulfillment of product shipments.' }
]

const perks: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Sun, title: 'Work that matters', text: 'Help businesses and communities switch to efficient LED and solar lighting.' },
  { Icon: Users, title: 'A nationwide team', text: 'Join colleagues across Luzon, Visayas, and Mindanao.' },
  { Icon: Sprout, title: 'Room to grow', text: 'Learn lighting design, project management, and installation with experts.' }
]

export default function CareersPage() {
  return (
    <div className={pageWrap}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Careers' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Careers at Ecoshift"
          title="Build your career in sustainable lighting"
          description="We are always looking for talented people who share our commitment to energy-efficient lighting."
        >
          <a href="#openings" className={btnPrimary}>See open roles</a>
        </PageHeader>
      </div>

      {/* Perks */}
      <section className="mt-16 lg:mt-20" aria-labelledby="why-join">
        <p className={eyebrow}>Why join us</p>
        <h2 id="why-join" className={h2}>Built on purpose and people</h2>
        <ul className="mt-10 grid gap-8 sm:grid-cols-3">
          {perks.map(({ Icon, title, text }) => (
            <li key={title}>
              <Icon className="h-6 w-6 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5a7060]">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Openings */}
      <section id="openings" className="mt-20 scroll-mt-28 lg:mt-24" aria-labelledby="openings-heading">
        <p className={eyebrow}>Open positions</p>
        <h2 id="openings-heading" className={h2}>Find your role</h2>
        <ul className="mt-10 space-y-4">
          {positions.map(pos => (
            <li key={pos.title}>
              <div className={`${card} ${cardHover} p-6 sm:p-7`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-ink">{pos.title}</h3>
                    <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#5a7060]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-[#5a7060]" strokeWidth={1.5} aria-hidden="true" />{pos.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-[#5a7060]" strokeWidth={1.5} aria-hidden="true" />{pos.type}
                      </span>
                    </p>
                  </div>
                  {/* TODO: confirm the careers email domain (ecoshift.com vs ecoshiftcorp.com) */}
                  <a
                    href={`mailto:careers@ecoshift.com?subject=${encodeURIComponent(`Application: ${pos.title}`)}`}
                    className={btnPrimary}
                  >
                    Apply via email <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#5a7060]">{pos.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* General application */}
      <section className="mt-20 lg:mt-24" aria-labelledby="general-app">
        <div className={ctaBlock}>
          <h2 id="general-app" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Don&rsquo;t see the right role?</h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/85">
            Send us your resume and we will reach out when a matching position opens.
          </p>
          <a href="mailto:careers@ecoshift.com?subject=General%20Application" className={`${btnWhite} mt-7`}>
            Send your resume
          </a>
        </div>
      </section>
    </div>
  )
}