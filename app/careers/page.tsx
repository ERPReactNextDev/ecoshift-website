import type { Metadata } from 'next'
import { ArrowUpRight, Clock, Leaf, MapPin } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import Reveal from '@/components/Reveal'
import PageHero, { Glow } from '@/components/PageHero'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'
import { eyebrow, h2, btnGreen, btnAmber } from '@/lib/ui'
import { getCareerVacancies, type CareerVacancy } from '@/lib/careers'
import Link from 'next/link'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/careers',
  title: 'Careers | Ecoshift Corporation',
  description: 'Join the Ecoshift Corporation team. Explore open positions in sales, engineering, project coordination, and operations across our branches nationwide'
})
export const metadata: Metadata = {
  title: 'Careers',
  description: 'Join the Ecoshift Corporation team. Explore open positions in sales, engineering, project coordination, and operations across our branches nationwide',
  alternates: { canonical: `${siteUrl}/careers` },
  openGraph,
  twitter
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/(^|[\s/-])([a-z])/g, (_, separator: string, letter: string) =>
      `${separator}${letter.toUpperCase()}`
    )
}

export default async function CareersPage() {
  let positions: CareerVacancy[] = []
  let careersError = false

  try {
    const vacancies = await getCareerVacancies()
    positions = vacancies
      .filter(vacancy => vacancy.status.toLowerCase() === 'open')
      .sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }))
  } catch (error) {
    careersError = true
    console.error('[careers] Could not load vacancies:', error)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Careers' }]} path="/careers" />

      <PageHero
        variant="green"
        eyebrow="Careers at Ecoshift"
        title={<>Help us light the way to a <Glow light>greener future</Glow></>}
        description="We're always looking for talented people who share our commitment to sustainable energy"
        compact
      >
        <a href="#openings" className={btnAmber}>
          See open roles
        </a>
      </PageHero>

      {/* Openings */}
      <section id="openings" className="mt-12 scroll-mt-24 sm:mt-16" aria-labelledby="openings-heading">
        <Reveal>
          <p className={eyebrow}>Open positions</p>
          <h2 id="openings-heading" className={h2}>Find your role</h2>
        </Reveal>
        {careersError ? (
          <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700" role="alert">
            Career openings could not be loaded right now. Please try again later.
          </div>
        ) : positions.length > 0 ? (
        <ul className="mt-8 space-y-4">
          {positions.map((pos, i) => (
            <li key={pos.id || pos.title}>
              <Reveal delay={i * 60}>
                <div className="group rounded-3xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-zinc-900">{toTitleCase(pos.title)}</h3>
                      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
                        {pos.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />{toTitleCase(pos.location)}</span>}
                        {pos.jobType && <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />{toTitleCase(pos.jobType)}</span>}
                      </p>
                    </div>
                    <Link
                      href={`/careers/apply/${encodeURIComponent(pos.id)}`}
                      className={`${btnGreen} min-h-11 px-5`}
                    >
                      Apply Now <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                  {pos.qualifications.length > 0 && (
                    <ul className="mt-5 max-w-3xl space-y-2">
                      {pos.qualifications.map((qualification, qualificationIndex) => (
                        <li key={`${pos.id}-qualification-${qualificationIndex}`} className="flex gap-2 text-sm leading-relaxed text-zinc-600">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                          <span>{toTitleCase(qualification)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 py-12 text-center">
            <h3 className="text-lg font-bold text-zinc-900">No open positions right now</h3>
            <p className="mt-2 text-sm text-zinc-600">Send us a general application and we will keep your information for future openings.</p>
          </div>
        )}
      </section>

      {/* General application */}
      <section className="mt-16 sm:mt-24" aria-labelledby="general-app">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-600 px-6 py-12 text-center sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-[36rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300/25 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <Leaf className="mx-auto h-8 w-8 text-emerald-200" aria-hidden="true" />
              <h2 id="general-app" className="mt-3 text-3xl font-extrabold tracking-tight text-white">Don&rsquo;t see the right role?</h2>
              <p className="mt-3 text-brand-50">Send us your resume and we&rsquo;ll reach out when a matching position opens</p>
              <a
                href="mailto:careers@ecoshift.com?subject=General%20Application"
                className={`${btnAmber} mt-7`}
              >
                Send Your Resume
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}