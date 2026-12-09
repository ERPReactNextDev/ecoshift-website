'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, PackageOpen, Trash2 } from 'lucide-react'
import { useQuote } from '@/lib/quote-context'
import SlideToConfirm from '@/components/kokonutui/slide-to-confirm'
import { btnPrimary, card, errorBox, field, fieldLabel } from '@/lib/home-ui'

const th = 'px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.08em] text-slate-500'

export default function QuoteForm() {
  const router = useRouter()
  const { items, removeItem, updateQuantity, updateLineNote, clearQuote } = useQuote()

  const [customerName, setCustomerName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const totalUnits = items.reduce((n, i) => n + i.quantity, 0)

  async function submit() {
    if (honeypot) return
    if (!customerName.trim()) { setError('Name is required.'); return }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Valid email is required.'); return }
    if (!phone.trim()) { setError('Phone number is required.'); return }
    if (!message.trim()) { setError('Message is required.'); return }
    if (items.length === 0) { setError('Your quote basket is empty.'); return }

    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: customerName.trim(), company: company.trim() || undefined, email: email.trim(), phone: phone.trim() || undefined, message: message.trim() || undefined, items })
      })
      if (res.status === 201) {
        const data = await res.json()
        clearQuote()
        router.push(`/quote/success?ref=${encodeURIComponent(data.reference)}`)
      } else {
        const d = await res.json().catch(() => ({}))
        setError(d?.error ?? 'Something went wrong. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-12 flex flex-col items-center rounded-sm border border-dashed border-slate-300 bg-paper px-6 py-16 text-center">
        <PackageOpen className="h-10 w-10 text-slate-400" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-5 text-lg font-semibold text-slate-700">Your quote basket is empty</p>
        <p className="mt-1 text-sm text-slate-500">Add products to start your request.</p>
        <Link href="/products" className={`${btnPrimary} mt-6`}>
          Browse products <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={e => { e.preventDefault(); submit() }} noValidate className="mt-12">
      {/* Line items */}
      <section aria-labelledby="items-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="items-heading" className="text-2xl font-semibold tracking-tight text-slate-700">Items</h2>
          <p className="text-sm text-slate-500">
            {items.length} product{items.length !== 1 ? 's' : ''} · {totalUnits} unit{totalUnits !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="mt-5 overflow-x-auto rounded-sm border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-paper">
              <tr>
                <th className={th}>Product</th>
                <th className={`${th} w-28 text-center`}>Qty</th>
                <th className={th}>Note</th>
                <th className="w-12 px-4 py-3"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map(item => (
                <tr key={item.productId}>
                  <td className="px-4 py-4">
                    <p className="font-medium text-slate-700">{item.productName}</p>
                    {item.itemCode && <p className="mt-0.5 text-xs text-slate-500">Code: {item.itemCode}</p>}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      aria-label={`Quantity for ${item.productName}`}
                      onChange={e => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                      className="w-20 rounded-sm border border-slate-300 px-2 py-2 text-center text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </td>
                  <td className="min-w-48 px-4 py-4">
                    <textarea
                      rows={2}
                      placeholder="Add a note"
                      value={item.lineNote}
                      aria-label={`Note for ${item.productName}`}
                      onChange={e => updateLineNote(item.productId, e.target.value)}
                      className="w-full resize-y rounded-sm border border-slate-300 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-300"
                    />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="rounded-sm p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                      aria-label={`Remove ${item.productName}`}
                    >
                      <Trash2 className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer info */}
      <section className={`${card} mt-10 max-w-3xl p-6 sm:p-8`} aria-labelledby="details-heading">
        <h2 id="details-heading" className="text-2xl font-semibold tracking-tight text-slate-700">Your details</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className={fieldLabel}>Name <span className="text-red-600">*</span></label>
            <input id="name" type="text" required value={customerName} onChange={e => setCustomerName(e.target.value)} className={field} placeholder="Your full name" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="company" className={fieldLabel}>Company <span className="font-normal text-slate-400">(optional)</span></label>
            <input id="company" type="text" value={company} onChange={e => setCompany(e.target.value)} className={field} placeholder="Company name" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className={fieldLabel}>Email <span className="text-red-600">*</span></label>
            <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className={field} placeholder="you@company.com" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="phone" className={fieldLabel}>Phone <span className="text-red-600">*</span></label>
            <input id="phone" type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className={field} placeholder="+63 9XX XXX XXXX" />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="message" className={fieldLabel}>Message <span className="text-red-600">*</span></label>
            <textarea id="message" rows={4} required value={message} onChange={e => setMessage(e.target.value)} className={`${field} resize-y`} placeholder="Tell us about your project or requirements" />
          </div>
          <div className="hidden" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
          </div>
        </div>
      </section>

      {error && <div role="alert" className={`${errorBox} mt-6 max-w-3xl`}>{error}</div>}

      <div className="mt-8 max-w-3xl">
        <SlideToConfirm label="Slide to submit quote" confirmingLabel="Submitting…" doneLabel="Submitted" onConfirm={submit} />
      </div>
    </form>
  )
}