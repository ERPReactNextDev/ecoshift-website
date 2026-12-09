'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

interface TrackEvent {
  type: 'page_visit' | 'click' | 'general_visit'
  data: {
    page_path?: string
    page_title?: string
    click_type?: string
    element_id?: string
    landing_page?: string
  }
}

// Queue for events to be sent
const eventQueue: TrackEvent[] = []
let isSending = false

async function sendEvents() {
  if (isSending || eventQueue.length === 0) return

  isSending = true
  const eventsToSend = [...eventQueue]
  eventQueue.length = 0

  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventsToSend[0]) // Send one at a time for simplicity
    })
  } catch (error) {
    // On error, put events back in queue
    eventQueue.unshift(...eventsToSend)
  } finally {
    isSending = false
  }
}

function queueEvent(event: TrackEvent) {
  eventQueue.push(event)
  // Send events with a small delay to batch them
  setTimeout(sendEvents, 100)
}

export function AnalyticsTracker() {
  const pathname = usePathname()
  const hasTrackedVisit = useRef(false)
  const hasTrackedGeneralVisit = useRef(false)

  useEffect(() => {
    // Track general visit (session) on first load
    if (!hasTrackedGeneralVisit.current) {
      hasTrackedGeneralVisit.current = true
      queueEvent({
        type: 'general_visit',
        data: {
          landing_page: pathname
        }
      })
    }
  }, [])

  useEffect(() => {
    // Track page visit on route change
    if (!hasTrackedVisit.current) {
      hasTrackedVisit.current = true
    }

    const pageTitle = document.title
    queueEvent({
      type: 'page_visit',
      data: {
        page_path: pathname,
        page_title: pageTitle
      }
    })

    // Reset the flag for next navigation
    return () => {
      hasTrackedVisit.current = false
    }
  }, [pathname])

  // Track clicks on important elements
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const button = target.closest('button')
      const link = target.closest('a')

      if (button) {
        const buttonId = button.id || button.getAttribute('data-track-id')
        const buttonType = button.getAttribute('data-track-type') || 'button'
        queueEvent({
          type: 'click',
          data: {
            click_type: buttonType,
            element_id: buttonId || undefined,
            page_path: pathname,
            page_title: document.title
          }
        })
      } else if (link) {
        const linkId = link.id || link.getAttribute('data-track-id')
        const linkType = link.getAttribute('data-track-type') || 'link'
        queueEvent({
          type: 'click',
          data: {
            click_type: linkType,
            element_id: linkId || undefined,
            page_path: pathname,
            page_title: document.title
          }
        })
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [pathname])

  return null
}
