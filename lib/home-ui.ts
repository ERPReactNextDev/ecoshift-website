// Shared class strings for the redesigned site.
// Place at: lib/home-ui.ts  (the old lib/ui.ts is left untouched until every page is migrated)

const btnBase =
  'inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60'

export const btnPrimary = `${btnBase} bg-brand-600 text-white hover:bg-brand-700`
export const btnOutline = `${btnBase} border border-slate-300 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700`
export const btnWhite = `${btnBase} bg-white text-brand-700 hover:bg-slate-100 focus-visible:ring-white focus-visible:ring-offset-brand-600`
export const btnOutlineWhite = `${btnBase} border border-white/60 text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-brand-600`

export const eyebrow = 'text-xs font-medium uppercase tracking-[0.08em] text-brand-700'
export const h2 = 'mt-2 text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-4xl'
export const lead = 'mt-3 max-w-2xl text-base leading-relaxed text-[#5a7060]'
export const textLink =
  'inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline underline-offset-4'

export const card =
  'border border-slate-200 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]'
export const cardHover =
  'transition duration-200 hover:border-brand-600/40 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]'

// Forms
export const field =
  'w-full border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-700 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-300 sm:text-sm'
export const fieldLabel = 'text-sm font-medium text-slate-700'
export const errorBox = 'border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'

// One vertical rhythm for every section (80px mobile, 96px desktop)
export const sectionInner = 'mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24'

// Inner pages: page container + solid CTA block
export const pageWrap = 'mx-auto max-w-[1280px] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-24'
export const ctaBlock = 'bg-brand-600 px-6 py-12 text-center sm:px-12 sm:py-14'
