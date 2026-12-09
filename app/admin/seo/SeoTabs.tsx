'use client'

import { useEffect, useState, type ReactNode } from 'react'

export interface SeoTab {
  key: string
  label: string
  description?: string
  badge?: string | number
  content: ReactNode
}

export default function SeoTabs({ tabs }: { tabs: SeoTab[] }) {
  const [active, setActive] = useState(tabs[0].key)

  // Remember the tab via #hash so refresh / shared links open the same tab
  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (tabs.some(t => t.key === hash)) setActive(hash)
  }, [tabs])

  function select(key: string) {
    setActive(key)
    window.history.replaceState(null, '', `#${key}`)
  }

  const current = tabs.find(t => t.key === active) ?? tabs[0]

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex gap-1 border-b border-zinc-200 overflow-x-auto">
        {tabs.map(t => {
          const isActive = t.key === active
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => select(t.key)}
              className={`relative shrink-0 px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 rounded-t-lg ${
                isActive ? 'text-brand-700' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {t.label}
              {t.badge !== undefined && (
                <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${isActive ? 'bg-brand-50 text-brand-700' : 'bg-zinc-100 text-zinc-500'}`}>{t.badge}</span>
              )}
              {isActive && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
            </button>
          )
        })}
      </div>

      {current.description && <p className="text-sm text-zinc-500 -mt-2">{current.description}</p>}

      <div role="tabpanel">{current.content}</div>
    </div>
  )
}