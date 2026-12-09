/**
 * SEO task list — the canonical SEO tasks for the site. Task definitions
 * live here in code; the completion state is stored in Supabase
 * (seo_tasks table, keyed by task_key).
 *
 * If the table has not been created yet, state functions report
 * `available: false` — never fabricated.
 */
import { supabaseAdmin } from './supabase-server'

export interface SEOTaskDef {
  key: string
  title: string
  description: string
  category: 'setup' | 'content' | 'technical' | 'social' | 'structure'
  /** Suggested order */
  order: number
}

export const SEO_TASKS: SEOTaskDef[] = [
  {
    key: 'sitemap-submitted',
    title: 'Submit your sitemap to Google Search Console',
    description: 'Add https://ecoshift-corporation.vercel.app/sitemap.xml in Search Console so Google can discover every page.',
    category: 'setup',
    order: 1
  },
  {
    key: 'gsc-verified',
    title: 'Verify site ownership in Google Search Console',
    description: 'Set NEXT_PUBLIC_GSC_VERIFICATION in your environment variables to complete verification.',
    category: 'setup',
    order: 2
  },
  {
    key: 'indexnow-configured',
    title: 'Configure IndexNow for instant re-crawling',
    description: 'Generate a key at bing.com/indexnow, set INDEXNOW_KEY in env vars, and add public/<key>.txt.',
    category: 'technical',
    order: 3
  },
  {
    key: 'cornerstone-marked',
    title: 'Mark your cornerstone content',
    description: 'Analyze your most important pages in the SEO checker and mark them as cornerstone for stricter assessment.',
    category: 'content',
    order: 4
  },
  {
    key: 'orphan-pages-fixed',
    title: 'Fix orphan pages (no internal links pointing to them)',
    description: 'Run a full site audit; every page should have at least one internal link pointing to it.',
    category: 'structure',
    order: 5
  },
  {
    key: 'og-complete',
    title: 'Complete Open Graph data on all key pages',
    description: 'Every page needs og:title, og:description, og:image, and og:url for social sharing previews.',
    category: 'social',
    order: 6
  },
  {
    key: 'x-cards-complete',
    title: 'Add X (Twitter) card data',
    description: 'Each page should have a twitter:card summary_large_image tag with title, description, and image.',
    category: 'social',
    order: 7
  },
  {
    key: 'slack-byline',
    title: 'Add Slack author byline and reading time to articles',
    description: 'Blog posts should carry twitter:label1/data1 (Written by) and label2/data2 (Reading time).',
    category: 'social',
    order: 8
  },
  {
    key: 'schema-graph-complete',
    title: 'Ship the single schema.org graph on all pages',
    description: 'Organization, WebSite, WebPage, BreadcrumbList, Product/Article — one @graph per page, linked by @id.',
    category: 'technical',
    order: 9
  },
  {
    key: 'inclusive-language-checked',
    title: 'Run the inclusive language analysis on all pages',
    description: 'Full site audit flags non-inclusive phrasing; replace flagged terms with the suggested alternatives.',
    category: 'content',
    order: 10
  },
  {
    key: 'site-connections-verified',
    title: 'Verify your site with search engine tools',
    description: 'Add verification codes for Google Search Console, Bing Webmaster Tools, Ahrefs, Baidu, Pinterest, and Yandex in Site Connections below.',
    category: 'setup',
    order: 11
  }
]

export interface SEOTaskList {
  available: boolean
  tasks: (SEOTaskDef & { done: boolean; updated_at: string | null })[]
  completed: number
  total: number
  error?: string
}

function isMissingTable(message: string): boolean {
  return message.includes('42P01') || /does not exist/i.test(message)
}

export async function getSEOTaskList(): Promise<SEOTaskList> {
  const { data, error } = await supabaseAdmin
    .from('seo_tasks')
    .select('task_key, done, updated_at')

  if (error) {
    if (isMissingTable(error.message)) {
      return {
        available: false,
        tasks: SEO_TASKS.map(t => ({ ...t, done: false, updated_at: null })),
        completed: 0,
        total: SEO_TASKS.length,
        error: 'seo_tasks table not created yet — run supabase/migrations/20261209120000_add_seo_tasks.sql'
      }
    }
    console.error('[seo-tasks] list error:', error.message)
    return {
      available: false,
      tasks: SEO_TASKS.map(t => ({ ...t, done: false, updated_at: null })),
      completed: 0,
      total: SEO_TASKS.length,
      error: error.message
    }
  }

  const state = new Map<string, { done: boolean; updated_at: string | null }>()
  for (const row of (data ?? []) as { task_key: string; done: boolean; updated_at: string | null }[]) {
    state.set(row.task_key, { done: row.done, updated_at: row.updated_at })
  }

  const tasks = SEO_TASKS
    .map(t => {
      const s = state.get(t.key)
      return { ...t, done: s?.done ?? false, updated_at: s?.updated_at ?? null }
    })
    .sort((a, b) => a.order - b.order)

  return {
    available: true,
    tasks,
    completed: tasks.filter(t => t.done).length,
    total: tasks.length
  }
}

export async function setTaskDone(
  taskKey: string,
  done: boolean
): Promise<{ success: boolean; error?: string }> {
  const def = SEO_TASKS.find(t => t.key === taskKey)
  if (!def) return { success: false, error: `Unknown task: ${taskKey}` }

  const { error } = await supabaseAdmin
    .from('seo_tasks')
    .upsert(
      { task_key: taskKey, done, updated_at: new Date().toISOString() },
      { onConflict: 'task_key' }
    )

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'seo_tasks table not created yet — run the migration first' }
    }
    console.error('[seo-tasks] update error:', error.message)
    return { success: false, error: error.message }
  }
  return { success: true }
}
