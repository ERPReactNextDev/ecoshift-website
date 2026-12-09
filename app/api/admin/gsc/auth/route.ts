import { NextRequest, NextResponse } from 'next/server'
import { getGSCAuthUrl } from '@/lib/gsc-api'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { url, state } = await getGSCAuthUrl()
    return NextResponse.json({ url, state })
  } catch (error) {
    console.error('GSC auth error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate auth URL' },
      { status: 500 }
    )
  }
}
