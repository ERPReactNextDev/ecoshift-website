import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { btnOutline, btnPrimary, card, eyebrow } from '@/lib/home-ui'

// Confirmation page: should not appear in search results
export const metadata: Metadata = { title: 'Quote Submitted', robots: { index: false, follow: false } }

interface Props {
  searchParams: Promise<{ ref?: string }>
}

export default async function QuoteSuccessPage({ searchParams }: Props) {
  const { ref } = await searchParams

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className={`${card} mx-auto max-w-xl px-6 py-12 text-center sm:px-12 sm:py-14`}>
        <CheckCircle2 className="mx-auto h-12 w-12 text-brand-600" strokeWidth={1.5} aria-hidden="true" />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-slate-700 sm:text-4xl">Quote request submitted</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Thank you. Our team will review your request and get back to you shortly.
        </p>

        {ref && (
          <div className="mx-auto mt-8 max-w-xs rounded-md border border-slate-200 bg-paper px-5 py-4">
            <p className={eyebrow}>Reference number</p>
            <p className="mt-1 break-all font-mono text-lg font-semibold text-slate-700">{ref}</p>
          </div>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/products" className={btnPrimary}>
            Browse products <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/" className={btnOutline}>Go home</Link>
        </div>
      </div>
    </div>
  )
}