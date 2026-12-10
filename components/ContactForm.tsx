'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Paperclip, Phone, Smartphone } from 'lucide-react'
import FileUpload from '@/components/kokonutui/file-upload'
import { branchNames, CONTACT } from '@/lib/branches'
import { btnOutline, btnPrimary, card, errorBox, field, fieldLabel, textLink } from '@/lib/home-ui'

export default function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [branch, setBranch] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  // Prefill the subject when arriving from a product page (/contact?subject=Inquiry: ...)
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('subject')
    if (s) setSubject(s.slice(0, 200))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (honeypot) return
    const errs: string[] = []
    if (!name.trim()) errs.push('Name is required.')
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('Valid email is required.')
    if (!message.trim()) errs.push('Message is required.')
    if (errs.length > 0) { setErrors(errs); return }
    setErrors([])
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, subject: subject.trim() || undefined, message: message.trim(), branch: branch || undefined })
      })
      if (res.ok) setSuccess(true)
      else {
        const d = await res.json().catch(() => ({}))
        setErrors([d?.error ?? 'Something went wrong. Please try again.'])
      }
    } catch { setErrors(['Network error. Please try again.']) }
    finally { setSubmitting(false) }
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-10">
      {/* Form */}
      <div className={`${card} p-6 sm:p-8 lg:col-span-3`}>
        {success ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-700">Message sent</h2>
            <p className="mt-2 text-sm text-slate-600">Thank you for reaching out. We will respond shortly.</p>
            <button onClick={() => setSuccess(false)} className={`${btnOutline} mt-6`}>Send another message</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-700">Send us a message</h2>
              <p className="mt-1 text-sm text-slate-500">Fields marked <span className="text-red-600">*</span> are required.</p>
            </div>

            {errors.length > 0 && (
              <div role="alert" className={errorBox}>
                <ul className="list-disc pl-4">{errors.map((er, i) => <li key={i}>{er}</li>)}</ul>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className={fieldLabel}>Name <span className="text-red-600">*</span></label>
                <input id="name" type="text" required value={name} onChange={e => setName(e.target.value)} className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className={fieldLabel}>Email <span className="text-red-600">*</span></label>
                <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="phone" className={fieldLabel}>Phone</label>
                <input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="branch" className={fieldLabel}>Nearest branch</label>
                <select id="branch" value={branch} onChange={e => setBranch(e.target.value)} className={field}>
                  <option value="">Select a branch</option>
                  {branchNames.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="subject" className={fieldLabel}>Subject</label>
              <input id="subject" type="text" value={subject} onChange={e => setSubject(e.target.value)} className={field} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="message" className={fieldLabel}>Message <span className="text-red-600">*</span></label>
              <textarea id="message" rows={5} required value={message} onChange={e => setMessage(e.target.value)} className={`${field} resize-y`} />
            </div>
            <div className="hidden" aria-hidden="true">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
            </div>
            <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
              {submitting ? 'Sending…' : <>Send message <ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
            </button>
          </form>
        )}
      </div>

      {/* Side column */}
      <div className="space-y-6 lg:col-span-2">
        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="text-lg font-semibold tracking-tight text-slate-700">Direct contact</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 text-slate-600 hover:text-brand-700">
                <Mail className="h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                <span className="break-all">{CONTACT.email}</span>
              </a>
            </li>
            <li>
              <a href={CONTACT.landlineHref} className="flex items-center gap-3 text-slate-600 hover:text-brand-700">
                <Phone className="h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                Landline: {CONTACT.landline}
              </a>
            </li>
            <li>
              <div className="flex items-start gap-3 text-slate-600">
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Mobile</span>
                  {CONTACT.mobiles.map(m => (
                    <a key={m.href} href={m.href} className="hover:text-brand-700">{m.label}</a>
                  ))}
                </span>
              </div>
            </li>
            <li className="flex items-center gap-3 text-slate-600">
              <Clock className="h-5 w-5 shrink-0 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
              {CONTACT.hours}
            </li>
          </ul>
        </div>

        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-700">
            <Paperclip className="h-5 w-5 text-brand-600" strokeWidth={1.5} aria-hidden="true" /> Attach files
          </h2>
          <p className="mt-1 text-sm text-slate-500">Plans, photos, or specs help us respond faster.</p>
          <div className="mt-4">
            <FileUpload maxFiles={3} acceptedFileTypes={['image/*', '.pdf']} />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <div className="border border-slate-200 bg-paper p-6">
            <MapPin className="h-6 w-6 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-700">Prefer to visit?</h2>
            <p className="mt-1 text-sm text-slate-600">We have branches across Luzon, Visayas, and Mindanao.</p>
            <Link href="/branches" className={`${textLink} mt-4`}>View branches <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="border border-slate-200 bg-paper p-6">
            <Paperclip className="h-6 w-6 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-700">Looking for a quote?</h2>
            <p className="mt-1 text-sm text-slate-600">Add LED and solar products to your quote basket.</p>
            <Link href="/products" className={`${textLink} mt-4`}>Browse products <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </div>
  )
}