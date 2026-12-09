export default function Loading() {
  return (
    <section className="flex min-h-[50vh] items-center justify-center bg-zinc-50" role="status" aria-live="polite" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        {/* Circular spinner */}
        <div className="relative w-16 h-16">
          <svg className="w-full h-full animate-spin" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#16a34a"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="251.2"
              strokeDashoffset="62.8"
            />
          </svg>
        </div>
        {/* Ecoshift text with pulse */}
        <p className="text-xl font-bold text-brand-700 animate-pulse">Ecoshift</p>
        <span className="sr-only">Loading…</span>
      </div>
    </section>
  )
}
