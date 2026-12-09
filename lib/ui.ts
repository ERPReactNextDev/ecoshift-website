/**
 * Shared design tokens — used across pages.
 * See globals.css for CSS custom properties.
 */

// Typography
export const eyebrow = 'overline'
export const h2 = 'mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl'
export const lead = 'mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg'

// Buttons — use .btn and .btn-ghost from globals.css
// These Tailwind versions are for JSX className usage:
export const btnAmber =
  'btn'
export const btnGhostDark =
  'btn-ghost'
export const btnGreen =
  'btn'
export const btnOutline =
  'btn-ghost'

// Form fields
export const fieldLabel = 'block text-xs font-semibold uppercase tracking-wide text-zinc-600'
export const field = 'field'

// Cards — restrained borders with a subtle hover state
export const card =
  'rounded-2xl border border-rule bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5'

// Section panels
export const panelGreen =
  'relative overflow-hidden rounded-3xl border border-brand-100 bg-brand-50'
export const panelEyebrow = 'overline'
export const panelH2 = 'mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl'
export const panelText = 'text-zinc-700'
export const panelCard =
  'h-full rounded-2xl border border-brand-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5'
