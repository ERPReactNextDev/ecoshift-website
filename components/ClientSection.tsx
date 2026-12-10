'use client'

import { useState, useEffect, useRef } from 'react'
import Reveal from '@/components/Reveal'
import { eyebrow, h2 } from '@/lib/ui'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'

interface Client {
  id: string
  name: string
  logo: string
  project: string | null
  website: string | null
}

function ClientLogo({ name, logo, project }: { name: string; logo: string; project: string | null }) {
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

const SLIDE_SIZE = 6

export default function ClientsSection() {
  const plugin = useRef<ReturnType<typeof Autoplay>>(Autoplay({ delay: 3000, stopOnInteraction: false }))
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchClients() {
      try {
        const res = await fetch('/api/clients')
        const data = await res.json()
        setClients(data.clients || [])
      } catch (error) {
        console.error('[ClientSection] Failed to fetch clients:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchClients()
  }, [])

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="clients-heading">
        <Reveal>
          <div className="text-center">
            <p className={eyebrow}>Our clients</p>
            <h2 id="clients-heading" className={`${h2} mx-auto`}>Trusted by leading companies</h2>
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-3xl bg-zinc-200" />
          ))}
        </div>
      </section>
    )
  }

  if (clients.length === 0) return null

  // Split clients into slides of 6
  const slides: Client[][] = []
  for (let i = 0; i < clients.length; i += SLIDE_SIZE) {
    slides.push(clients.slice(i, i + SLIDE_SIZE))
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8" aria-labelledby="clients-heading">
      <Reveal>
        <div className="text-center">
          <p className={eyebrow}>Our clients</p>
          <h2 id="clients-heading" className={`${h2} mx-auto`}>Trusted by leading companies</h2>
        </div>
      </Reveal>

      <div className="mt-8">
        <Carousel
          opts={{ align: 'start', loop: true }}
          plugins={[plugin.current]}
          className="w-full"
        >
          <CarouselContent>
            {slides.map((slide, slideIndex) => (
              <CarouselItem key={slideIndex}>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
                  {slide.map((c) => (
                    <div key={c.id} className="group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-zinc-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-900/10">
                      <ClientLogo name={c.name} logo={c.logo} project={c.project} />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-900/95 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <p className="px-4 text-center text-sm font-bold text-white">{c.name}</p>
                        {c.project && (
                          <p className="mt-1 px-4 text-center text-xs text-white/80">{c.project}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="-left-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 sm:-left-5" />
          <CarouselNext className="-right-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 sm:-right-5" />
        </Carousel>
      </div>
    </section>
  )
}