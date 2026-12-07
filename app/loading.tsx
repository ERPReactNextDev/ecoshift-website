export default function Loading() {
  return (
    <section className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 py-16" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4 shadow-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" aria-hidden="true" />
        <span className="text-sm font-semibold text-zinc-700">Loading Ecoshift…</span>
      </div>
    </section>
  )
}
