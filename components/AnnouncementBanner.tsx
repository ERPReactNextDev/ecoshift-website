'use client'

import { useEffect, useState } from 'react'
import { Info, AlertTriangle, CheckCircle, AlertCircle, X } from 'lucide-react'

interface Announcement {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
}

const STORAGE_KEY = 'dismissed-announcement'

const typeStyles = {
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-900',
    icon: Info,
    iconColor: 'text-blue-600',
  },
  warning: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-900',
    icon: AlertTriangle,
    iconColor: 'text-yellow-600',
  },
  success: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-900',
    icon: CheckCircle,
    iconColor: 'text-green-600',
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
}

export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if this announcement was already dismissed
    const fetchAnnouncement = async () => {
      try {
        const res = await fetch('/api/announcements', { cache: 'no-store' })
        const data = await res.json()
        if (data.announcement) {
          const dismissedId = localStorage.getItem(STORAGE_KEY)
          if (dismissedId !== data.announcement.id) {
            setAnnouncement(data.announcement)
          }
        }
      } catch (err) {
        console.error('Error fetching announcement:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAnnouncement()
  }, [])

  const handleDismiss = () => {
    if (announcement) {
      localStorage.setItem(STORAGE_KEY, announcement.id)
      setDismissed(true)
    }
  }

  if (loading || !announcement || dismissed) {
    return null
  }

  const style = typeStyles[announcement.type] || typeStyles.info
  const Icon = style.icon

  return (
    <div className={`relative ${style.bg} ${style.border} border-b`}>
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold ${style.text}`}>{announcement.title}</p>
            <p className={`text-sm ${style.text} opacity-90 mt-0.5`}>{announcement.message}</p>
          </div>
          <button
            onClick={handleDismiss}
            className={`shrink-0 rounded-lg p-1 transition-colors ${style.text} opacity-60 hover:opacity-100 hover:bg-black/5`}
            aria-label="Dismiss announcement"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
