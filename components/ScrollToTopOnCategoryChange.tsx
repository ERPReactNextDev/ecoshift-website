'use client'

import { useEffect, useRef } from 'react'

export default function ScrollToTopOnCategoryChange({ category }: { category: string }) {
  const previousCategory = useRef(category)

  useEffect(() => {
    if (previousCategory.current === category) return

    previousCategory.current = category
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [category])

  return null
}
