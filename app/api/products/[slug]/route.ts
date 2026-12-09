import { NextRequest, NextResponse } from 'next/server'
import { getProductBySlug, getProducts } from '@/lib/products'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  // Accepts either a slug or a product id (ids can collide on slug for
  // duplicate item-code variants, so the search preview passes the id).
  let product = await getProductBySlug(slug)
  if (!product) {
    const { products } = await getProducts({ perPage: 9999 })
    product = products.find(p => p.id === slug) ?? null
  }
  if (!product) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({
    name: product.name,
    slug: product.slug,
    itemCode: product.itemCode,
    itemDescription: product.itemDescription,
    shortDescription: product.shortDescription,
    productFamily: product.productFamily || product.productClass,
    brand: product.brand,
    mainImage: product.mainImage || product.baseImage,
    price: product.salePrice || product.regularPrice || 0,
    technicalSpecs: product.technicalSpecs
  })
}
