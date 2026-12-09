'use client'

import { useState, type FormEvent } from 'react'
import { FileText, LoaderCircle } from 'lucide-react'
import { btnGreen } from '@/lib/ui'

interface Props {
  positionId: string
  positionTitle: string
}

const ACCEPTED_TYPES = '.pdf,.doc,.docx'
const MAX_FILE_SIZE = 10 * 1024 * 1024

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
}

export default function ApplicationForm({ positionId, positionTitle }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [resumeFileName, setResumeFileName] = useState('')
  const [phone, setPhone] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setError('')
    setIsSubmitting(true)

    try {
      const formData = new FormData(form)
      formData.set('positionId', positionId)

      const response = await fetch('/api/career-applications', {
        method: 'POST',
        body: formData
      })
      const payload: unknown = await response.json()
      if (!response.ok) {
        const message =
          typeof payload === 'object' &&
          payload !== null &&
          'error' in payload &&
          typeof payload.error === 'string'
            ? payload.error
            : 'We could not submit your application. Please try again.'
        throw new Error(message)
      }

      if (typeof payload !== 'object' || payload === null || !('success' in payload) || payload.success !== true) {
        throw new Error('We could not confirm your application. Please try again.')
      }

      setIsSubmitted(true)
      form.reset()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not submit your application. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="mt-6" role="status" aria-live="polite">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <h3 className="font-bold text-emerald-900">Application submitted</h3>
          <p className="mt-1 text-sm leading-relaxed text-emerald-800">
            Thank you for applying for {positionTitle}. We have received your application and resume.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="first-name" className="text-sm font-semibold text-zinc-800">First Name <span aria-hidden="true">*</span></label>
          <input id="first-name" name="firstName" type="text" autoComplete="given-name" required maxLength={80} placeholder="First name" className="mt-1.5 h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
        </div>
        <div>
          <label htmlFor="last-name" className="text-sm font-semibold text-zinc-800">Last Name <span aria-hidden="true">*</span></label>
          <input id="last-name" name="lastName" type="text" autoComplete="family-name" required maxLength={80} placeholder="Last name" className="mt-1.5 h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="text-sm font-semibold text-zinc-800">Email <span aria-hidden="true">*</span></label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="mt-1.5 h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
      </div>

      <div>
        <label htmlFor="phone" className="text-sm font-semibold text-zinc-800">Phone <span aria-hidden="true">*</span></label>
        <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required maxLength={12} pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" placeholder="111-222-3332" value={phone} onChange={event => setPhone(formatPhone(event.target.value))} className="mt-1.5 h-11 w-full rounded-xl border border-zinc-300 px-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
      </div>

      <div>
        <label htmlFor="bio" className="text-sm font-semibold text-zinc-800">Tell us about yourself <span aria-hidden="true">*</span></label>
        <textarea id="bio" name="bio" required minLength={10} maxLength={3000} rows={5} className="mt-1.5 w-full resize-y rounded-xl border border-zinc-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
      </div>

      <div>
        <label htmlFor="resume" className="text-sm font-semibold text-zinc-800">Upload CV / Resume <span aria-hidden="true">*</span></label>
        <label htmlFor="resume" className="mt-1.5 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 px-4 py-4 text-center transition hover:border-brand-500 hover:bg-brand-50/40">
          <FileText className="h-6 w-6 text-brand-700" aria-hidden="true" />
          <span className="mt-2 max-w-full truncate text-sm font-semibold text-zinc-800">
            {resumeFileName || 'Choose a resume file'}
          </span>
          <span className="mt-1 text-xs text-zinc-500">PDF, DOC, or DOCX up to 10 MB</span>
        </label>
        <input id="resume" name="resume" type="file" accept={ACCEPTED_TYPES} required className="sr-only" onChange={event => {
          const file = event.currentTarget.files?.[0]
          if (file && file.size > MAX_FILE_SIZE) {
            event.currentTarget.value = ''
            setResumeFileName('')
            setError('Resume files must be 10 MB or smaller.')
          } else {
            setResumeFileName(file?.name ?? '')
            setError('')
          }
        }} />
      </div>

      <div className="flex items-start gap-3">
        <input id="consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4 rounded border-zinc-300 accent-emerald-700" />
        <label htmlFor="consent" className="text-xs leading-relaxed text-zinc-600">
          I agree to the storage and handling of my application information and resume for recruitment. I understand the uploaded resume will be hosted on Cloudinary and previewed through Google Docs Viewer. <span aria-hidden="true">*</span>
        </label>
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}

      <button type="submit" disabled={isSubmitting} className={`${btnGreen} w-full justify-center disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto`}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting…
          </>
        ) : 'Submit Application'}
      </button>
    </form>
  )
}
