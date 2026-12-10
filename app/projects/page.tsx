import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, MapPin } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'
import Reveal from '@/components/Reveal'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'
import { btnAmber, btnGhostDark, panelGreen } from '@/lib/ui'
import { getProjects } from '@/lib/projects'

const siteUrl = SITE_URL

const projectsDescription =
  'Explore our portfolio of energy-efficient lighting projects across commercial, industrial, retail, healthcare, and institutional sectors in the Philippines'

const { openGraph, twitter } = buildSocialMeta({
  path: '/projects',
  title: 'Projects | Ecoshift Corporation',
  description: projectsDescription
})

export const metadata: Metadata = {
  title: 'Projects',
  description: projectsDescription,
  alternates: { canonical: `${siteUrl}/projects` },
  openGraph,
  twitter
}

export const revalidate = 60

export default async function ProjectsPage() {
  let projects: Awaited<ReturnType<typeof getProjects>> = []
  let projectsError = false

  try {
    projects = await getProjects()
  } catch (error) {
    projectsError = true
    console.error('[projects] Could not load projects:', error)
  }

  const featured = projects.find(p => p.isFeatured) || projects[0]
  const rest = projects.filter(p => p.id !== featured?.id)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Projects' }]} path="/projects" />

      {projectsError ? (
        <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700" role="alert">
          Projects could not be loaded right now. Please try again later.
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 py-14 text-center text-zinc-500">
          <p className="text-sm">Projects will appear here once configured</p>
        </div>
      ) : (
        <>
          <section className="mt-5 grid gap-5 lg:grid-cols-2" aria-label="Portfolio introduction and featured project">
            <Reveal className="h-full">
              <div className="h-full border border-brand-600 bg-brand-600 p-8 text-white sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-100">Our portfolio</p>
                <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                  Projects that cut energy and light up lives
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                  A selection of lighting and electrical projects we&rsquo;ve delivered for clients across the Philippines
                </p>
              </div>
            </Reveal>
            {featured && (
              <Reveal delay={100} className="h-full">
                <div className="h-full border border-zinc-200 bg-zinc-50 p-8 text-zinc-900 sm:p-10">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
                    Featured project · {featured.category}
                  </p>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-3xl">
                    {featured.title}
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 sm:text-base">{featured.description}</p>
                  <p className="mt-5 text-sm font-medium text-zinc-500">{featured.client}</p>
                </div>
              </Reveal>
            )}
          </section>

          {/* Grid */}
          <section className="mt-8" aria-label="More projects">
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((project, i) => (
                <li key={project.id}>
                  <Reveal delay={(i % 3) * 80} className="h-full">
                    <article className="group h-full rounded-3xl border border-zinc-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10 sm:p-6">
                      {project.imageUrl && (
                        <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-2xl">
                          <Image
                            src={project.imageUrl}
                            alt={project.title}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                      <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{project.category}</span>
                      <h3 className="mt-3 text-lg font-bold leading-snug text-zinc-900">{project.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500"><MapPin className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />{project.client}</p>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-600">{project.description}</p>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {/* CTA */}
      <section className="mt-16 sm:mt-24" aria-labelledby="projects-cta">
        <Reveal>
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-5 py-10 text-center sm:px-10 sm:py-14">
            <div className="mx-auto max-w-2xl">
              <h2 id="projects-cta" className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
                Have a project in <span className="italic text-brand-700">mind</span>?
              </h2>
              <p className="mt-3 text-zinc-600">From Dialux design to installation, our team can take it from the first idea to switch-on</p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/quote" className={btnAmber}>Get a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                <Link href="/contact" className={btnGhostDark}>Contact Us</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
