'use client'

import { useState } from 'react'

const CLIENTS = [
  'AGK', 'Adidas', 'Alfa Glassparts', 'Amaia', 'Ansaldo Logistics Inc',
  'BG Comm', 'Bon Appetea', 'Bonchon', 'CRK - Clark International Airport',
  'Capitol Medical Center Inc', 'Davao Doctors Hospital', 'De La Salle University',
  'GMA', 'Hino', 'Honda', 'Hyssop Greatworks', 'Isuzu', 'J.P. Morgan',
  'Kidzoona', 'Lancaster New City - Cavite', 'Lechon Haus', 'Levis', 'Mang Inasal',
  'Micara Estates - Tanza', 'Monde Nissin', 'National Museum of the Philippines',
  'PLDT', 'Petron', 'Philippines 2019 30th Sea Games', 'Phoenix', 'Quantum',
  'Savemore', 'Seaoil', 'Southern Philippines Medical Center', 'Sun Life',
  'Tapa King', 'Urbanize', 'WFM', 'Yves Rocher'
]

function LogoRow({
  clients,
  reverse = false,
  onHover
}: {
  clients: string[]
  reverse?: boolean
  onHover: (name: string | null) => void
}) {
  const doubled = [...clients, ...clients]
  return (
    <div className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className={`flex w-max items-center gap-4 px-4 py-3 ${
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        } group-hover:[animation-play-state:paused]`}
      >
        {doubled.map((name, i) => (
          <div
            key={`${name}-${i}`}
            onMouseEnter={() => onHover(name)}
            onMouseLeave={() => onHover(null)}
            className="flex h-24 w-56 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-6 transition-all duration-300 hover:border-brand-400 hover:shadow-[0_8px_24px_rgba(15,23,42,0.14)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/clients/${name}.jpg`}
              alt={name}
              loading="lazy"
              className="max-h-16 w-auto max-w-full object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Clients() {
  const [active, setActive] = useState<string | null>(null)
  const mid = Math.ceil(CLIENTS.length / 2)
  const rowA = CLIENTS.slice(0, mid)
  const rowB = CLIENTS.slice(mid)

  return (
    <section className="relative border-y border-slate-200 bg-slate-50/70 py-14" aria-labelledby="clients-heading">
      <div className="mx-auto mb-10 max-w-[1280px] px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Our clients</p>
        <h2 id="clients-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Trusted by leading brands
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500 sm:text-base">
          From airports and hospitals to malls and universities — brands that rely on Ecoshift for their lighting.
        </p>
      </div>

      <div className="space-y-4">
        <LogoRow clients={rowA} onHover={setActive} />
        <LogoRow clients={rowB} reverse onHover={setActive} />
      </div>

      {/* Hover dialog — large client preview card */}
      <div
        aria-hidden={!active}
        className={`pointer-events-none fixed bottom-24 left-1/2 z-50 w-[min(440px,90vw)] -translate-x-1/2 transition-all duration-300 ${
          active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.25)]">
          <div className="flex h-56 items-center justify-center bg-white px-10">
            {active && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/clients/${active}.jpg`}
                alt={active}
                className="max-h-32 w-auto max-w-full object-contain"
              />
            )}
          </div>
          <div className="border-t border-slate-100 px-5 py-4 text-center">
            <p className="text-sm font-bold text-slate-900">{active}</p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-brand-700">
              Ecoshift client
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
