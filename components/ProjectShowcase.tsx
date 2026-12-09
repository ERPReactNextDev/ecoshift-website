import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

const PROJECTS = [
  {
    src: '/projects/1-PNCC.png',
    alt: 'PNCC project site',
    title: 'PNCC',
    tag: 'Infrastructure lighting',
    span: 'col-span-2 row-span-2'
  },
  {
    src: '/projects/2-LANDBANK.png',
    alt: 'Landbank project site',
    title: 'Landbank',
    tag: 'Commercial lighting',
    span: ''
  },
  {
    src: '/projects/3-CLARK-TAXIWAY.jpg',
    alt: 'Clark taxiway lighting',
    title: 'Clark Taxiway',
    tag: 'Taxiway & apron lighting',
    span: 'row-span-2'
  },
  {
    src: '/projects/4-CLARK-INTERNATIONAL-AIRPORT-1.jpg',
    alt: 'Clark International Airport terminal',
    title: 'Clark International Airport',
    tag: 'Terminal lighting',
    span: ''
  },
  {
    src: '/projects/5-CLARK-INTERNATIONAL-AIRPORT-2.jpg',
    alt: 'Clark International Airport apron',
    title: 'Clark International Airport',
    tag: 'Apron & airfield lighting',
    span: ''
  },
  {
    src: '/projects/6-CLARK-INTERNATIONAL-AIRPORT.png',
    alt: 'Clark International Airport lighting project',
    title: 'Clark International Airport',
    tag: 'Airport-wide LED lighting',
    span: ''
  },
  {
    src: '/projects/7-CLARK-INTERNATIONAL-AIRPORT.jpg',
    alt: 'Clark International Airport airfield',
    title: 'Clark International Airport',
    tag: 'Perimeter & flood lighting',
    span: ''
  },
  {
    src: '/projects/8-LANCASTER-NEW-CITY.png',
    alt: 'Lancaster New City project',
    title: 'Lancaster New City',
    tag: 'Subdivision & street lighting',
    span: ''
  }
]

export default function ProjectShowcase() {
  return (
    <section id="project-showcase" className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8" aria-labelledby="projects-heading">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Our work</p>
          <h2 id="projects-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured projects
          </h2>
        </div>
        <Link
          href="/projects"
          className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800 sm:inline-flex"
        >
          View all projects
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:auto-rows-[190px] lg:auto-rows-[210px]">
        {PROJECTS.map((p) => (
          <li key={p.src} className={`${p.span} min-h-[180px]`}>
            <Link
              href="/projects"
              className="group relative block h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm transition-all duration-300 hover:shadow-[0_12px_32px_rgba(15,23,42,0.14)]"
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover saturate-[1.06] contrast-[1.03] transition-transform duration-500 group-hover:scale-[1.05]"
              />

              {/* Hover overlay — title slides up */}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/25 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:p-5">
                <span className="mb-2 inline-flex w-fit translate-y-3 items-center rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md transition-transform duration-300 group-hover:translate-y-0">
                  {p.tag}
                </span>
                <div className="flex items-end justify-between gap-2">
                  <h3 className="translate-y-3 text-base font-bold leading-tight text-white drop-shadow-sm transition-transform duration-300 group-hover:translate-y-0 sm:text-lg">
                    {p.title}
                  </h3>
                  <span className="flex h-8 w-8 translate-y-3 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
