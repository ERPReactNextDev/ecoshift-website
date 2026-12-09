export default function ProductsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8" role="status" aria-label="Loading products">
      <div className="h-4 w-44 animate-pulse bg-zinc-200" aria-hidden="true" />
      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <main className="min-w-0">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="h-5 w-48 animate-pulse bg-zinc-200" aria-hidden="true" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="h-10 flex-1 animate-pulse bg-zinc-100" aria-hidden="true" />
              <div className="h-10 w-64 animate-pulse bg-zinc-100" aria-hidden="true" />
            </div>
          </div>
          <p className="sr-only">Loading matching products…</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index} className="overflow-hidden border border-zinc-200 bg-white">
                <div className="aspect-[4/3] animate-pulse bg-zinc-100" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 animate-pulse bg-zinc-200" />
                  <div className="h-4 w-full animate-pulse bg-zinc-200" />
                  <div className="h-4 w-2/3 animate-pulse bg-zinc-200" />
                  <div className="h-3 w-4/5 animate-pulse bg-zinc-100" />
                </div>
              </li>
            ))}
          </ul>
        </main>
        <aside className="hidden lg:block" aria-hidden="true">
          <div className="space-y-4 border border-zinc-200 bg-white p-4">
            <div className="h-5 w-32 animate-pulse bg-zinc-200" />
            {Array.from({ length: 9 }, (_, index) => (
              <div key={index} className="h-4 w-full animate-pulse bg-zinc-100" />
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}
