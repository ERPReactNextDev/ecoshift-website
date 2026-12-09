import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getProducts } from '@/lib/products'
import FeaturedProductsCarousel from '@/components/FeaturedProductsCarousel'

export default async function FeaturedProducts() {
  const { products } = await getProducts({ perPage: 500 })

  // Random 18 products that have a photo, chunked into slides of 6
  const pool = products.filter(
    p => p.mainImage && p.name.toLowerCase() !== 'test'
  )
  const shuffled = [...pool]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const picked = shuffled.slice(0, 18)
  const slides: typeof picked[] = []
  for (let i = 0; i < picked.length; i += 6) slides.push(picked.slice(i, i + 6))

  if (!slides.length) return null

  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Featured</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Products
          </h2>
        </div>
        <Link
          href="/products"
          className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800 sm:inline-flex"
        >
          View all products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <FeaturedProductsCarousel slides={slides} />
    </section>
  )
}
