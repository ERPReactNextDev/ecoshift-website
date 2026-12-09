'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Script from 'next/script'

type ConsentChoice = 'allow' | 'reject'
const CONSENT_KEY = 'ecoshift-analytics-consent'
const OPEN_PREFERENCES_EVENT = 'ecoshift:open-cookie-preferences'

export default function CookieConsent({ analyticsId }: { analyticsId?: string }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY)
      if (saved === 'allow' || saved === 'reject') setChoice(saved)
    } catch (error) {
      console.error('[cookie-consent] Could not read saved analytics preference:', error)
    }

    const openPreferences = () => setChoice(null)
    window.addEventListener(OPEN_PREFERENCES_EVENT, openPreferences)
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, openPreferences)
  }, [])

  function choose(value: ConsentChoice) {
    try {
      window.localStorage.setItem(CONSENT_KEY, value)
    } catch (error) {
      console.error('[cookie-consent] Could not save analytics preference:', error)
    }
    setChoice(value)
  }

  return (
    <>
      {analyticsId && choice === 'allow' && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${analyticsId}', { anonymize_ip: true });
          `}</Script>
        </>
      )}

      {analyticsId && choice === null && (
        <aside
          aria-labelledby="cookie-consent-title"
          className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-white/95 p-5 shadow-2xl backdrop-blur sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <h2 id="cookie-consent-title" className="text-base font-bold text-zinc-900">
                Privacy and analytics preferences
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Essential storage supports sign-in and your quote basket. Google Analytics is optional and loads only if you allow it. Read our{' '}
                <Link href="/privacy" className="font-semibold text-brand-700 underline underline-offset-2">
                  Privacy Policy
                </Link>.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => choose('reject')}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Reject analytics
              </button>
              <button
                type="button"
                onClick={() => choose('allow')}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Allow analytics
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  )
}

export function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT))}
      className="mt-6 inline-flex min-h-10 items-center text-sm font-semibold text-brand-700 underline underline-offset-2"
    >
      Change cookie preferences
    </button>
  )
}
