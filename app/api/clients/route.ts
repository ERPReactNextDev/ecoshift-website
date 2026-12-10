import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error) throw error

    return NextResponse.json({ clients: data })
  } catch (error) {
    console.error('[api/clients] GET error:', error)
    return NextResponse.json({ clients: [] }, { status: 500 })
  }
}
