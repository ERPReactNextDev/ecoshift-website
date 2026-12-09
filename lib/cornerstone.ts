/**
 * Cornerstone content store (Supabase: cornerstone_pages table).
 * Marks the site's most important pages so the SEO checker can analyze
 * them more strictly and the site audit can prioritize them.
 *
 * If the table has not been created yet (migration not applied), every
 * function reports `available: false` with an empty list — never
 * fabricated data.
 */
import { supabaseAdmin } from './supabase-server'

export interface CornerstonePage {
  id: string
  page_path: string
  page_title: string | null
  page_type: string | null
  marked_at: string
}

export interface CornerstoneList {
  available: boolean
  pages: CornerstonePage[]
  error?: string
}

const TABLE = 'cornerstone_pages'

/** Table-missing detection: Postgres error code 42P01 = undefined_table */
function isMissingTable(message: string): boolean {
  return message.includes('42P01') || /does not exist/i.test(message)
}

export async function getCornerstonePages(): Promise<CornerstoneList> {
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select('id, page_path, page_title, page_type, marked_at')
    .order('marked_at', { ascending: false })

  if (error) {
    if (isMissingTable(error.message)) {
      return { available: false, pages: [], error: 'cornerstone_pages table not created yet — run supabase/migrations/20261209100000_add_cornerstone_pages.sql' }
    }
    console.error('[cornerstone] list error:', error.message)
    return { available: false, pages: [], error: error.message }
  }

  return { available: true, pages: (data ?? []) as CornerstonePage[] }
}

/** Normalize a URL or path to a site-relative path, e.g. /products/chairs */
export function normalizePath(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.pathname.replace(/\/$/, '') || '/'
  } catch {
    const trimmed = url.trim()
    if (!trimmed) return '/'
    return (trimmed.startsWith('/') ? trimmed : `/${trimmed}`).replace(/\/$/, '') || '/'
  }
}

export async function isCornerstone(url: string): Promise<{ available: boolean; marked: boolean }> {
  const list = await getCornerstonePages()
  if (!list.available) return { available: false, marked: false }
  const path = normalizePath(url)
  return { available: true, marked: list.pages.some(p => p.page_path === path) }
}

export async function markCornerstone(
  url: string,
  title: string | null,
  pageType: string
): Promise<{ success: boolean; error?: string }> {
  const page_path = normalizePath(url)
  const { error } = await supabaseAdmin
    .from(TABLE)
    .upsert({ page_path, page_title: title, page_type: pageType }, { onConflict: 'page_path' })

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'cornerstone_pages table not created yet — run the migration first' }
    }
    console.error('[cornerstone] mark error:', error.message)
    return { success: false, error: error.message }
  }
  return { success: true }
}

export async function unmarkCornerstone(url: string): Promise<{ success: boolean; error?: string }> {
  const page_path = normalizePath(url)
  const { error } = await supabaseAdmin.from(TABLE).delete().eq('page_path', page_path)

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'cornerstone_pages table not created yet — run the migration first' }
    }
    console.error('[cornerstone] unmark error:', error.message)
    return { success: false, error: error.message }
  }
  return { success: true }
}
