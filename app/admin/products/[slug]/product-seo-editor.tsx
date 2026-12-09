'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

interface Values {
  seo_title: string
  seo_description: string
  seo_canonical: string
  seo_robots: string
  og_title: string
  og_description: string
  og_image: string
  twitter_title: string
  twitter_description: string
  twitter_image: string
}

interface Props {
  slug: string
  initialValues: Values
  hasOverride: boolean
  productName: string
  mainImage: string
}

const ROBOTS_OPTIONS = ['index, follow', 'index, nofollow', 'noindex, follow', 'noindex, nofollow']

const TABS = [
  { key: 'seo', label: 'Search (SEO)' },
  { key: 'og', label: 'Facebook / Open Graph' },
  { key: 'twitter', label: 'X / Twitter' }
] as const

type TabKey = (typeof TABS)[number]['key']

const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-white text-zinc-800 placeholder:text-zinc-400 px-3 py-2.5 text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-colors'

function Counter({ value, min, max }: { value: string; min: number; max: number }) {
  const len = value.length
  const tone =
    len === 0 ? 'text-zinc-400'
    : len < min ? 'text-amber-600'
    : len > max ? 'text-rose-600'
    : 'text-emerald-600'
  const note = len === 0 ? '' : len < min ? 'too short' : len > max ? 'too long' : 'good length'
  return (
    <span className={`text-xs tabular-nums ${tone}`}>
      {len}/{max}{note && ` · ${note}`}
    </span>
  )
}

function Field({
  label, name, value, onChange, multiline = false, min = 0, max, placeholder, hint
}: {
  label: string
  name: keyof Values
  value: string
  onChange: (name: keyof Values, value: string) => void
  multiline?: boolean
  min?: number
  max?: number
  placeholder?: string
  hint?: string
}) {
  const id = `f-${name}`
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-zinc-800">{label}</label>
        {max !== undefined && <Counter value={value} min={min} max={max} />}
      </div>
      {multiline ? (
        <textarea id={id} name={name} value={value} rows={4} placeholder={placeholder}
          onChange={e => onChange(name, e.target.value)} className={`${inputCls} resize-none`} />
      ) : (
        <input id={id} type="text" name={name} value={value} placeholder={placeholder}
          onChange={e => onChange(name, e.target.value)} className={inputCls} />
      )}
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <h2 className="px-6 pt-5 text-sm font-semibold text-zinc-900">{title}</h2>
      <div className="px-6 pb-6 pt-4 space-y-5">{children}</div>
    </section>
  )
}

function hostOf(u: string) {
  try { return new URL(u).hostname } catch { return 'ecoshift-corporation.vercel.app' }
}

function ImageBox({ src, className }: { src: string; className: string }) {
  if (!src) {
    return <div className={`${className} bg-zinc-100 flex items-center justify-center text-xs text-zinc-400`}>No image</div>
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`${className} object-cover bg-zinc-100`}
    onError={e => { (e.target as HTMLImageElement).style.visibility = 'hidden' }} />
}

export default function ProductSeoEditor({ slug, initialValues, hasOverride, productName }: Props) {
  const router = useRouter()
  const [values, setValues] = useState<Values>(initialValues)
  const [baseline, setBaseline] = useState<Values>(initialValues)
  const [tab, setTab] = useState<TabKey>('seo')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(baseline)

  function set(name: keyof Values, value: string) {
    setValues(prev => ({ ...prev, [name]: value }))
    setSaved(false)
  }

  async function save() {
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      const res = await fetch(`/api/admin/product-seo/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
      setBaseline(values)
      setSaved(true)
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const host = hostOf(values.seo_canonical)

  /* ---------- live previews (right column) ---------- */
  const preview =
    tab === 'seo' ? (
      <Panel title="Google preview">
        <div className="space-y-1">
          <div className="text-xs text-zinc-600 truncate">{values.seo_canonical}</div>
          <div className="text-xl leading-snug text-[#1a0dab] line-clamp-2">{values.seo_title || productName}</div>
          <div className="text-sm text-zinc-700 line-clamp-3">{values.seo_description || 'No description set.'}</div>
        </div>
      </Panel>
    ) : tab === 'og' ? (
      <Panel title="Facebook preview">
        <div className="rounded-xl overflow-hidden border border-zinc-200">
          <ImageBox src={values.og_image} className="w-full h-44" />
          <div className="bg-zinc-50 p-3">
            <div className="text-xs text-zinc-500">{host}</div>
            <div className="text-sm font-semibold text-zinc-900 line-clamp-2">{values.og_title || productName}</div>
            <div className="text-xs text-zinc-500 line-clamp-2 mt-0.5">{values.og_description}</div>
          </div>
        </div>
      </Panel>
    ) : (
      <Panel title="X preview">
        <div className="rounded-2xl overflow-hidden border border-zinc-200">
          <ImageBox src={values.twitter_image} className="w-full h-44" />
          <div className="p-3">
            <div className="text-xs text-zinc-500">{host}</div>
            <div className="text-sm font-semibold text-zinc-900 line-clamp-1">{values.twitter_title || productName}</div>
            <div className="text-xs text-zinc-500 line-clamp-2 mt-0.5">{values.twitter_description}</div>
          </div>
        </div>
      </Panel>
    )

  return (
    <div className="space-y-6">
      {hasOverride && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-700">
          Custom SEO overrides are active for this product.
        </div>
      )}

      <div role="tablist" className="flex gap-1 border-b border-zinc-200 overflow-x-auto">
        {TABS.map(t => {
          const active = tab === t.key
          return (
            <button key={t.key} role="tab" aria-selected={active} onClick={() => setTab(t.key)}
              className={`relative shrink-0 px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 rounded-t-lg ${
                active ? 'text-brand-700' : 'text-zinc-500 hover:text-zinc-800'}`}>
              {t.label}
              {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
            </button>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5 items-start">
        <div className="lg:col-span-3">
          {tab === 'seo' && (
            <Panel title="Search engine tags">
              <Field label="SEO title" name="seo_title" value={values.seo_title} onChange={set} min={30} max={60}
                hint="Shown as the headline in search results. Aim for 50–60 characters." />
              <Field label="Meta description" name="seo_description" value={values.seo_description} onChange={set}
                multiline min={120} max={160} hint="Shown under the title in search results. Aim for 150–160 characters." />
              <Field label="Canonical URL" name="seo_canonical" value={values.seo_canonical} onChange={set}
                hint="Keep the default unless this product has a different preferred URL." />
              <div className="space-y-1.5">
                <label htmlFor="f-robots" className="text-sm font-medium text-zinc-800">Robots</label>
                <select id="f-robots" value={values.seo_robots} onChange={e => set('seo_robots', e.target.value)} className={inputCls}>
                  {ROBOTS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <p className="text-xs text-zinc-500">Use a “noindex” option to keep this product out of search results.</p>
              </div>
            </Panel>
          )}

          {tab === 'og' && (
            <Panel title="Open Graph (Facebook, LinkedIn, WhatsApp, iMessage)">
              <Field label="Title" name="og_title" value={values.og_title} onChange={set} min={15} max={95}
                hint="Headline on the sharing card." />
              <Field label="Description" name="og_description" value={values.og_description} onChange={set}
                multiline min={55} max={200} hint="Short text under the headline." />
              <Field label="Image URL" name="og_image" value={values.og_image} onChange={set}
                placeholder="https://res.cloudinary.com/…" hint="Recommended size: 1200×630 px." />
            </Panel>
          )}

          {tab === 'twitter' && (
            <Panel title="X (Twitter) card">
              <Field label="Title" name="twitter_title" value={values.twitter_title} onChange={set} min={15} max={70} />
              <Field label="Description" name="twitter_description" value={values.twitter_description} onChange={set}
                multiline min={55} max={200} />
              <Field label="Image URL" name="twitter_image" value={values.twitter_image} onChange={set}
                placeholder="https://res.cloudinary.com/…" hint="Recommended size: 1200×630 px." />
            </Panel>
          )}
        </div>

        <aside className="lg:col-span-2 lg:sticky lg:top-6 space-y-3">
          {preview}
          <p className="text-xs text-zinc-500 px-1">Updates as you type. Platforms may display it slightly differently.</p>
        </aside>
      </div>

      {/* Save bar */}
      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white/95 backdrop-blur px-5 py-3 shadow-sm">
        <div className="text-sm">
          {error ? <span className="text-rose-600">{error}</span>
            : saved ? <span className="text-emerald-700">Changes saved.</span>
            : dirty ? <span className="text-amber-700">You have unsaved changes.</span>
            : <span className="text-zinc-500">No changes yet.</span>}
        </div>
        <button onClick={save} disabled={saving || !dirty}
          className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}