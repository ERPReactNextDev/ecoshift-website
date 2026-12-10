import type { Product, TechnicalSpec, TechnicalSpecGroup, ProductSeo } from './types'
import { ECOSHIFT_JARIES_API_KEY, JARIES_API_URL } from './jaries-api'
import { unstable_cache } from 'next/cache'
import { PROMO_CATEGORY, isPromoProduct } from './product-utils'

export { PROMO_CATEGORY, parsePromoItemCode, isPromoProduct } from './product-utils'

function asText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (value && typeof value === 'object' && 'name' in value) {
    return asText((value as any).name)
  }
  if (value && typeof value === 'object' && 'title' in value) {
    return asText((value as any).title)
  }
  return ''
}

// Builds a Product from an already-decoded JARIS record.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildProduct(parsed: Record<string, any>, fallbackId = ''): Product {
  const rawItemCodes = parsed.itemCodes && typeof parsed.itemCodes === 'object'
    ? parsed.itemCodes
    : {}
  const itemCodes: Record<string, string> = {}
  for (const [key, value] of Object.entries(rawItemCodes)) {
    const text = asText(value)
    if (text) itemCodes[key] = text
  }
  const itemCode = itemCodes.ECOSHIFT || asText(parsed.ecoItemCode)
  const candidateSlug = asText(parsed.slug)
  const parsedSlug = ['object-object', '[object object]'].includes(candidateSlug.toLowerCase())
    ? ''
    : candidateSlug
  const description = asText(parsed.itemDescription) || asText(parsed.description) || asText(parsed.shortDescription)
  const id = asText(parsed.id) || fallbackId || parsedSlug || itemCode || description
  const name = asText(parsed.name) || asText(parsed.title) || description || itemCode || id
  const productClass = asText(parsed.productClass) || asText(parsed.category) || asText(parsed.class)
  const productFamily = asText(parsed.productFamily)
  const brand = asText(parsed.brand)
  const shortDescription = asText(parsed.shortDescription) || asText(parsed.description).slice(0, 160)

  // images handling
  let images: string[] = []
  if (Array.isArray(parsed.images)) {
    images = parsed.images.map((x: any) => (typeof x === 'string' ? x : (x?.url || x?.src || ''))).filter(Boolean)
  } else if (Array.isArray(parsed.galleryImages)) {
    images = parsed.galleryImages.filter((x: any) => typeof x === 'string')
  }
  const mainImage = parsed.mainImage || parsed.image || parsed.photo || (images.length ? images[0] : '') || ''
  const galleryImages = parsed.galleryImages || (images.length > 1 ? images.slice(1) : (images.length === 1 && mainImage !== images[0] ? images : []))

  // specs / technicalSpecs
  let technicalSpecs: TechnicalSpecGroup[] = []
  if (Array.isArray(parsed.technicalSpecs)) {
    technicalSpecs = parsed.technicalSpecs
  } else if (parsed.specs && typeof parsed.specs === 'object' && !Array.isArray(parsed.specs)) {
    // could be map of group -> specs, or flat map of name->value
    const specs = parsed.specs
    const groups: TechnicalSpecGroup[] = []
    let flat: TechnicalSpec[] = []
    for (const k of Object.keys(specs)) {
      const v = specs[k]
      if (Array.isArray(v)) {
        groups.push({ specGroup: k, specs: v.map((s: any) => ({ name: s?.name ?? s?.label ?? '', value: String(s?.value ?? s) })) })
      } else if (v && typeof v === 'object' && (v.name || v.value)) {
        groups.push({ specGroup: k, specs: [{ name: v.name ?? k, value: String(v.value ?? '') }] })
      } else {
        flat.push({ name: k, value: String(v) })
      }
    }
    if (flat.length) groups.push({ specGroup: 'Specifications', specs: flat })
    technicalSpecs = groups
  } else if (Array.isArray(parsed.specs)) {
    technicalSpecs = [{ specGroup: 'Specifications', specs: parsed.specs.map((s: any) => ({ name: s?.name ?? '', value: String(s?.value ?? s) })) }]
  }

  const productUsage = Array.isArray(parsed.productUsage)
    ? parsed.productUsage
    : (Array.isArray(parsed.tags) ? parsed.tags : (Array.isArray(parsed.usage) ? parsed.usage : []))

  const createdAt = parsed.createdAt || parsed.created_at || null
  const updatedAt = parsed.updatedAt || parsed.updated_at || new Date().toISOString()

  const seo: ProductSeo = parsed.seo || {
    robots: 'index, follow',
    ogImage: mainImage,
    canonical: '',
    description: parsed.shortDescription || parsed.itemDescription || '',
    title: name,
    lastUpdated: updatedAt
  }

  return {
    id,
    name,
    slug: parsedSlug || id,
    itemCode,
    itemCodes,
    itemDescription: description || name,
    shortDescription,
    productClass,
    productFamily,
    productUsage,
    brand,
    mainImage,
    baseImage: parsed.baseImage || '',
    galleryImages: Array.isArray(parsed.galleryImages) ? parsed.galleryImages : galleryImages,
    technicalSpecs,
    regularPrice: Number(parsed.regularPrice ?? parsed.price ?? parsed.regular_price ?? 0),
    salePrice: Number(parsed.salePrice ?? parsed.sale_price ?? 0),
    promoPrice: parsed.promoPrice ?? parsed.promo_price,
    status: asText(parsed.status) || (parsed.isActive === false ? 'draft' : (parsed.inStock === false ? 'out_of_stock' : 'published')),
    seo,
    websites: Array.isArray(parsed.websites) ? parsed.websites : [],
    createdAt: createdAt ? (typeof createdAt === 'string' ? createdAt : String(createdAt)) : null,
    updatedAt: typeof updatedAt === 'string' ? updatedAt : String(updatedAt)
  }
}

// ---------------------------------------------------------------------------
// The complete scoped catalog is cached so filters and pagination can cover
// every matching product without repeatedly querying JARIS. We:
//   1. keep the cache on globalThis (survives dev hot-reloads),
//   2. share ONE in-flight request (the products page calls getProducts 3x at once),
//   3. serve expired scoped data while refreshing it in the background,
//   4. never replace a complete catalog with a failed/partial load.
// ---------------------------------------------------------------------------
const CACHE_TTL = 60 * 1000 // in-memory freshness
// Next.js data cache: survives restarts and is shared by every page/route,
// so a cold server doesn't block on the full paginated JARIS load.
const CATALOG_REVALIDATE = 300 // seconds

const g = globalThis as unknown as {
  __ecoProducts?: { data: Product[]; ts: number; version: number }
  __ecoProductsInflight?: Promise<Product[]>
}
const PRODUCT_CACHE_VERSION = 3

// Fetch every allowed record in pages so large catalogs don't require one huge response.
async function loadFromJaries(apiKey: string): Promise<Product[]> {
  if (!JARIES_API_URL) {
    throw new Error('JARIES_API_URL is required when using the JARIS API')
  }

  const products: Product[] = []
  let cursor: string | null = null

  do {
    const url = new URL(JARIES_API_URL)
    url.searchParams.set('endpoint', 'products')
    url.searchParams.set('pageSize', '500')
    if (cursor) url.searchParams.set('cursor', cursor)

    const res = await fetch(url.toString(), {
      headers: { 'X-API-Key': apiKey },
      cache: 'no-store'
    })
    if (!res.ok) {
      throw new Error(`JARIS API ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`)
    }

    const data = await res.json()
    if (!Array.isArray(data?.data)) {
      throw new Error('JARIS API returned an invalid products response')
    }
    if (typeof data.nextCursor !== 'string' && data.nextCursor !== null) {
      throw new Error('JARIS API returned an invalid pagination cursor')
    }

    const pageProducts = data.data
      .filter((product: any) => product && typeof product === 'object')
      .map((product: any) => buildProduct(product))
      .filter((product: Product) => product.itemCode.length > 0)
    products.push(...pageProducts)
    cursor = typeof data.nextCursor === 'string' ? data.nextCursor : null
  } while (cursor)

  return products
}

const loadCatalogCached = unstable_cache(
  (apiKey: string) => loadFromJaries(apiKey),
  ['ecoshift-jaries-products-catalog'],
  { revalidate: CATALOG_REVALIDATE }
)

async function fetchAllProducts(): Promise<Product[]> {
  if (!ECOSHIFT_JARIES_API_KEY) {
    throw new Error('ECOSHIFT_JARIES_API_KEY is required to load the Ecoshift product catalog')
  }

  const cached = g.__ecoProducts?.version === PRODUCT_CACHE_VERSION
    ? g.__ecoProducts
    : undefined
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data

  // Share a single in-flight load between concurrent callers
  if (!g.__ecoProductsInflight) {
    g.__ecoProductsInflight = loadCatalogCached(ECOSHIFT_JARIES_API_KEY)
      .then(data => {
        g.__ecoProducts = { data, ts: Date.now(), version: PRODUCT_CACHE_VERSION }
        return data
      })
      .catch(err => {
        const message = err instanceof Error ? err.message : String(err)
        console.error(`[products] Scoped JARIS API load failed: ${message}`)
        if (cached) {
          console.warn('[products] Serving the last scoped JARIS catalog')
          return cached.data
        }
        throw err
      })
      .finally(() => {
        g.__ecoProductsInflight = undefined
      })
  }
  return cached ? cached.data : g.__ecoProductsInflight
}

export type ProductSort = 'name-asc' | 'name-desc' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilters {
  productFamily?: string
  search?: string
  sort?: ProductSort
  page?: number
  perPage?: number
}

export interface ProductsResult {
  products: Product[]
  total: number
}

export async function getAllProducts(): Promise<Product[]> {
  return fetchAllProducts()
}

// Get minimal product data for search - cached separately
// This loads only the fields needed for search suggestions, not full product data
const getProductSearchItemsCached = unstable_cache(
  () => {
    return fetchAllProducts().then(products =>
      products.map(product => ({
        name: product.name,
        slug: product.slug,
        itemCode: product.itemCode,
        productFamily: product.productFamily,
        image: product.mainImage
      }))
    )
  },
  ['ecoshift-product-search-items'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProductSearchItems() {
  return getProductSearchItemsCached()
}

// Get product data for search by slug (for client-side search results)
const getProductBySlugForSearchCached = unstable_cache(
  (slug: string) => {
    return fetchAllProducts().then(products => products.find(p => p.slug === slug) ?? null)
  },
  ['ecoshift-product-by-slug-search'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProductBySlugForSearch(slug: string): Promise<Product | null> {
  return getProductBySlugForSearchCached(slug)
}

function filterAndSortProducts(products: Product[], filters: ProductFilters): ProductsResult {
  const { productFamily, search, sort = 'name-asc', page = 1, perPage = 24 } = filters
  let filtered = [...products]

  if (productFamily?.toLowerCase() === PROMO_CATEGORY) {
    filtered = filtered.filter(isPromoProduct)
  } else if (productFamily) {
    filtered = filtered.filter(p => p.productFamily === productFamily)
  }
  if (search) {
    const term = search.trim().toLowerCase()
    const codeTerm = term.replace(/[^a-z0-9]/g, '')
    filtered = filtered.filter(p => {
      const ecoshiftItemCode = (p.itemCodes?.ECOSHIFT || p.itemCode).trim().toLowerCase()
      const normalizedItemCode = ecoshiftItemCode.replace(/[^a-z0-9]/g, '')
      return (
        p.name.toLowerCase().includes(term) ||
        p.itemDescription.toLowerCase().includes(term) ||
        p.productFamily.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        ecoshiftItemCode.includes(term) ||
        (codeTerm.length > 0 && normalizedItemCode.includes(codeTerm))
      )
    })
  }

  filtered.sort((a, b) => {
    switch (sort) {
      case 'name-desc':
        return b.name.localeCompare(a.name)
      case 'newest':
        return (Date.parse(b.createdAt ?? '') || 0) - (Date.parse(a.createdAt ?? '') || 0)
      case 'price-asc': {
        const priceA = a.regularPrice > 0 ? a.regularPrice : Number.POSITIVE_INFINITY
        const priceB = b.regularPrice > 0 ? b.regularPrice : Number.POSITIVE_INFINITY
        return priceA - priceB
      }
      case 'price-desc':
        return b.regularPrice - a.regularPrice
      default:
        return a.name.localeCompare(b.name)
    }
  })
  const total = filtered.length
  const start = (page - 1) * perPage
  return { products: filtered.slice(start, start + perPage), total }
}

const getProductsCached = unstable_cache(
  (filters: ProductFilters) => {
    return fetchAllProducts().then(products => filterAndSortProducts(products, filters))
  },
  ['ecoshift-products-filtered'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProducts(filters: ProductFilters = {}): Promise<ProductsResult> {
  return getProductsCached(filters)
}

const getProductBySlugCached = unstable_cache(
  (slug: string) => {
    return fetchAllProducts().then(products => products.find(p => p.slug === slug) ?? null)
  },
  ['ecoshift-product-by-slug'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return getProductBySlugCached(slug)
}

const getFeaturedProductsCached = unstable_cache(
  (limit = 8) => {
    return fetchAllProducts().then(products =>
      products
        .filter(p => p.mainImage && p.name.toLowerCase() !== 'test')
        .sort((a, b) => {
          const da = a.createdAt ? new Date(a.createdAt).getTime() : 0
          const db = b.createdAt ? new Date(b.createdAt).getTime() : 0
          return db - da
        })
        .slice(0, limit)
    )
  },
  ['ecoshift-featured-products'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return getFeaturedProductsCached(limit)
}

const getRelatedProductsCached = unstable_cache(
  (productFamily: string, excludeId: string, limit = 4) => {
    if (!productFamily) return Promise.resolve([])
    return fetchAllProducts().then(products =>
      products.filter(p => p.productFamily === productFamily && p.id !== excludeId).slice(0, limit)
    )
  },
  ['ecoshift-related-products'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getRelatedProducts(
  productFamily: string,
  excludeId: string,
  limit = 4
): Promise<Product[]> {
  return getRelatedProductsCached(productFamily, excludeId, limit)
}

export function extractProductFamilies(products: Product[]): string[] {
  return [...new Set(products.map(p => p.productFamily).filter(Boolean))].sort()
}

const extractProductCategoriesCached = unstable_cache(
  () => {
    return fetchAllProducts().then(products => {
      const categories = extractProductFamilies(products)
        .filter(category => category.toLowerCase() !== PROMO_CATEGORY)
      return products.some(isPromoProduct) ? [PROMO_CATEGORY, ...categories] : categories
    })
  },
  ['ecoshift-product-categories'],
  { revalidate: CATALOG_REVALIDATE }
)

export function extractProductCategories(products: Product[]): string[] {
  const categories = extractProductFamilies(products)
    .filter(category => category.toLowerCase() !== PROMO_CATEGORY)
  return products.some(isPromoProduct) ? [PROMO_CATEGORY, ...categories] : categories
}

export async function getProductCategories(): Promise<string[]> {
  return extractProductCategoriesCached()
}

// Get only unique product families without loading all products (for category filter)
const getProductFamiliesCached = unstable_cache(
  () => {
    return fetchAllProducts().then(products => {
      const families = new Set<string>()
      for (const p of products) {
        if (p.productFamily) families.add(p.productFamily)
      }
      return Array.from(families).sort()
    })
  },
  ['ecoshift-product-families'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProductFamilies(): Promise<string[]> {
  return getProductFamiliesCached()
}

// Extract the base item code for variant grouping
// Keeps prefix and color, removes wattage and trailing number
// Example: PDD-30W-DL-010 -> PDD-DL (variants: 10W-DL, 12W-DL, 30W-DL, etc.)
// Example: PDE-6W-WW-006 -> PDE-WW (variants: 6W-WW, 9W-WW, etc.)
export function extractVariantBase(itemCode: string): string {
  // Remove wattage patterns like 10W, 12W, 30W, etc.
  let base = itemCode.replace(/\d+W-/gi, '-')
  // Remove trailing number pattern like -010, -123, -006
  base = base.replace(/-\d+$/, '')
  // Clean up any double dashes
  base = base.replace(/-+/g, '-')
  // Remove trailing dash
  base = base.replace(/-$/, '')
  return base
}

// Get all variants of a product based on item code base
const getProductVariantsCached = unstable_cache(
  (baseItemCode: string, excludeId: string) => {
    const base = extractVariantBase(baseItemCode)
    return fetchAllProducts().then(products =>
      products.filter(p => {
        const pBase = extractVariantBase(p.itemCode)
        return pBase === base && p.id !== excludeId
      })
    )
  },
  ['ecoshift-product-variants'],
  { revalidate: CATALOG_REVALIDATE }
)

export async function getProductVariants(baseItemCode: string, excludeId: string): Promise<Product[]> {
  return getProductVariantsCached(baseItemCode, excludeId)
}