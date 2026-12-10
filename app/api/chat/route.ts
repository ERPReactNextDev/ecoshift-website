import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const clean = (v: unknown, max = 200) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null

// POST /api/chat — visitor sends a message
// body: { visitor_id, name?, email?, content }
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const visitorId = clean(body.visitor_id, 64)
    const content = clean(body.content, 2000)
    const name = clean(body.name, 120)
    const email = clean(body.email, 200)

    if (!visitorId || !content) {
      return NextResponse.json({ error: 'Missing visitor_id or content' }, { status: 400 })
    }

    const now = new Date().toISOString()

    // Find or create the visitor's conversation
    const { data: existing } = await supabaseAdmin
      .from('website_conversations')
      .select('id')
      .eq('visitor_id', visitorId)
      .maybeSingle()

    const isNewConversation = !existing?.id
    let conversationId = existing?.id as string | undefined
    if (conversationId) {
      await supabaseAdmin
        .from('website_conversations')
        .update({
          last_message_at: now,
          ...(name ? { visitor_name: name } : {}),
          ...(email ? { visitor_email: email } : {}),
        })
        .eq('id', conversationId)
    } else {
      const { data: created, error } = await supabaseAdmin
        .from('website_conversations')
        .insert({
          visitor_id: visitorId,
          visitor_name: name,
          visitor_email: email,
          status: 'open',
          last_message_at: now,
        })
        .select('id')
        .single()
      if (error) throw error
      conversationId = created.id
    }

    const { data: message, error: msgError } = await supabaseAdmin
      .from('website_messages')
      .insert({
        conversation_id: conversationId,
        sender_type: 'visitor',
        sender_id: visitorId,
        sender_name: name || 'Website visitor',
        content,
        message_type: 'text',
      })
      .select()
      .single()
    if (msgError) throw msgError

    // Auto-reply: fire once, on the visitor's first message, when enabled
    // in the Ecodesk message inbox settings.
    if (isNewConversation) {
      const { data: settings } = await supabaseAdmin
        .from('website_chat_settings')
        .select('auto_reply_enabled, auto_reply_message, auto_reply_name')
        .eq('id', true)
        .maybeSingle()

      if (settings?.auto_reply_enabled && settings.auto_reply_message?.trim()) {
        await supabaseAdmin
          .from('website_messages')
          .insert({
            conversation_id: conversationId,
            sender_type: 'agent',
            sender_id: 'auto-reply',
            sender_name: settings.auto_reply_name || 'Ecoshift Team',
            content: settings.auto_reply_message.trim(),
            message_type: 'text',
          })
      }
    }

    return NextResponse.json({ success: true, message }, { status: 201 })
  } catch (error: any) {
    console.error('[POST /api/chat]', error)
    return NextResponse.json({ error: error?.message || 'Failed to send message' }, { status: 500 })
  }
}

// GET /api/chat?visitor_id=... — visitor fetches their thread + unread agent replies
export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams
    const visitorId = clean(params.get('visitor_id'), 64)
    const markRead = params.get('mark_read') === '1'
    if (!visitorId) {
      return NextResponse.json({ error: 'Missing visitor_id' }, { status: 400 })
    }

    const { data: conv } = await supabaseAdmin
      .from('website_conversations')
      .select('id, visitor_last_read_at, status')
      .eq('visitor_id', visitorId)
      .maybeSingle()

    if (!conv) {
      return NextResponse.json({ messages: [], unread: 0 })
    }

    const { data: messages } = await supabaseAdmin
      .from('website_messages')
      .select('*')
      .eq('conversation_id', conv.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: true })

    const lastRead = conv.visitor_last_read_at ? new Date(conv.visitor_last_read_at).getTime() : 0
    const unread = (messages || []).filter(
      (m: any) => m.sender_type === 'agent' && new Date(m.created_at).getTime() > lastRead
    ).length

    if (markRead) {
      await supabaseAdmin
        .from('website_conversations')
        .update({ visitor_last_read_at: new Date().toISOString() })
        .eq('id', conv.id)
    }

    return NextResponse.json({ messages: messages || [], unread, status: conv.status })
  } catch (error: any) {
    console.error('[GET /api/chat]', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch messages' }, { status: 500 })
  }
}
