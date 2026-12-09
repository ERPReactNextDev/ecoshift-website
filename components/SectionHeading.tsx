import Link from 'next/link'
import type { ReactNode } from 'react'

type Props = {
  eyebrow?: string
  title: ReactNode
  id?: string
  center?: boolean
  action?: { href: string; label: string }
}

export default function SectionHeading({ eyebrow, title, id, center, action }: Props) {
  return (
    <div className={`flex gap-4 ${center ? 'flex-col items-center text-center' : 'items-end justify-between'}`}>
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#17803d]">{eyebrow}</p>
        )}
        <h2 id={id} className="mt-1 text-3xl font-extrabold tracking-tight text-[#052e16] sm:text-[36px] sm:leading-tight">
          {title}
        </h2>
      </div>
      {action && (
        <Link href={action.href} className="shrink-0 pb-1 text-sm font-semibold text-[#17803d] hover:underline">
          {action.label}
        </Link>
      )}
    </div>
  )
}