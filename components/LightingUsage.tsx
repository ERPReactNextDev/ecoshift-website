import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'

const USAGE = [
  {
    eyebrow: 'Indoor',
    title: 'Lighting for every room inside',
    description:
      'From warm, dimmable LEDs for the home to bright, even panel lights for the workplace — indoor fixtures that make every space comfortable and productive.',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80',
    imageAlt: 'Bright modern living room with indoor lighting',
    points: [
      'Homes, condos & apartments — warm LEDs for living areas and bedrooms',
      'Offices & commercial spaces — panel and troffer lights for even workspaces',
      'Hotels, restaurants & retail — track and accent lighting for ambiance'
    ],
    cta: 'Explore indoor lighting',
    href: '/products?category=led'
  },
  {
    eyebrow: 'Outdoor',
    title: 'Built for streets, yards & open spaces',
    description:
      'Weatherproof fixtures designed for roads, parking lots, gardens, and compounds — reliable illumination that keeps working rain or shine.',
    image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80',
    imageAlt: 'City street illuminated at night',
    points: [
      'Street & area lighting — solar and LED streetlights for roads and subdivisions',
      'Security & floodlights — motion-sensor fixtures for lots, yards, and checkpoints',
      'IP65+ weatherproof ratings — built for rain, dust, and heat'
    ],
    cta: 'Explore outdoor lighting',
    href: '/products?category=solar'
  }
]

export default function LightingUsage() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8" aria-labelledby="lighting-usage-heading">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Where our lights work</p>
        <h2 id="lighting-usage-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Indoor &amp; outdoor lighting
        </h2>
        <p className="mt-3 max-w-2xl text-base text-slate-500">
          The right fixture for the right space — here's how Ecoshift lighting is used inside the home and out in the open.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {USAGE.map((u) => (
          <article key={u.eyebrow} className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={u.image}
                alt={u.imageAlt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-800 backdrop-blur">
                {u.eyebrow}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <h3 className="text-xl font-bold tracking-tight text-slate-900">{u.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">{u.description}</p>

              <ul className="mt-5 space-y-2.5">
                {u.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                href={u.href}
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800"
              >
                {u.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
