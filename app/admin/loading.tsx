export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center min-h-[300px]">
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
            stroke="#3b82f6"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="251.2"
            strokeDashoffset="62.8"
          />
        </svg>
      </div>
    </div>
  )
}
