'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X, Loader2, ChevronDown } from 'lucide-react'

interface ChatMessage {
  id: string
  sender_type: 'visitor' | 'agent'
  sender_id: string
  sender_name: string | null
  content: string
  created_at: string
}

const VID_KEY = 'ecoshift_chat_vid'
const PROFILE_KEY = 'ecoshift_chat_profile'
const TEASER_KEY = 'ecoshift_chat_teaser'
const POLL_OPEN_MS = 4000
const POLL_IDLE_MS = 15000

const fmtTime = (iso: string) => {
  const d = new Date(iso)
  return isNaN(d.getTime())
    ? ''
    : d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true })
}

const getVisitorId = () => {
  try {
    let id = localStorage.getItem(VID_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(VID_KEY, id)
    }
    return id
  } catch {
    return 'anon'
  }
}

const getProfile = (): { name: string; email: string } | null => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const QUICK_REPLIES = [
  'Request a quote',
  'Product inquiry',
  'Branch locations',
  'Warranty info'
]

export default function ChatWidget() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [visitorId] = useState(getVisitorId)
  const [profile, setProfile] = useState<{ name: string; email: string } | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [unread, setUnread] = useState(0)
  const [showTeaser, setShowTeaser] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setProfile(getProfile())
    setIsAdmin(window.location.pathname.startsWith('/admin'))

    // Proactive teaser bubble — once per browser session, after a short delay
    try {
      if (!sessionStorage.getItem(TEASER_KEY)) {
        const t = setTimeout(() => setShowTeaser(true), 6000)
        return () => clearTimeout(t)
      }
    } catch {}
  }, [])

  const dismissTeaser = () => {
    setShowTeaser(false)
    try { sessionStorage.setItem(TEASER_KEY, '1') } catch {}
  }

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/chat?visitor_id=${encodeURIComponent(visitorId)}${open ? '&mark_read=1' : ''}`
      )
      const data = await res.json()
      setMessages(data.messages || [])
      setUnread((u) => (open ? 0 : (data.unread ?? u)))
    } catch {}
  }, [visitorId, open])

  useEffect(() => {
    fetchMessages()
    const t = setInterval(fetchMessages, open ? POLL_OPEN_MS : POLL_IDLE_MS)
    return () => clearInterval(t)
  }, [fetchMessages, open])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, open, minimized])

  const startChat = () => {
    const p = {
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 200)
    }
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
    } catch {}
    setProfile(p)
  }

  const send = async (preset?: string) => {
    const content = (preset ?? draft).trim()
    if (!content || sending) return
    setSending(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          name: profile?.name || undefined,
          email: profile?.email || undefined,
          content
        })
      })
      if (res.ok) {
        setDraft('')
        await fetchMessages()
      }
    } catch {} finally {
      setSending(false)
    }
  }

  const needsProfile = open && !profile

  if (isAdmin) return null

  return (
    <>
      {/* Proactive teaser bubble — invites visitors to start a chat */}
      {showTeaser && !open && (
        <div className="fixed bottom-36 right-6 z-40 w-64 animate-[chatTeaserIn_.4s_ease-out]">
          <div className="relative rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl">
            <button
              type="button"
              onClick={dismissTeaser}
              aria-label="Dismiss"
              className="absolute right-2 top-2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <p className="text-sm font-bold text-zinc-900">Hi there!</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Questions about our LED &amp; solar products? Chat with us — we&rsquo;re happy to help!
            </p>
            <button
              type="button"
              onClick={() => { dismissTeaser(); setOpen(true); setMinimized(false); setUnread(0) }}
              className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Start chatting
            </button>
          </div>
          <div className="absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 border-b border-r border-zinc-200 bg-white" />
        </div>
      )}

      {/* Floating chat button — right side, stacked above the scroll-to-top widget */}
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setMinimized(false)
          if (!open) setUnread(0)
        }}
        aria-label="Chat with us"
        className="fixed bottom-20 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        {!open && unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Chat panel */}
      {open && !minimized && (
        <div className="fixed bottom-32 right-6 z-40 flex h-[min(560px,calc(100vh-9rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.25)]">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-zinc-100 bg-brand-600 px-5 py-4 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <MessageCircle className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold">Chat with us</p>
              <p className="text-[11px] text-white/80">We typically reply within a few minutes</p>
            </div>
            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label="Minimize chat"
              className="rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {needsProfile ? (
            /* Intro / profile step */
            <div className="flex flex-1 flex-col justify-center gap-4 p-6">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-zinc-900">Hi! How can we help?</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Leave your name and email so our team can follow up if needed
                </p>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  maxLength={120}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  maxLength={200}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
              <button
                type="button"
                onClick={startChat}
                className="inline-flex h-11 items-center justify-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Start chatting
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = { name: '', email: '' }
                  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)) } catch {}
                  setProfile(p)
                }}
                className="text-xs font-medium text-zinc-500 hover:text-brand-700"
              >
                Skip — continue as guest
              </button>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto bg-zinc-50 px-4 py-4">
                {messages.length === 0 && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-3.5 py-2.5 text-[13px] text-zinc-800">
                      <p className="font-bold text-[10px] uppercase tracking-wide text-brand-700">Ecoshift Team</p>
                      <p className="mt-0.5 whitespace-pre-wrap">
                        Hi{profile?.name ? ` ${profile.name.trim().split(/\s+/)[0]}` : ''}! 👋 How can we help you today?
                      </p>
                    </div>
                  </div>
                )}
                {messages.length === 0 ? (
                  <p className="pt-2 text-center text-[11px] text-zinc-400">
                    Tap a suggestion below or type your message
                  </p>
                ) : null}
                {messages.map((m) => {
                  const mine = m.sender_type === 'visitor'
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px] ${
                            mine
                              ? 'rounded-br-md bg-brand-600 text-white'
                              : 'rounded-bl-md border border-zinc-200 bg-white text-zinc-800'
                          }`}
                        >
                          {!mine && m.sender_name && (
                            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
                              {m.sender_name}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap break-words">{m.content}</p>
                          <p className={`mt-1 text-right text-[10px] ${mine ? 'text-white/70' : 'text-zinc-400'}`}>
                            {fmtTime(m.created_at)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
              </div>

              {/* Composer */}
              <div className="border-t border-zinc-100 bg-white p-3">
                {messages.length === 0 && (
                  <div className="mb-2.5 flex flex-wrap gap-1.5">
                    {QUICK_REPLIES.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => send(q)}
                        disabled={sending}
                        className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 transition-colors hover:bg-brand-100 disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        send()
                      }
                    }}
                    placeholder="Type a message…"
                    rows={1}
                    maxLength={2000}
                    className="max-h-28 flex-1 resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-[13px] text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => send()}
                    disabled={sending || !draft.trim()}
                    aria-label="Send message"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Minimized bar */}
      {open && minimized && (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="fixed bottom-32 right-6 z-40 flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition-transform hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" />
          Chat with us
          {unread > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold">
              {unread}
            </span>
          )}
        </button>
      )}
    </>
  )
}
