import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import Reveal from '@/components/Reveal'
import PageHero, { Glow } from '@/components/PageHero'
import { regions, allBranches, mapsUrl, mapsEmbedUrl, CONTACT, type BranchKind } from '@/lib/branches'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'
import { eyebrow, h2, panelGreen } from '@/lib/ui'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/branches',
  title: 'Branches | Ecoshift Corporation',
  description: 'Find an Ecoshift Corporation branch near you, with offices and warehouses across Luzon, Visayas, and Mindanao'
})
export const metadata: Metadata = {
  title: 'Branches',
  description: 'Find an Ecoshift Corporation branch near you, with offices and warehouses across Luzon, Visayas, and Mindanao',
  alternates: { canonical: `${siteUrl}/branches` },
  openGraph,
  twitter
}

export const revalidate = 3600 // Static page - cache for 1 hour

const kindLabel: Record<BranchKind, string> = { office: 'Head office', warehouse: 'Warehouse', branch: 'Branch' }

export default function BranchesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Branches' }]} path="/branches" />

      <PageHero
        variant="light"
        eyebrow="Nationwide reach"
        title={<>{allBranches.length} locations, <Glow>one standard</Glow> of service</>}
        description="Visit any branch for product inquiries, quote requests, and technical support on our LED and solar lighting"
        compact
        showDecorativeRings={false}
      />

      <div className="mt-12 space-y-14 sm:mt-16">
        {regions.map(region => (
          <section key={region.name} aria-labelledby={`region-${region.name}`}>
            <Reveal>
              <p className={eyebrow}>{region.tagline}</p>
              <h2 id={`region-${region.name}`} className={h2}>{region.name}</h2>
            </Reveal>
            <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {region.branches.map((b, i) => {
                return (
                  <li key={b.name}>
                    <Reveal delay={i * 80} className="h-full">
                      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10">
                        <div className="aspect-[16/9] overflow-hidden bg-zinc-100">
                          <iframe
                            src={mapsEmbedUrl(b)}
                            title={`Map for ${b.name}`}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                            className="h-full w-full border-0"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-6 sm:p-7">
                          <div>
                            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-brand-700">{kindLabel[b.kind]}</span>
                            <h3 className="mt-2 text-lg font-bold leading-snug text-zinc-900">{b.name}</h3>
                          </div>
                          <p className="mt-4 text-sm leading-relaxed text-zinc-600">{b.address}</p>
                          <p className="mt-2 text-sm text-zinc-500">{CONTACT.hours}</p>
                          <a
                            href={mapsUrl(b)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-flex min-h-10 items-center text-sm font-bold text-brand-700 hover:underline"
                          >
                            Open in Google Maps
                          </a>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Contact strip */}
      <section className="mt-16 sm:mt-24" aria-labelledby="reach-us">
        <Reveal>
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-5 py-10 sm:px-10 sm:py-12 lg:px-14">
            <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Can&rsquo;t visit?</p>
                <h2 id="reach-us" className="mt-2 text-3xl font-extrabold tracking-tight text-brand-900">Reach us directly</h2>
                <p className="mt-3 max-w-md text-zinc-600">Our team will route your inquiry to the branch nearest your project</p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="block rounded-2xl border border-brand-100 bg-white p-4 transition-colors hover:border-brand-300">
                    <span className="block text-xs font-bold uppercase tracking-wide text-zinc-500">Email</span>
                    <span className="mt-1 block min-w-0 break-words text-sm font-semibold text-brand-900">{CONTACT.email}</span>
                  </a>
                </li>
                <li className="rounded-2xl border border-brand-100 bg-white p-4 transition-colors hover:border-brand-300">
                  <span className="block text-xs font-bold uppercase tracking-wide text-zinc-500">Phone</span>
                  <a href={CONTACT.landlineHref} className="mt-1 block text-sm font-semibold text-brand-900 hover:underline">{CONTACT.landline}</a>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-wide text-zinc-500">Mobile</span>
                  <span className="mt-0.5 flex flex-col">
                    {CONTACT.mobiles.map(m => (
                      <a key={m.href} href={m.href} className="text-sm font-semibold text-brand-900 hover:underline">{m.label}</a>
                    ))}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
