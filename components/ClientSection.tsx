'use client'

import { useState } from 'react'
import Reveal from '@/components/Reveal'
import { eyebrow, h2 } from '@/lib/ui'

const clients = [
  { name: 'Sun Life', logo: '/clients/sunlife.png' },
  { name: 'PLDT', logo: '/clients/pldt-corporate.png' },
  { name: 'GMA Network', logo: '/clients/gma.svg' },
  { name: 'Clark International Airport', logo: '/clients/clark.svg' },
  { name: 'J.P. Morgan', logo: '/clients/jpmorgan.svg' }
]

function ClientLogo({ name, logo }: { name: string; logo: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo}
      alt={name}
      loading="lazy"
      onError={() => {
        console.error(`[clients] Failed to load logo for ${name}: ${logo}`)
        setFailed(true)
      }}
      className="h-full max-h-24 w-full max-w-60 object-contain transition-transform duration-300 group-hover:scale-[1.03]"
    />
  )
}

export default function ClientsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="clients-heading">
      <Reveal>
        <div className="text-center">
          <p className={eyebrow}>Our clients</p>
          <h2 id="clients-heading" className={`${h2} mx-auto`}>Trusted by leading companies</h2>
        </div>
      </Reveal>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {clients.map((c, i) => (
          <li key={c.name}>
            <Reveal delay={(i % 5) * 60} className="h-full">
              <div className="group flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-zinc-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10">
                <ClientLogo name={c.name} logo={c.logo} />
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}