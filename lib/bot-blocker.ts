/**
 * Bot blocker — set directives for which AI systems can use your content
 * for training, without code. Rules are stored in Supabase (`bot_rules`)
 * and rendered into robots.txt. Unblocked (allowed) bots are simply not
 * mentioned — their access stays the site default (allowed).
 */
import { supabaseAdmin } from './supabase-server'

export interface AIBot {
  userAgent: string
  name: string
  owner: string
  description: string
}

/** The AI systems worth controlling, with what each does with crawled content */
export const KNOWN_AI_BOTS: AIBot[] = [
  { userAgent: 'GPTBot', name: 'GPTBot', owner: 'OpenAI', description: 'Crawls content for training OpenAI models' },
  { userAgent: 'ChatGPT-User', name: 'ChatGPT User', owner: 'OpenAI', description: 'Fetches pages when a ChatGPT user opens a link' },
  { userAgent: 'OAI-SearchBot', name: 'OAI-SearchBot', owner: 'OpenAI', description: 'Powers ChatGPT search results' },
  { userAgent: 'ClaudeBot', name: 'ClaudeBot', owner: 'Anthropic', description: 'Crawls content for training Claude' },
  { userAgent: 'Claude-Web', name: 'Claude Web', owner: 'Anthropic', description: 'Fetches pages for Claude users' },
  { userAgent: 'Google-Extended', name: 'Google Extended', owner: 'Google', description: 'Trains Gemini; does not affect search ranking' },
  { userAgent: 'CCBot', name: 'CCBot', owner: 'Common Crawl', description: 'Builds open datasets many AI models train on' },
  { userAgent: 'Bytespider', name: 'Bytespider', owner: 'ByteDance', description: 'Crawls for TikTok/Doubao AI training' },
  { userAgent: 'PerplexityBot', name: 'PerplexityBot', owner: 'Perplexity', description: 'Answers search with your content' },
  { userAgent: 'Amazonbot', name: 'Amazonbot', owner: 'Amazon', description: 'Feeds Alexa and Amazon AI' },
  { userAgent: 'Applebot-Extended', name: 'Applebot Extended', owner: 'Apple', description: 'Trains Apple Intelligence models' },
  { userAgent: 'meta-externalagent', name: 'Meta AI Agent', owner: 'Meta', description: 'Trains Meta AI models' }
]

export interface BotRule {
  userAgent: string
  name: string
  owner: string
  description: string
  allowed: boolean
  source: 'database' | 'default'
}

export interface BotRulesResult {
  available: boolean
  rules: BotRule[]
  blockedCount: number
  error?: string
}

const g = globalThis as unknown as { __ecoBotRules?: { data: BotRulesResult; ts: number } }
const CACHE_TTL = 60 * 1000

function isMissingTable(message: string): boolean {
  return message.includes('42P01') || /does not exist/i.test(message)
}

export async function getBotRules(force = false): Promise<BotRulesResult> {
  const cached = g.__ecoBotRules
  if (!force && cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data
  }

  let dbBlocked = new Set<string>()
  let available = true
  let error: string | undefined

  const { data, error: dbError } = await supabaseAdmin
    .from('bot_rules')
    .select('user_agent, allowed')

  if (dbError) {
    if (isMissingTable(dbError.message)) {
      available = false
      error = 'bot_rules table not created yet — run supabase/migrations/20261209150000_add_bot_rules.sql'
    } else {
      console.error('[bot-blocker] db error:', dbError.message)
      error = dbError.message
    }
  } else {
    for (const row of (data ?? []) as { user_agent: string; allowed: boolean }[]) {
      if (!row.allowed) dbBlocked.add(row.user_agent)
      else dbBlocked.delete(row.user_agent)
    }
  }

  const rules: BotRule[] = KNOWN_AI_BOTS.map(bot => ({
    userAgent: bot.userAgent,
    name: bot.name,
    owner: bot.owner,
    description: bot.description,
    allowed: !dbBlocked.has(bot.userAgent),
    source: dbBlocked.has(bot.userAgent) || data?.some((r: { user_agent: string }) => r.user_agent === bot.userAgent) ? 'database' : 'default'
  }))

  const result: BotRulesResult = {
    available,
    rules,
    blockedCount: rules.filter(r => !r.allowed).length,
    ...(error ? { error } : {})
  }

  g.__ecoBotRules = { data: result, ts: Date.now() }
  return result
}

/**
 * The robots.txt rules for AI bots — one rule per blocked bot.
 * Allowed bots stay unmentioned (site default: allowed).
 */
export async function getBotRobotsRules(): Promise<
  { userAgent: string; allow: string; disallow: string[] }[]
> {
  const { rules } = await getBotRules()
  return rules
    .filter(rule => !rule.allowed)
    .map(rule => ({ userAgent: rule.userAgent, allow: '', disallow: ['/'] }))
}

export async function setBotRule(
  userAgent: string,
  allowed: boolean
): Promise<{ success: boolean; error?: string }> {
  const known = KNOWN_AI_BOTS.find(b => b.userAgent === userAgent)
  if (!known) return { success: false, error: `Unknown bot: ${userAgent}` }

  const { error } = await supabaseAdmin
    .from('bot_rules')
    .upsert(
      { user_agent: userAgent, allowed, updated_at: new Date().toISOString() },
      { onConflict: 'user_agent' }
    )

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'bot_rules table not created yet — run the migration first' }
    }
    console.error('[bot-blocker] save error:', error.message)
    return { success: false, error: error.message }
  }

  g.__ecoBotRules = undefined
  return { success: true }
}
