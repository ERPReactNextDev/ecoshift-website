'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STATUSES = [
  { value: 'pending', label: 'Pending', dot: 'bg-amber-400' },
  { value: 'reviewed', label: 'Reviewed', dot: 'bg-sky-400' },
  { value: 'quoted', label: 'Quoted', dot: 'bg-violet-400' },
  { value: 'won', label: 'Won', dot: 'bg-emerald-500' },
  { value: 'lost', label: 'Lost', dot: 'bg-rose-400' }
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function QuotationDetailForm({ quotation }: { quotation: Record<string, any> }) {
  const router = useRouter()
  const [status, setStatus] = useState<string>(quotation.status)
  const [notes, setNotes] = useState<string>(quotation.internal_notes ?? '')
  const [saved, setSaved] = useState({ status: quotation.status as string, notes: (quotation.internal_notes ?? '') as string })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const dirty = status !== saved.status || notes !== saved.notes

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/quotations/${quotation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, internal_notes: notes })
      })
      if (res.ok) {
        setSaved({ status, notes })
        setMessage({ type: 'ok', text: 'Changes saved.' })
        router.refresh()
      } else {
        setMessage({ type: 'error', text: 'Could not save changes. Please try again.' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Your changes were not saved.' })
    } finally {
      setSaving(false)
    }
  }

  const subject = encodeURIComponent(`Re: ${quotation.reference}`)

  return (
    <div className="space-y-4 lg:sticky lg:top-6">
      <form onSubmit={handleSave} className="rounded-2xl border border-zinc-200 bg-white shadow-sm p-6 space-y-5">
        <fieldset>
          <legend className="text-sm font-medium text-zinc-800 mb-2">Status</legend>
          <div className="space-y-1.5">
            {STATUSES.map(s => {
              const active = status === s.value
              return (
                <label key={s.value}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
                    active ? 'border-brand-500 bg-brand-50 text-brand-700 font-medium' : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'}`}>
                  <input type="radio" name="status" value={s.value} checked={active}
                    onChange={() => { setStatus(s.value); setMessage(null) }} className="sr-only" />
                  <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
                  {s.label}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-zinc-800 mb-1.5">Internal notes</label>
          <textarea id="notes" rows={5} value={notes}
            onChange={e => { setNotes(e.target.value); setMessage(null) }}
            placeholder="Notes for staff only. Customers never see these."
            className="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-colors" />
        </div>

        {message && (
          <p role="status" className={`text-sm ${message.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'}`}>{message.text}</p>
        )}

        <button type="submit" disabled={saving || !dirty}
          className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <a href={`mailto:${quotation.email}?subject=${subject}`}
        className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-sm px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
        Reply by email
      </a>
    </div>
  )
}