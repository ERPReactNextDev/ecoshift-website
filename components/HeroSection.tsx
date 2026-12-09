'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Leaf } from 'lucide-react'
import { btnOutlineWhite, btnPrimary } from '@/lib/home-ui'

const slides = [
  {
    image: '/banner/peace-and-order.jpg',
    tag: 'Peace and Order',
    title: 'Safe streets start with light',
    text: 'LED street and area lighting that helps communities stay secure after dark'
  },
  {
    image: '/banner/disaster-risk.jpg',
    tag: 'Disaster and Risk Management',
    title: 'Light that keeps going when the power doesn’t',
    text: 'Solar-powered systems for evacuation centers, warehouses, and critical facilities'
  },
  {
    image: '/banner/education.jpg',
    tag: 'Education',
    title: 'A brighter room makes a brighter mind',
    text: 'Energy-efficient lighting for classrooms, libraries, and school grounds'
  },
  {
    image: '/banner/health-nutrition.jpg',
    tag: 'Health & Nutrition',
    title: 'Clear light for careful hands',
    text: 'Reliable illumination for hospitals, health centers, and nutrition programs'
  }
]

const DURATION = 6000

export default function HeroSection() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), DURATION)
    return () => clearInterval(id)
  }, [paused])

  const goTo = (i: number) => setIndex(i)

  const slide = slides[index]

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate -mt-24 h-[70vh] w-full overflow-hidden bg-[#071a0e] sm:h-[80vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Deck-style slide navigator */}
      <div className="absolute left-4 top-1/2 z-20 flex -translate-y-1/2 flex-col sm:left-8">
        {slides.map((s, i) => (
          <button
            key={s.image}
            type="button"
            aria-label={`Go to slide ${i + 1}: ${s.tag}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            className={`group relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border transition-all duration-300 sm:h-20 sm:w-14 ${
              i === index
                ? '-translate-x-1 scale-105 border-white opacity-100 shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
                : i < index
                  ? '-translate-x-3 border-white/20 opacity-40 group-hover:translate-x-0 group-hover:opacity-80'
                  : '-translate-x-6 border-white/20 opacity-30 group-hover:translate-x-0 group-hover:opacity-70'
            } ${i > 0 ? '-mt-8' : ''}`}
          >
            <Image
              src={s.image}
              alt=""
              fill
              sizes="56px"
              className="object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden="true" />
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white/90">
              {i + 1}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={slide.image}
          className="absolute inset-0"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
        >
          <Image
            src={slide.image}
            alt={slide.tag}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071a0e]/90 via-[#071a0e]/55 to-transparent" aria-hidden="true" />

          <div className="relative mx-auto flex h-full w-full max-w-[1280px] items-center justify-end px-4 pl-16 sm:px-6 sm:pl-6 lg:px-8">
            {(() => {
              const TitleTag = index === 0 ? 'h1' : 'h2'
              return (
                <div className="w-full max-w-xl text-right">
                  <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-brand-400">
                    <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                    {slide.tag}
                  </p>
                  <TitleTag
                    id={index === 0 ? 'hero-heading' : undefined}
                    className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl"
                  >
                    {slide.title}
                  </TitleTag>
                  <p className="mt-5 text-base leading-relaxed text-white/75 sm:text-lg">
                    {slide.text}
                  </p>
                  <div className="mt-8 flex flex-col items-end justify-end gap-3 sm:flex-row">
                    <Link
                      href="/products"
                      className={`${btnPrimary} rounded-full shadow-lg shadow-black/30`}
                    >
                      Browse products
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/quote"
                      className={`${btnOutlineWhite} rounded-full border-white/60 shadow-lg shadow-black/30`}
                    >
                      Request a quote
                    </Link>
                  </div>
                </div>
              )
            })()}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
