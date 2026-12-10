import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock, MapPin } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import ApplicationForm from '@/components/careers/ApplicationForm'
import { getCareerVacancies } from '@/lib/careers'
import { SITE_URL } from '@/lib/site'
import { eyebrow, h2 } from '@/lib/ui'

export const metadata: Metadata = {
  title: 'Apply for a Position',
  description: 'Submit your application to join the Ecoshift Corporation team.',
  alternates: { canonical: `${SITE_URL}/careers` },
  robots: { index: false, follow: false }
}

export const revalidate = 300 // Cache for 5 minutes

function toTitleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/(^|[\s/-])([a-z])/g, (_, separator: string, letter: string) =>
      `${separator}${letter.toUpperCase()}`
    )
}

export default async function CareerApplicationPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const vacancies = await getCareerVacancies()
  const position = vacancies.find(
    vacancy => vacancy.id === id && vacancy.status.toLowerCase() === 'open'
  )

  if (!position) notFound()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Home', href: '/' },
        { label: 'Careers', href: '/careers' },
        { label: 'Apply' }
      ]} path={`/careers/apply/${id}`} />

      <Link
        href="/careers#openings"
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to open positions
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.82fr)] lg:gap-12">
        <section aria-labelledby="position-title" className="lg:sticky lg:top-28">
          <p className={eyebrow}>Career Opportunity</p>
          <h1 id="position-title" className={`${h2} mt-2`}>
            {toTitleCase(position.title)}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600">
            {position.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />
                {toTitleCase(position.location)}
              </span>
            )}
            {position.jobType && (
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />
                {toTitleCase(position.jobType)}
              </span>
            )}
            {position.category && (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {toTitleCase(position.category)}
              </span>
            )}
          </div>

          {position.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-zinc-600">
              {position.description}
            </p>
          )}

          <h2 className="mt-8 text-xl font-bold text-zinc-900">Job Qualifications</h2>
          {position.qualifications.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {position.qualifications.map((qualification, index) => (
                <li key={`${position.id}-qualification-${index}`} className="flex gap-3 text-sm leading-relaxed text-zinc-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                  <span>{toTitleCase(qualification)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-zinc-600">See the application form to share your experience and qualifications.</p>
          )}
        </section>

        <section aria-labelledby="application-heading" className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
          <p className={eyebrow}>Your Next Step</p>
          <h2 id="application-heading" className={`${h2} mt-2`}>Apply for this position</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Complete the form and upload your resume. Required fields are marked.
          </p>
          <ApplicationForm positionId={position.id} positionTitle={position.title} />
        </section>
      </div>
    </div>
  )
}
