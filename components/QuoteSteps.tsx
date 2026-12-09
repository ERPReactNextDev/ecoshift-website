import Link from 'next/link'
import { ArrowRight, ClipboardList, PackageCheck, Send, Timer } from 'lucide-react'

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Browse & pick products',
    text: 'Explore LED and solar lighting by category, or search by product name or item code.'
  },
  {
    icon: PackageCheck,
    title: 'Add items to your quote',
    text: 'Tap "Add to Quote" on any product card — set quantities and build your basket.'
  },
  {
    icon: Send,
    title: 'Submit your request',
    text: 'Send your quote basket or fill out the quick form with your project details and files.'
  },
  {
    icon: Timer,
    title: 'Get pricing fast',
    text: 'Our team reviews your request and responds with pricing within one business day.'
  }
]

export default function QuoteSteps() {
  return (
    <section className="border-y border-slate-200 bg-slate-50/70 py-14" aria-labelledby="quote-steps-heading">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Getting a quote is easy</p>
          <h2 id="quote-steps-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            From browse to pricing in four steps
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500 sm:text-base">
            No account needed, no waiting in line — request a quote and our team handles the rest.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
              <span className="absolute right-5 top-5 text-3xl font-extrabold text-slate-100" aria-hidden="true">
                {i + 1}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <step.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 text-center">
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-800">500+</span> projects delivered ·{' '}
            <span className="font-semibold text-slate-800">38+</span> trusted clients ·{' '}
            <span className="font-semibold text-slate-800">1 business day</span> response time
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex h-12 items-center justify-center rounded-full bg-brand-600 px-7 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Browse products
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/quote"
              className="inline-flex h-12 items-center justify-center rounded-full border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-600 hover:text-brand-700"
            >
              Request a quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
