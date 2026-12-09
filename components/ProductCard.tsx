'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Lightbulb } from 'lucide-react'
import type { Product } from '@/lib/types'
import AddToQuoteButton from './AddToQuoteButton'

const PROMO = /^\s*\[BD\]\s*/i

function parseCode(raw: string) {
  return { isPromo: PROMO.test(raw), code: raw.replace(PROMO, '') }
}

export default function ProductCard({ product }: { product: Product }) {
  const href = `/products/${product.slug}`
  const { isPromo, code } = parseCode(product.itemCode ?? '')
  const hasPrice = product.regularPrice > 0

  return (
    <article className="product-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* ── Image block ── */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/3] overflow-hidden bg-white"
      >
        {product.mainImage ? (
          <Image
            src={product.mainImage}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 text-brand-700">
            <Lightbulb className="h-9 w-9" strokeWidth={1.5} />
            <span className="absolute bottom-2 text-[11px] text-slate-500">Product photo</span>
          </span>
        )}

        {/* Product family — pill, top-left */}
        {product.productFamily && (
          <span className="absolute left-3 top-3 rounded-full bg-[#03301a] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
            {product.productFamily}
          </span>
        )}

        {/* Promo badge — pill, top-right */}
        {isPromo && (
          <span className="absolute right-3 top-3 rounded-full bg-[#fcd34d] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#052e16]">
            Promo
          </span>
        )}
      </Link>

      {/* ── Info block ── */}
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {code && <p className="mono-tag">{code}</p>}

        {/* Product name — stretched link covers the whole card */}
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-extrabold uppercase leading-snug text-ink">
          <Link
            href={href}
            className="transition-colors after:absolute after:inset-0 hover:text-brand-700 focus-visible:text-brand-700"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto pt-1">
          {hasPrice ? (
            <span className="text-base font-extrabold tracking-tight text-ink">
              ₱{product.regularPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          ) : (
            <span className="text-sm font-medium text-brand-700">Price on request</span>
          )}
        </div>

        {/* CTA — above the stretched link */}
        <div className="relative z-10 mt-2">
          <AddToQuoteButton product={product} variant="stepper" />
        </div>
      </div>
    </article>
  )
}