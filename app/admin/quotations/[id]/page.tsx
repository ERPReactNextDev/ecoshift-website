import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-server'
import Link from 'next/link'
import QuotationDetailForm from './QuotationDetailForm'

interface Props { params: Promise<{ id: string }> }

const statusBadge: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  reviewed: 'bg-sky-50 text-sky-700 ring-sky-200',
  quoted: 'bg-violet-50 text-violet-700 ring-violet-200',
  won: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  lost: 'bg-rose-50 text-rose-700 ring-rose-200'
}

function initials(name: string) {
  return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-zinc-900 break-words">{children}</dd>
    </div>
  )
}

export default async function QuotationDetailPage({ params }: Props) {
  const { id } = await params
  const { data: quotation } = await supabaseAdmin.from('quotations').select('*').eq('id', id).single()
  if (!quotation) notFound()
  const { data: items } = await supabaseAdmin.from('quotation_items').select('*').eq('quotation_id', id).order('created_at')

  const totalQty = (items ?? []).reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)
  const submitted = new Date(quotation.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="space-y-6 max-w-6xl">
      <nav className="flex items-center gap-2 text-sm text-zinc-500" aria-label="Breadcrumb">
        <Link href="/admin/quotations" className="hover:text-zinc-800 transition-colors">Quotations</Link>
        <span aria-hidden>/</span>
        <span className="text-zinc-800">{quotation.reference}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-900">{quotation.reference}</h1>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${statusBadge[quotation.status] ?? 'bg-zinc-100 text-zinc-600 ring-zinc-200'}`}>
              {quotation.status}
            </span>
          </div>
          <p className="text-sm text-zinc-500 mt-1">Submitted {submitted}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Customer */}
          <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm p-6">
            <div className="flex items-center gap-4">
              <span className="h-12 w-12 shrink-0 rounded-full bg-brand-50 text-brand-700 text-base font-semibold flex items-center justify-center">
                {initials(quotation.customer_name)}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-zinc-900 truncate">{quotation.customer_name}</h2>
                <p className="text-sm text-zinc-500 truncate">{quotation.company ?? 'No company provided'}</p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-zinc-100 pt-5">
              <Field label="Email">
                <a href={`mailto:${quotation.email}`} className="text-brand-700 hover:underline">{quotation.email}</a>
              </Field>
              <Field label="Phone">
                {quotation.phone
                  ? <a href={`tel:${quotation.phone}`} className="text-brand-700 hover:underline">{quotation.phone}</a>
                  : <span className="text-zinc-400">Not provided</span>}
              </Field>
            </dl>

            {quotation.message && (
              <div className="mt-5 border-t border-zinc-100 pt-5">
                <div className="text-xs text-zinc-500">Customer message</div>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 border border-zinc-100 p-4 text-sm text-zinc-700">
                  {quotation.message}
                </p>
              </div>
            )}
          </section>

          {/* Items */}
          <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
              <h2 className="text-base font-semibold text-zinc-900">Requested items</h2>
              <span className="text-sm text-zinc-500">
                {items?.length ?? 0} {(items?.length ?? 0) === 1 ? 'item' : 'items'} · {totalQty} total qty
              </span>
            </div>

            {(items?.length ?? 0) > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-zinc-50 text-left text-xs font-medium text-zinc-500 border-b border-zinc-200">
                      <th className="px-6 py-3">Product</th>
                      <th className="px-6 py-3">SKU</th>
                      <th className="px-6 py-3 text-right">Qty</th>
                      <th className="px-6 py-3">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {items!.map(item => (
                      <tr key={item.id} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="px-6 py-3.5 text-sm font-medium text-zinc-900">{item.product_name}</td>
                        <td className="px-6 py-3.5 text-xs font-mono text-zinc-600 whitespace-nowrap">{item.sku ?? '—'}</td>
                        <td className="px-6 py-3.5 text-sm font-semibold text-zinc-900 text-right tabular-nums">{item.quantity}</td>
                        <td className="px-6 py-3.5 text-sm text-zinc-500">{item.line_note ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-zinc-500">No items were attached to this request.</div>
            )}
          </section>
        </div>

        <QuotationDetailForm quotation={quotation} />
      </div>
    </div>
  )
}