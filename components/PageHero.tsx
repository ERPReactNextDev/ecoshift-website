import type { ReactNode } from 'react'

type Props = {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  /** Buttons / links rendered under the description */
  children?: ReactNode
  /** Smaller padding for secondary pages (privacy, quote, ...) */
  compact?: boolean
  variant?: 'dark' | 'green'
}

/**
 * Shared editorial hero used by inner pages.
 */
export default function PageHero({ eyebrow, title, description, children, compact = false, variant = 'dark' }: Props) {
  const background = variant === 'green'
    ? 'bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-600'
    : 'bg-[#102e21]'

  return (
    <section
      className={`page-hero relative isolate mt-5 overflow-hidden rounded-3xl ${background} px-5 text-white sm:px-10 lg:px-14 ${
        compact ? 'py-10 sm:py-12' : 'py-12 sm:py-16 lg:py-20'
      }`}
    >
      {variant === 'dark' && (
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(44,152,88,0.42),transparent_38%),linear-gradient(115deg,#102e21_45%,#174b35)]"
          aria-hidden="true"
        />
      )}
      <div className="pointer-events-none absolute -right-10 -top-16 hidden h-80 w-80 rounded-full border border-white/10 lg:block" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-1 -top-7 hidden h-64 w-64 rounded-full border border-white/10 lg:block" aria-hidden="true" />

      <div className="relative max-w-3xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-300">
          <span className="h-0.5 w-7 bg-brand-400" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1
          className={`mt-5 font-extrabold leading-[1.04] tracking-tight text-white ${
            compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl lg:text-6xl'
          }`}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{description}</p>
        )}
        {children && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{children}</div>}
      </div>
    </section>
  )
}

/** Green gradient text for highlighted words in hero titles. */
export function Glow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return light
    ? <span className="text-white">{children}</span>
    : <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">{children}</span>
}
