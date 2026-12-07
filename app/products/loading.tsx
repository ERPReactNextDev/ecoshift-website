export default function ProductsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8" role="status" aria-label="Loading products">
      <div className="h-4 w-36 animate-pulse rounded bg-zinc-200" aria-hidden="true" />
      <div className="mt-4 rounded-3xl border border-brand-100 bg-brand-50/70 px-4 py-7 sm:px-10">
        <div className="mx-auto h-8 max-w-sm animate-pulse rounded-lg bg-zinc-200" aria-hidden="true" />
        <div className="mx-auto mt-3 h-4 max-w-md animate-pulse rounded bg-zinc-200" aria-hidden="true" />
        <div className="mx-auto mt-5 h-12 max-w-3xl animate-pulse rounded-full bg-white" aria-hidden="true" />
      </div>
      <div className="mt-5 h-14 animate-pulse rounded-2xl bg-zinc-100" aria-hidden="true" />
      <p className="sr-only">Loading product catalog…</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <div className="aspect-square animate-pulse bg-zinc-100" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded bg-zinc-200" />
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200" />
              <div className="h-10 animate-pulse rounded-xl bg-zinc-100" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
