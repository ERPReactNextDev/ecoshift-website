'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface ProductSearchItem {
  name: string
  slug: string
  itemCode: string
  productFamily: string
  image: string
}

interface ProductSearchContextValue {
  items: ProductSearchItem[]
  query: string
  setQuery: (query: string) => void
}

const ProductSearchContext = createContext<ProductSearchContextValue | null>(null)

export function ProductSearchProvider({
  items,
  initialSearch,
  children
}: {
  items: ProductSearchItem[]
  initialSearch: string
  children: ReactNode
}) {
  const [query, setQuery] = useState(initialSearch)

  useEffect(() => {
    setQuery(initialSearch)
  }, [initialSearch])

  return (
    <ProductSearchContext.Provider value={{ items, query, setQuery }}>
      {children}
    </ProductSearchContext.Provider>
  )
}

export function useProductSearch() {
  const context = useContext(ProductSearchContext)
  if (!context) throw new Error('useProductSearch must be used within ProductSearchProvider')
  return context
}
