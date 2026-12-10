import { NextRequest, NextResponse } from 'next/server'
import { getSEOTaskList, setTaskDone } from '@/lib/seo-tasks'
import { requireStaffOrSeo } from '@/lib/require-role'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await requireStaffOrSeo('seo'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const list = await getSEOTaskList()
  return NextResponse.json(list, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  if (!(await requireStaffOrSeo('seo'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const taskKey = typeof body?.taskKey === 'string' ? body.taskKey : ''
  const done = Boolean(body?.done)

  if (!taskKey) {
    return NextResponse.json({ error: 'taskKey is required' }, { status: 400 })
  }

  const result = await setTaskDone(taskKey, done)
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }
  return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
}
