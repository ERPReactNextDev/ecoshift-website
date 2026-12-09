import Link from 'next/link'
import { Lamp, LampCeiling, LampDesk, Lightbulb, RectangleHorizontal, Siren, SunMedium, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const CATEGORIES: { label: string; href: string; icon: LucideIcon; solar?: boolean }[] = [
  { label: 'LED Bulbs', href: '/products?category=led-bulbs', icon: Lightbulb },
  { label: 'Downlights', href: '/products?category=downlights', icon: LampCeiling },
  { label: 'Panel Lights', href: '/products?category=panel-lights', icon: RectangleHorizontal },
  { label: 'Track Lights', href: '/products?category=track-lights', icon: Lamp },
  { label: 'Solar Streetlights', href: '/products?category=solar-streetlights', icon: SunMedium, solar: true },
  { label: 'Solar Floodlights', href: '/products?category=solar-floodlights', icon: LampDesk, solar: true },
  { label: 'Emergency Lights', href: '/products?category=emergency-lights', icon: Siren },
  { label: 'Power Supply', href: '/products?category=power-supply', icon: Zap }
]

export default function ProductCategories() {
  return (
    <nav aria-label="Product categories" className="mx-auto max-w-[1280px] px-4 pb-6 pt-8 sm:px-6 lg:px-8">
      <ul className="flex justify-between gap-5 overflow-x-auto pb-2">
        {CATEGORIES.map(({ label, href, icon: Icon, solar }) => (
          <li key={label} className="shrink-0">
            <Link href={href} className="group flex w-[100px] flex-col items-center gap-2 text-center">
              <span
                className={`flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 transition-transform group-hover:scale-105 ${
                  solar
                    ? 'border-[#fbbf24] bg-gradient-to-b from-[#fffbeb] to-[#fde68a] text-[#92400e]'
                    : 'border-[#86efac] bg-gradient-to-b from-white to-[#dcfce7] text-[#17803d]'
                }`}
              >
                <Icon className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[13px] font-medium leading-tight text-[#052e16]">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}