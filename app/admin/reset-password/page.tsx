'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase-browser'
import { Leaf } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    // Check if we have the recovery token in the URL hash
    const hash = window.location.hash
    const params = new URLSearchParams(hash.substring(1))
    const accessToken = params.get('access_token')
    const type = params.get('type')

    if (accessToken && type === 'recovery') {
      setHasToken(true)
    } else {
      setError('Invalid or expired reset link. Please request a new password reset.')
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const hash = window.location.hash
      const params = new URLSearchParams(hash.substring(1))
      const accessToken = params.get('access_token')

      if (!accessToken) {
        setError('Invalid reset token')
        return
      }

      const supabase = createSupabaseBrowserClient()
      const { error: updateError } = await supabase.auth.updateUser({
        password
      })

      if (updateError) {
        setError(updateError.message)
        return
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/login')
      }, 2000)
    } catch {
      setError('Failed to reset password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!hasToken && !error) {
    return (
      <div className="flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-300 mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-500">Loading...</p>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2 text-brand-700 font-bold text-xl">
            <Leaf className="h-7 w-7 text-brand-600" />
            Ecoshift Corporation
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 text-center">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-zinc-900 mb-2">Password Reset Successful</h1>
          <p className="text-sm text-zinc-500 mb-4">You can now sign in with your new password.</p>
          <p className="text-xs text-zinc-400">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center gap-2 text-brand-700 font-bold text-xl">
          <Leaf className="h-7 w-7 text-brand-600" />
          Ecoshift Corporation
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6">
        <h1 className="text-xl font-bold text-zinc-900 mb-1">Reset Password</h1>
        <p className="text-sm text-zinc-500 mb-6">Enter your new password below</p>
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm font-medium text-zinc-700">New Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="At least 6 characters"
              disabled={!hasToken}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="confirmPassword" className="text-sm font-medium text-zinc-700">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Re-enter password"
              disabled={!hasToken}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !hasToken}
            className="bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors disabled:opacity-60"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
      <p className="mt-6 text-center text-xs text-zinc-400">
        <a href="/admin/login" className="hover:text-zinc-600 transition-colors">
          ← Back to login
        </a>
      </p>
    </div>
  )
}
