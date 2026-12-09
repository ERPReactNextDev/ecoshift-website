import type { ReactNode } from 'react'
import { eyebrow } from '@/lib/home-ui'

type Props = {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  /** Buttons / links rendered under the description */
  children?: ReactNode
}

/**
 * Plain page header for inner pages. Replaces PageHero (glow, dotted grid, floating icons).
 * Sits inside the page's own max-w container.
 */
export default function PageHeader({ eyebrow: label, title, description, children }: Props) {
  return (
    <header className="max-w-3xl">
      <p className={eyebrow}>{label}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[44px]">
        {title}
      </h1>
      {description && <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5a7060] sm:text-lg">{description}</p>}
      {children && <div className="mt-6 flex flex-col gap-3 sm:flex-row">{children}</div>}
    </header>
  )
}