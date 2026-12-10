import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getEdgeRedirectMap } from '@/lib/redirects-client'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect manager: merged static + DB-backed redirects (60s cache)
  const redirects = await getEdgeRedirectMap(request.nextUrl.origin)
  const target = redirects[pathname]
  if (target) {
    return NextResponse.redirect(
      new URL(target.destination, request.url),
      target.statusCode
    )
  }

  // RBAC for /admin/* (except the public login and the first-run setup page)
  if (
    pathname.startsWith('/admin') &&
    pathname !== '/admin/login' &&
    pathname !== '/admin/register' &&
    pathname !== '/admin/reset-password'
  ) {
    const response = NextResponse.next()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll() },
          setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set(name, value)
              response.cookies.set(name, value, options as Parameters<typeof response.cookies.set>[2])
            })
          }
        }
      }
    )

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      console.log('[middleware] No user found, redirecting to login')
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // Check role via profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('[middleware] Profile query error:', profileError)
    }

    if (profile?.role !== 'staff' && profile?.role !== 'admin' && profile?.role !== 'seo') {
      console.log('[middleware] Invalid role:', profile?.role, 'redirecting to login')
      return NextResponse.redirect(new URL('/admin/login?error=unauthorized', request.url))
    }

    console.log('[middleware] Access granted for user:', user.email, 'role:', profile?.role)
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api/|_next/static|_next/image|favicon.ico|.*\\..*).*)'
  ]
}
