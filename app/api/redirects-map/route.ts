import { NextResponse } from 'next/server'
import { getRedirectMap } from '@/lib/redirects'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Public merged redirect map for the middleware (edge) to consume.
 * The middleware caches this response in-process for 60s.
 */
export async function GET() {
  const map = await getRedirectMap()
  return NextResponse.json(
    { map },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
