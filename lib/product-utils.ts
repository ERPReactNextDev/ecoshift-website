import type { Product } from './types'

// Client-safe product helpers. lib/products.ts re-exports these so existing
// server-side imports keep working, but client components should import from
// here directly (lib/products pulls in server-only data fetching).

export const PROMO_CATEGORY = 'promos'
const PROMO_ITEM_CODE_PREFIX = /^\s*\[BD\]\s*/i

export function parsePromoItemCode(itemCode: string) {
  const prefix = PROMO_ITEM_CODE_PREFIX.exec(itemCode)
  return {
    isPromo: Boolean(prefix),
    code: prefix ? itemCode.slice(prefix[0].length).trim() : itemCode.trim()
  }
}

export function isPromoProduct(product: Pick<Product, 'itemCode' | 'itemCodes'>): boolean {
  return parsePromoItemCode(product.itemCodes?.ECOSHIFT || product.itemCode).isPromo
}
