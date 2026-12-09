'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  page: number
  children: ReactNode
}

export default function BlogPageTransition({ page, children }: Props) {
  const previousPage = useRef(page)
  const previous = previousPage.current

  useEffect(() => {
    previousPage.current = page
  }, [page])

  const animationClass =
    page > previous ? 'blog-slide-next' : page < previous ? 'blog-slide-prev' : 'blog-fade-up'

  return (
    <div className="overflow-x-clip">
      <div key={page} className={animationClass}>
        {children}
      </div>
    </div>
  )
}
