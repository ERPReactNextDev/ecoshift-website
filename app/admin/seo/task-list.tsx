'use client'

import { useState } from 'react'

export interface TaskItem {
  key: string
  title: string
  description: string
  category: string
  order: number
  done: boolean
  updated_at: string | null
}

interface Props {
  initialTasks: TaskItem[]
  available: boolean
  setupError?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  setup: 'Setup',
  content: 'Content',
  technical: 'Technical',
  social: 'Social',
  structure: 'Structure'
}

export default function TaskList({ initialTasks, available, setupError }: Props) {
  const [tasks, setTasks] = useState(initialTasks)
  const [error, setError] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  const completed = tasks.filter(t => t.done).length
  const progressPct = tasks.length > 0 ? (completed / tasks.length) * 100 : 0

  async function toggle(task: TaskItem) {
    setBusyKey(task.key)
    setError(null)
    // optimistic update
    setTasks(prev => prev.map(t => (t.key === task.key ? { ...t, done: !t.done } : t)))
    try {
      const res = await fetch('/api/admin/seo-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskKey: task.key, done: !task.done })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
    } catch (e) {
      // revert on failure
      setTasks(prev => prev.map(t => (t.key === task.key ? { ...t, done: task.done } : t)))
      setError(e instanceof Error ? e.message : 'Failed to update task')
    } finally {
      setBusyKey(null)
    }
  }

  if (!available) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
        Task list storage is not set up yet. Run{' '}
        <code className="text-xs bg-white/60 px-1 rounded">
          supabase/migrations/20261209120000_add_seo_tasks.sql
        </code>{' '}
        in the Supabase SQL editor, then reload. No placeholder state is shown.
        {setupError && <div className="mt-1 text-xs opacity-80">{setupError}</div>}
      </div>
    )
  }

  return (
    <div>
      {/* Progress */}
      <div className="mb-5">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-zinc-700">
            {completed}/{tasks.length} completed
          </span>
          <span className="text-zinc-400 text-xs">
            {progressPct === 100 ? 'All done! 🎉' : `${Math.round(progressPct)}%`}
          </span>
        </div>
        <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-2">
        {tasks.map(task => (
          <button
            key={task.key}
            onClick={() => toggle(task)}
            disabled={busyKey === task.key}
            className={`w-full text-left rounded-lg border p-4 transition-colors disabled:opacity-60 ${
              task.done
                ? 'border-green-200 bg-green-50/60'
                : 'border-zinc-200 bg-white hover:border-zinc-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 text-xs font-bold ${
                  task.done
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-zinc-300 bg-white text-transparent'
                }`}
              >
                ✓
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      task.done ? 'text-zinc-400 line-through' : 'text-zinc-900'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                    {CATEGORY_LABELS[task.category] ?? task.category}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${task.done ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {task.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  )
}
