'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AuthRedirect() {
  const router = useRouter()

  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const params = new URLSearchParams(hash.substring(1))
      const type = params.get('type')
      const accessToken = params.get('access_token')

      // Redirect to appropriate auth pages based on hash parameters
      if (type === 'recovery' && accessToken) {
        router.replace('/admin/reset-password' + hash)
      } else if (type === 'signup' && accessToken) {
        router.replace('/admin/register' + hash)
      } else if (type === 'magiclink' && accessToken) {
        router.replace('/admin/login' + hash)
      }
    }
  }, [router])

  return null
}
