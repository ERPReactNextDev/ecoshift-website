import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Leaf } from 'lucide-react'

export const metadata: Metadata = { title: 'Quote Submitted' }
export const revalidate = 300 // Static page - cache for 5 minutes

interface Props {
  searchParams: Promise<{ ref?: string }>
}

export default async function QuoteSuccessPage({ searchParams }: Props) {
  const { ref } = await searchParams

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-xl border border-brand-600 bg-brand-600 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <div>
          <span className="mx-auto flex h-20 w-20 items-center justify-center border border-white/25 bg-white/10 text-white">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Quote request submitted!
          </h1>
          <p className="mt-3 text-white/85">Thank you. Our team will review your request and get back to you shortly</p>

          {ref && (
            <div className="mx-auto mt-8 max-w-xs border border-white/70 bg-white px-5 py-4">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-zinc-600">Reference number</p>
              <p className="mt-1 break-all font-mono text-lg font-bold text-brand-700">{ref}</p>
            </div>
          )}

          <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/85">
            <Leaf className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
            Thanks for choosing energy-efficient lighting</p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/products" className="btn border-white bg-white text-brand-700 hover:border-emerald-100 hover:bg-emerald-100">
              Browse Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/" className="btn-ghost border-white/50 text-white hover:border-white hover:bg-white/10 hover:text-white">Go Home</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
