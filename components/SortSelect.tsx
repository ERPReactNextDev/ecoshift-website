'use client'

import type { SelectHTMLAttributes } from 'react'

// Submits the surrounding form as soon as a sort option is chosen
export default function SortSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={e => e.currentTarget.form?.requestSubmit()} />
}