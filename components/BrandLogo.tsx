import Link from 'next/link'
import { Leaf } from 'lucide-react'

/** Leaf badge + spaced wordmark. Swap for <Image src="/logo/ecoshift.png" /> if you prefer the file. */
export default function BrandLogo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Ecoshift Corporation, home">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#17803d]">
        <Leaf className="h-4 w-4 text-white" aria-hidden="true" />
      </span>
      <span className="text-[22px] font-bold tracking-[0.2em] text-[#17803d]">ECOSHIFT</span>
    </Link>
  )
}