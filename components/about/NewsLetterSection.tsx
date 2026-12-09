'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: send to your newsletter endpoint
    console.log('Email submitted:', email)
    setEmail('')
    setDone(true)
  }

  return (
    <section aria-labelledby="newsletter-heading" className="mt-16 bg-[#03301a] px-4 py-14 text-center sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <h2 id="newsletter-heading" className="text-3xl font-extrabold tracking-tight text-white sm:text-[38px] sm:leading-tight">
          Never miss Ecoshift product updates
        </h2>
        <p className="mt-3 text-[15px] text-[#bbf7d0]">Stay ahead with our latest solutions, innovations, and project-ready tools.</p>

        <form onSubmit={onSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="h-12 flex-1 rounded-full bg-white px-5 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#fcd34d]"
          />
          <button type="submit" className="h-12 rounded-full bg-[#fcd34d] px-6 text-sm font-bold text-[#052e16] hover:bg-[#fbbf24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            Sign Up
          </button>
        </form>

        <p role="status" className="mt-4 text-xs text-[#bbf7d0]">
          {done ? (
            'Thanks for subscribing!'
          ) : (
            <>
              By subscribing you agree to the{' '}
              <Link href="/terms" className="underline">Terms of Service</Link> and{' '}
              <Link href="/privacy" className="underline">Privacy Policy</Link>.
            </>
          )}
        </p>
      </div>
    </section>
  )
}