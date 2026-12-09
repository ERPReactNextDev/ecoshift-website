'use client'

import { useState } from 'react'

interface Props {
  url: string
}

export default function IndexNowButton({ url }: Props) {
  const [state, setState] = useState<'idle' | 'pinging' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function ping() {
    setState('pinging')
    setMessage('')
    try {
      const res = await fetch('/api/admin/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: [url] })
      })
      const data = await res.json()
      if (data.errors?.includes('INDEXNOW_KEY not configured')) {
        setState('error')
        setMessage('INDEXNOW_KEY is not configured. Add it to your environment variables.')
      } else if (data.success) {
        setState('done')
        setMessage(`Pinged ${data.pinged} endpoint${data.pinged !== 1 ? 's' : ''} successfully.`)
      } else {
        setState('error')
        setMessage(data.errors?.join('; ') || 'Ping failed.')
      }
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'Unexpected error')
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={ping}
        disabled={state === 'pinging'}
        className="btn-primary px-4 py-2 text-sm w-fit disabled:opacity-50"
      >
        {state === 'pinging' ? 'Pinging…' : '↗ Ping search engines now'}
      </button>
      {message && (
        <p className={`text-xs ${state === 'done' ? 'text-green-700' : 'text-red-600'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
