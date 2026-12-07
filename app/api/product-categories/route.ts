import { NextResponse } from 'next/server'
import { extractProductCategories, getAllProducts } from '@/lib/products'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const categories = extractProductCategories(await getAllProducts())
    return NextResponse.json(
      { categories },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('[api/product-categories]', error)
    return NextResponse.json(
      { error: 'Could not load product categories' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
