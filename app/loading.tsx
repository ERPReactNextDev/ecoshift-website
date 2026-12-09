import { Ring } from '@/components/loading-ui/ring'

export default function Loading() {
  return (
    <section className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite" aria-label="Loading">
      <Ring className="size-8 animate-spin text-brand-700 motion-reduce:animate-none" />
      <span className="sr-only">Loading…</span>
    </section>
  )
}
