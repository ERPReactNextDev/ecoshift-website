'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone } from 'lucide-react'

const linkClass = 'text-sm text-slate-500 transition-colors hover:text-brand-700'

/**
 * Footer with email signup and links
 */
export default function Footer() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle email submission
    console.log('Email submitted:', email)
    setEmail('')
  }

  return (
    <footer className="w-full border-t border-slate-200 bg-white" aria-labelledby="footer-heading">
      <div className="w-full px-6 py-14 sm:px-10 lg:px-16">
        {/* Email Signup */}
        <div className="mb-12 text-center sm:mb-14">
          <h2 id="footer-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Never miss Ecoshift product updates
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-base text-slate-500 sm:text-lg">
            Stay ahead with our latest solutions, innovations, and project-ready tools.
          </p>
          <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-700 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-300 sm:flex-1"
            />
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2"
            >
              Sign Up
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Logo & Tagline */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo/ecoshift.png"
                alt="Ecoshift Corporation"
                width={140}
                height={40}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Energy-efficient lighting and electrical solutions for businesses and communities across the Philippines.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Together, let's choose the brighter choice for every Filipino, one community at a time.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Explore</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/products" className={linkClass}>All Products</Link></li>
              <li><Link href="/quote" className={linkClass}>Request a Quote</Link></li>
              <li><Link href="/projects" className={linkClass}>Projects</Link></li>
              <li><Link href="/blog" className={linkClass}>Blog</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Company</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/about" className={linkClass}>About Us</Link></li>
              <li><Link href="/branches" className={linkClass}>Our Branches</Link></li>
              <li><Link href="/careers" className={linkClass}>Careers</Link></li>
              <li><Link href="/contact" className={linkClass}>Contact</Link></li>
              <li><Link href="/privacy" className={linkClass}>Privacy</Link></li>
            </ul>
          </div>

          {/* Get in Touch */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Get in Touch</h3>
            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href="mailto:info@ecoshiftcorp.com" className={linkClass}>
                  info@ecoshiftcorp.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href="tel:+63288888888" className={linkClass}>
                  +63 (2) 8888-8888
                </a>
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Need a quote for your next project? We'll respond within one business day.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 border-t border-slate-200 pt-8 text-center text-sm text-slate-400">
          <p>&copy; {new Date().getFullYear()} Ecoshift Corporation. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
