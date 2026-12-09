export default function ProductLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" role="status" aria-label="Loading product details">
      <div className="h-4 w-44 animate-pulse rounded bg-zinc-200" aria-hidden="true" />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-zinc-100" aria-hidden="true" />
        <div className="space-y-5 py-2">
          <div className="h-4 w-28 animate-pulse rounded bg-zinc-200" aria-hidden="true" />
          <div className="h-9 w-4/5 animate-pulse rounded-lg bg-zinc-200" aria-hidden="true" />
          <div className="h-5 w-2/5 animate-pulse rounded bg-zinc-200" aria-hidden="true" />
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" aria-hidden="true" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-brand-100" aria-hidden="true" />
          <div className="h-40 animate-pulse rounded-2xl bg-zinc-100" aria-hidden="true" />
        </div>
      </div>
      <p className="sr-only">Loading product details…</p>
    </section>
  )
}
