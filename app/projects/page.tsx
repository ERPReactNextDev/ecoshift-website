import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartPulse,
  Hotel,
  MapPin,
  Store,
  Warehouse,
  type LucideIcon
} from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import Reveal from '@/components/Reveal'
import PageHeader from '@/components/Pageheader'
import { btnOutlineWhite, btnWhite, card, cardHover, eyebrow } from '@/lib/home-ui'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'
export const metadata: Metadata = {
  title: 'Projects',
  description: 'Explore our portfolio of energy-efficient lighting projects across commercial, industrial, retail, healthcare, and institutional sectors in the Philippines.',
  alternates: { canonical: `${siteUrl}/projects` }
}

const projects: { title: string; client: string; category: string; description: string; Icon: LucideIcon }[] = [
  { title: 'Corporate Office LED Retrofit', client: 'Confidential — BGC, Taguig', category: 'Commercial Lighting', description: 'Full LED retrofit of a 15-floor corporate office, reducing energy consumption by 62%.', Icon: Building2 },
  { title: 'Warehouse Lighting Upgrade', client: 'Industrial — Calamba, Laguna', category: 'Industrial Lighting', description: 'High-bay LED installation across a 10,000 sqm logistics warehouse.', Icon: Warehouse },
  { title: 'Retail Store Rollout', client: 'Retail Chain — Nationwide', category: 'Retail Lighting', description: 'Standardized lighting design and supply for 25 retail branches nationwide.', Icon: Store },
  { title: 'Hospital Corridor Lighting', client: 'Healthcare — Quezon City', category: 'Healthcare Lighting', description: 'Energy-efficient, low-glare lighting for patient corridors and common areas.', Icon: HeartPulse },
  { title: 'School Campus Modernization', client: 'Education — Manila', category: 'Institutional Lighting', description: 'Classroom and outdoor lighting upgrade with smart controls.', Icon: GraduationCap },
  { title: 'Hotel Lobby & Facade', client: 'Hospitality — Cebu', category: 'Architectural Lighting', description: 'Decorative and functional lighting for hotel lobby, facade, and landscaped areas.', Icon: Hotel }
]

export default function ProjectsPage() {
  const [lead, ...rest] = projects

  return (
    <div className="w-full px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-24">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Projects' }]} />

      <div className="mt-10 lg:mt-14">
        <PageHeader
          eyebrow="Our portfolio"
          title="Lighting projects across the Philippines"
          description="A selection of lighting and electrical projects we have delivered for commercial, industrial, healthcare, and institutional clients."
        />
      </div>

      {/* Highlighted project */}
      <section className="mt-12 lg:mt-16" aria-label="Highlighted project">
        <Reveal>
          <div className="bg-brand-600 p-8 text-white sm:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-white/80">
              Featured project · {lead.category}
            </p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{lead.title}</h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{lead.description}</p>
            <p className="mt-5 inline-flex items-center gap-1.5 text-sm text-white/85">
              <MapPin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {lead.client}
            </p>
          </div>
        </Reveal>
      </section>

      {/* Grid */}
      <section className="mt-6" aria-label="More projects">
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(({ Icon, title, client, category, description }) => (
            <li key={title} className="h-full">
              <article className={`${card} ${cardHover} flex h-full flex-col p-6`}>
                <Icon className="h-6 w-6 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                <p className={`${eyebrow} mt-5`}>{category}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5a7060]">{description}</p>
                <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm text-[#5a7060]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#5a7060]" strokeWidth={1.5} aria-hidden="true" />
                  {client}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="mt-20 lg:mt-24" aria-labelledby="projects-cta">
        <div className="bg-brand-600 px-6 py-12 text-center sm:px-12 sm:py-14">
          <h2 id="projects-cta" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Have a project in mind?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/85">
            From Dialux design to installation, our team can take it from first idea to switch-on.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/quote" className={btnWhite}>
              Request a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className={btnOutlineWhite}>Contact us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}