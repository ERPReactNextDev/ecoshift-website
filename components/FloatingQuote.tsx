'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, FileText, X } from 'lucide-react'
import FileUpload from '@/components/kokonutui/file-upload'
import { btnPrimary, errorBox, field, fieldLabel } from '@/lib/home-ui'

export default function FloatingQuote() {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [forced, setForced] = useState(false)
  const [footerVisible, setFooterVisible] = useState(false)

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  // Show once the user scrolls to/past the projects section
  useEffect(() => {
    const el = document.getElementById('project-showcase')
    if (!el) return
    const onScroll = () => {
      setVisible(el.getBoundingClientRect().top <= window.innerHeight * 0.6)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Header "Request a Quote" button opens the floating form directly
  useEffect(() => {
    const open = () => {
      setForced(true)
      setDismissed(false)
    }
    window.addEventListener('ecoshift:open-quote', open)
    return () => window.removeEventListener('ecoshift:open-quote', open)
  }, [])

  // Hide while the footer (which has its own quote CTA) is on screen
  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return
    const obs = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.15 }
    )
    obs.observe(footer)
    return () => obs.disconnect()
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

    const attachments = files.length ? `\n\nAttachments: ${files.map(f => f.name).join(', ')}` : ''
    const body = company.trim() ? `Company: ${company.trim()}\n\n${message.trim()}${attachments}` : `${message.trim()}${attachments}`

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: 'Quote request',
          message: body
        })
      })
      if (res.ok) {
        setSuccess(true)
        setName(''); setCompany(''); setEmail(''); setPhone(''); setMessage(''); setFiles([])
      } else {
        const d = await res.json().catch(() => ({}))
        setErrors([d?.error ?? 'Something went wrong. Please try again.'])
      }
    } catch {
      setErrors(['Network error. Please try again.'])
    } finally {
      setSubmitting(false)
    }
  }

  const show = !dismissed && (forced || (visible && !footerVisible))

  return (
    <div
      role="dialog"
      aria-label="Request a quote form"
      aria-hidden={!show}
      className={`fixed bottom-6 right-6 z-40 w-[min(400px,calc(100vw-2rem))] max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.25)] transition-all duration-300 ${
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">Request a Quote</h2>
          <p className="text-[11px] text-slate-500">We'll send pricing within one business day.</p>
        </div>
        <button
          type="button"
          onClick={() => { setDismissed(true); setForced(false) }}
          aria-label="Close quote form"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 py-5">
        {success ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
            <h3 className="mt-3 text-lg font-semibold text-slate-800">Quote request sent</h3>
            <p className="mt-1 text-sm text-slate-500">Thank you! Our team will respond shortly.</p>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="mt-4 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              Send another request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {errors.length > 0 && (
              <div role="alert" className={errorBox}>
                <ul className="list-disc pl-4">{errors.map((er, i) => <li key={i}>{er}</li>)}</ul>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fq-name" className={fieldLabel}>Name <span className="text-red-600">*</span></label>
              <input id="fq-name" type="text" required value={name} onChange={e => setName(e.target.value)} className={field} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fq-company" className={fieldLabel}>Company Name</label>
              <input id="fq-company" type="text" value={company} onChange={e => setCompany(e.target.value)} className={field} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fq-email" className={fieldLabel}>Email Address <span className="text-red-600">*</span></label>
                <input id="fq-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fq-phone" className={fieldLabel}>Contact Number</label>
                <input id="fq-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} className={field} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={fieldLabel}>Upload File</span>
              <FileUpload
                maxFiles={3}
                acceptedFileTypes={['image/*', '.pdf', '.xlsx', '.xls', '.doc', '.docx']}
                onComplete={(fs) => setFiles(fs)}
                onFileRemove={(f) => setFiles(prev => prev.filter(x => x !== f))}
              />
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Plans, specs, or photos — up to 3 files.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fq-message" className={fieldLabel}>Message <span className="text-red-600">*</span></label>
              <textarea id="fq-message" rows={4} required value={message} onChange={e => setMessage(e.target.value)} className={`${field} resize-y`} placeholder="Tell us about your project, quantities, and timeline…" />
            </div>

            <div className="hidden" aria-hidden="true">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
            </div>

            <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
              {submitting ? 'Sending…' : <>Send Quote Request <ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
