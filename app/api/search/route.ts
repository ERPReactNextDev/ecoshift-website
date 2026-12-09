import { NextRequest, NextResponse } from 'next/server'
import { getProducts } from '@/lib/products'
import { resolveStoreBrand } from '@/lib/store'

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') ?? '').trim()
  if (q.length < 2) {
    return NextResponse.json({ results: [] })
  }

  try {
    // Lock results to the Ecoshift brand — same rule as the /products catalog.
    const everything = await getProducts({ perPage: 9999 })
    const brands = [...new Set(everything.products.map(p => p.brand).filter(Boolean))]
    const ecoBrand = resolveStoreBrand(brands)

    const { products } = await getProducts({ search: q, perPage: 50 })
    const locked = ecoBrand ? products.filter(p => p.brand === ecoBrand) : products
    const results = locked.slice(0, 6)
      .filter(p => p.name)
      .map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        itemCode: p.itemCode,
        image: p.mainImage || p.baseImage || '',
        price: p.salePrice || p.regularPrice || 0
      }))
    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
