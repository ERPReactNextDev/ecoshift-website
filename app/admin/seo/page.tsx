import type { ReactNode } from 'react'
import { analyzeSEO, type SEOAnalysisResult } from '@/lib/seo-analyzer'
import { getCornerstonePages, isCornerstone } from '@/lib/cornerstone'
import { extractSocialMeta, type ExtractedSocialMeta } from '@/lib/social-meta'
import { getSEOTaskList } from '@/lib/seo-tasks'
import { getSiteConnections } from '@/lib/site-connections'
import { listRedirects, staticRedirectMap } from '@/lib/redirects'
import { getBotRules } from '@/lib/bot-blocker'
import CornerstoneToggle from './cornerstone-toggle'
import LinkAnalysis from './link-analysis'
import IndexNowButton from './indexnow-button'
import SocialPreviews from './social-previews'
import TaskList from './task-list'
import SiteConnections from './site-connections'
import RedirectManager from './redirect-manager'
import BotBlocker from './bot-blocker'
import SeoTabs from './SeoTabs'
import { GSCConfig } from '@/components/admin/GSCConfig'

interface Props {
  searchParams: Promise<{ url?: string; keywords?: string }>
}

async function fetchPageContent(url: string): Promise<{ content: string; title: string; description: string } | null> {
  try {
    // No caching: every audit must reflect the live page, not a stale copy
    const response = await fetch(url, {
      cache: 'no-store',
      redirect: 'follow',
      headers: { 'User-Agent': 'Ecoshift-SEO-Checker/1.0' },
      signal: AbortSignal.timeout(20000)
    })
    if (!response.ok) return null
    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('text/html')) return null

    const html = await response.text()
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : ''

    let description = ''
    const metaTags = html.match(/<meta\b[^>]*>/gi) || []
    for (const tag of metaTags) {
      if (/name\s*=\s*["']description["']/i.test(tag)) {
        const contentMatch = tag.match(/content\s*=\s*["']([^"']*)["']/i)
        if (contentMatch) {
          description = contentMatch[1].trim()
          break
        }
      }
    }
    return { content: html, title, description }
  } catch {
    return null
  }
}

/* ---------- small presentational helpers ---------- */

function Card({ title, description, action, children }: {
  title: string; description?: ReactNode; action?: ReactNode; children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 px-6 pt-5">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">{title}</h2>
          {description && <p className="text-sm text-zinc-500 mt-1 max-w-3xl">{description}</p>}
        </div>
        {action}
      </div>
      <div className="px-6 pb-6 pt-4">{children}</div>
    </section>
  )
}

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div>
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="text-lg font-semibold text-zinc-900 tabular-nums">{value}</div>
      {hint && <div className="text-xs text-zinc-400">{hint}</div>}
    </div>
  )
}

function scoreTone(n: number) {
  return n >= 80 ? 'text-emerald-700' : n >= 60 ? 'text-amber-600' : 'text-rose-600'
}

function Notice({ tone, children }: { tone: 'warn' | 'ok' | 'error'; children: ReactNode }) {
  const cls = {
    warn: 'border-amber-200 bg-amber-50 text-amber-800',
    ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    error: 'border-rose-200 bg-rose-50 text-rose-800'
  }[tone]
  return <div className={`rounded-xl border p-4 text-sm ${cls}`}>{children}</div>
}

const linkBtn =
  'inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors'

export default async function AdminSEOPage({ searchParams }: Props) {
  const params = await searchParams
  const url = params.url || ''
  const keywordsParam = params.keywords || ''
  const keyphrases = keywordsParam.split(',').map(k => k.trim()).filter(Boolean).slice(0, 5)

  let analysis: SEOAnalysisResult | null = null
  let error: string | null = null
  let pageTitle = ''
  let socialMeta: ExtractedSocialMeta | null = null

  const taskList = await getSEOTaskList()
  const siteConnections = await getSiteConnections()
  const redirectList = await listRedirects()
  const botRules = await getBotRules()
  const cornerstoneList = await getCornerstonePages()
  const marked = url ? await isCornerstone(url) : { available: false, marked: false }

  if (url) {
    try {
      const pageData = await fetchPageContent(url)
      if (!pageData) {
        error = 'Failed to fetch page content. Please check the URL.'
      } else {
        pageTitle = pageData.title
        socialMeta = extractSocialMeta(pageData.content)
        analysis = analyzeSEO({
          content: pageData.content,
          title: pageData.title,
          description: pageData.description,
          keywords: keyphrases,
          url,
          html: true,
          cornerstone: marked.marked
        })
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to analyze page'
    }
  }

  /* ---------- Tab 1: Page analysis ---------- */
  const analyzer = (
    <div className="space-y-6">
      <form method="GET" className="rounded-2xl border border-zinc-200 bg-white shadow-sm p-5 flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[280px]">
          <label htmlFor="url" className="text-sm font-medium text-zinc-700">Page URL</label>
          <input id="url" type="url" name="url" defaultValue={url}
            placeholder="https://ecoshift-corporation.vercel.app/products/..."
            className="h-10 rounded-lg border border-zinc-200 bg-white text-zinc-800 placeholder:text-zinc-400 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />
        </div>
        <div className="flex flex-col gap-1.5 flex-1 min-w-[260px]">
          <label htmlFor="keywords" className="text-sm font-medium text-zinc-700">
            Keyphrases <span className="font-normal text-zinc-400">(up to 5, separated by commas)</span>
          </label>
          <input id="keywords" type="text" name="keywords" defaultValue={keywordsParam}
            placeholder="eco chairs, LED lighting Philippines, office furniture"
            className="h-10 rounded-lg border border-zinc-200 bg-white text-zinc-800 placeholder:text-zinc-400 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="h-10 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 text-sm font-medium transition-colors">Analyze</button>
          {url && <a href={url} target="_blank" rel="noopener noreferrer" className={`h-10 ${linkBtn}`}>Open page</a>}
        </div>
      </form>

      {error && <Notice tone="error">{error}</Notice>}

      {!analysis && !error && (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 py-14 text-center">
          <p className="text-sm font-medium text-zinc-700">No page analyzed yet</p>
          <p className="text-sm text-zinc-500 mt-1">Enter a page URL above to check its score, keywords, and social previews.</p>
        </div>
      )}

      {analysis && (
        <>
          {/* Score */}
          <Card
            title="Overall SEO score"
            action={url ? <CornerstoneToggle url={url} title={pageTitle} initiallyMarked={marked.marked} /> : undefined}
            description={marked.marked ? 'Cornerstone page: assessed more strictly.' : undefined}
          >
            <div className="flex flex-wrap items-center gap-8">
              <div className="relative w-32 h-32 shrink-0">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                  <circle cx="64" cy="64" r="56" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                  <circle cx="64" cy="64" r="56" strokeWidth="12" fill="none" strokeLinecap="round"
                    stroke={analysis.score.overall >= 80 ? '#22c55e' : analysis.score.overall >= 60 ? '#eab308' : '#ef4444'}
                    strokeDasharray={`${analysis.score.overall * 3.52} 352`} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-3xl font-bold ${scoreTone(analysis.score.overall)}`}>{analysis.score.overall}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-10 gap-y-4 flex-1 min-w-[260px]">
                <Stat label="Readability" value={analysis.score.readability} />
                <Stat label="Meta tags" value={analysis.score.metaTags} />
                <Stat label="Structure" value={analysis.score.structure} />
                <Stat label="Keywords" value={analysis.score.keywordDensity} />
                <Stat label="Inclusive language" value={analysis.score.inclusiveLanguage} />
                {marked.marked && <Stat label="Cornerstone (strict)" value={analysis.score.cornerstone} />}
              </div>
            </div>
          </Card>

          {/* Suggestions first: most actionable */}
          <Card title="SEO suggestions" description={`${analysis.suggestions.length} items`}>
            <div className="space-y-2.5">
              {analysis.suggestions.map((s, i) => {
                const tone =
                  s.type === 'error' ? 'border-rose-200 bg-rose-50'
                  : s.type === 'warning' ? 'border-amber-200 bg-amber-50'
                  : s.type === 'success' ? 'border-emerald-200 bg-emerald-50'
                  : 'border-sky-200 bg-sky-50'
                return (
                  <div key={i} className={`rounded-xl border p-4 ${tone}`}>
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-md bg-white/70 text-zinc-600 capitalize">{s.category}</span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-zinc-900">{s.message}</div>
                        {s.suggestion && <div className="text-xs text-zinc-700 mt-1">{s.suggestion}</div>}
                        {s.value && s.expected && (
                          <div className="text-xs text-zinc-500 mt-1">Current: {s.value} · Expected: {s.expected}</div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Content metrics + readability */}
          <Card title="Content and readability">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5">
              <Stat label="Word count" value={analysis.metrics.wordCount} />
              <Stat label="Sentences" value={analysis.metrics.sentenceCount} />
              <Stat label="Paragraphs" value={analysis.metrics.paragraphCount} />
              <Stat label="Avg words / sentence" value={analysis.metrics.avgWordsPerSentence.toFixed(1)} />
              <Stat label="Flesch reading ease" value={analysis.metrics.fleschReadingEase} />
              <Stat label="Grade level" value={analysis.metrics.fleschKincaidGrade} />
              <Stat label="Avg paragraph length" value={`${analysis.metrics.avgParagraphLength.toFixed(0)} words`} />
              <Stat label="Images with alt text" value={`${analysis.metrics.imagesWithAlt}/${analysis.metrics.imageCount}`} />
            </div>
            <div className="mt-6 pt-5 border-t border-zinc-100 grid grid-cols-2 md:grid-cols-6 gap-x-6 gap-y-5">
              <Stat label="Short sentences" value={analysis.metrics.shortSentences} hint="under 10 words" />
              <Stat label="Medium sentences" value={analysis.metrics.mediumSentences} hint="10–20 words" />
              <Stat label="Long sentences" value={analysis.metrics.longSentences} hint="over 20 words" />
              <Stat label="Complex words" value={analysis.metrics.complexWords} hint="4+ syllables" />
              <Stat label="Passive voice" value={analysis.metrics.passiveVoiceCount} hint="sentences" />
              <Stat label="Links" value={`${analysis.metrics.internalLinks} int / ${analysis.metrics.externalLinks} ext`} />
            </div>
          </Card>

          {/* Insights */}
          <Card title="Insights" description="Which words you use most, how long the text takes to read, and how easy it is to read.">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-zinc-700 mb-3">Most-used words</h3>
                {analysis.metrics.topWords.length === 0 ? (
                  <p className="text-sm text-zinc-500">Not enough content to analyze.</p>
                ) : (
                  <div className="space-y-2">
                    {analysis.metrics.topWords.slice(0, 10).map(item => {
                      const widthPct = Math.max(4, (item.count / analysis.metrics.topWords[0].count) * 100)
                      return (
                        <div key={item.word} className="flex items-center gap-3">
                          <span className="w-28 shrink-0 text-xs text-zinc-700 truncate" title={item.word}>{item.word}</span>
                          <div className="flex-1 h-4 bg-zinc-100 rounded overflow-hidden">
                            <div className="h-full bg-brand-500 rounded" style={{ width: `${widthPct}%` }} />
                          </div>
                          <span className="w-8 text-right text-xs font-semibold text-zinc-900 tabular-nums">{item.count}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-4">
                  <div className="text-xs text-zinc-500">Reading time</div>
                  <div className="text-2xl font-bold text-zinc-900">{analysis.metrics.readingTimeLabel}</div>
                  <div className="text-xs text-zinc-500 mt-1">{analysis.metrics.wordCount} words at 200 words/min</div>
                </div>
                <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-4">
                  <div className="text-xs text-zinc-500">Is your text easy to read?</div>
                  <div className="text-sm font-semibold text-zinc-900 mt-1">{analysis.metrics.readabilityLabel}</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Keywords */}
          {analysis.metrics.keywordBreakdown.length > 0 && (
            <Card title="Keyword optimization" description="Density and placement for each keyphrase.">
              <div className="space-y-3">
                {analysis.metrics.keywordBreakdown.map((kw, i) => {
                  const badge =
                    kw.status === 'ok' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : kw.status === 'missing' ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                  const label =
                    kw.status === 'ok' ? 'Well optimized'
                    : kw.status === 'missing' ? 'Not found'
                    : kw.status === 'low' ? 'Density too low'
                    : 'Density too high'
                  const places: [string, boolean][] = [
                    ['Title', kw.inTitle], ['Description', kw.inDescription], ['Headings', kw.inHeadings],
                    ['First paragraph', kw.inFirstParagraph], ['URL', kw.inUrl]
                  ]
                  return (
                    <div key={i} className="rounded-xl border border-zinc-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium text-zinc-900 text-sm">{kw.keyword}</div>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${badge}`}>{label}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                        <span className="text-zinc-500">Count <b className="text-zinc-900">{kw.count}</b></span>
                        <span className="text-zinc-500">Density <b className="text-zinc-900">{kw.density.toFixed(2)}%</b></span>
                        <span className="flex flex-wrap gap-1.5">
                          {places.map(([name, ok]) => (
                            <span key={name} className={`px-2 py-0.5 rounded-md ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>
                              {ok ? '✓' : '✗'} {name}
                            </span>
                          ))}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {socialMeta && (
            <Card title="Social sharing" description="Open Graph, X card, and Slack previews built from the page's real meta tags.">
              <SocialPreviews meta={socialMeta} url={url} />
            </Card>
          )}

          <Card
            title="Inclusive language"
            description="Suggestions to write copy that more people can relate to."
            action={
              <span className={`text-sm font-semibold px-3 py-1 rounded-lg ${
                analysis.score.inclusiveLanguage >= 90 ? 'bg-emerald-50 text-emerald-700'
                : analysis.score.inclusiveLanguage >= 60 ? 'bg-amber-50 text-amber-700'
                : 'bg-rose-50 text-rose-700'}`}>
                {analysis.score.inclusiveLanguage}/100
              </span>
            }
          >
            {analysis.metrics.inclusiveLanguageFindings.length === 0 ? (
              <Notice tone="ok">No non-inclusive language found on this page.</Notice>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200">
                      <th className="py-2 pr-4 font-medium">Flagged phrase</th>
                      <th className="py-2 pr-4 font-medium">Count</th>
                      <th className="py-2 pr-4 font-medium">Suggested alternative</th>
                      <th className="py-2 font-medium">Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.metrics.inclusiveLanguageFindings.map((f, i) => (
                      <tr key={i} className="border-b border-zinc-100 last:border-0">
                        <td className="py-2 pr-4 font-medium text-zinc-900">&quot;{f.phrase}&quot;</td>
                        <td className="py-2 pr-4 text-zinc-700">{f.count}</td>
                        <td className="py-2 pr-4 text-brand-700">{f.alternative}</td>
                        <td className="py-2 text-zinc-500">{f.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {url && <LinkAnalysis targetUrl={url} />}
        </>
      )}
    </div>
  )

  /* ---------- Tab 5: Site setup ---------- */
  const setup = (
    <div className="space-y-6">
      <Card
        title="Cornerstone content"
        description="Your most important pages. The checker assesses them strictly and the site audit always includes them."
      >
        {!cornerstoneList.available ? (
          <Notice tone="warn">
            Cornerstone storage is not set up yet. Run{' '}
            <code className="text-xs bg-white/70 px-1 rounded">supabase/migrations/20261209100000_add_cornerstone_pages.sql</code>{' '}
            in the Supabase SQL editor, then reload this page.
          </Notice>
        ) : cornerstoneList.pages.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No cornerstone pages yet. Analyze a page, then choose &quot;Mark as Cornerstone&quot;.
          </p>
        ) : (
          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
            {cornerstoneList.pages.map(page => (
              <div key={page.id} className="flex items-center justify-between px-4 py-2.5">
                <div className="min-w-0">
                  <a href={`/admin/seo?url=${encodeURIComponent(page.page_path)}`}
                    className="text-sm font-medium text-zinc-900 hover:text-brand-700 block truncate">
                    {page.page_title || page.page_path}
                  </a>
                  <div className="text-xs text-zinc-500">{page.page_path}</div>
                </div>
                <span className="text-xs text-zinc-500 shrink-0 ml-3">{new Date(page.marked_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card
        title="Site connections"
        description={`Verify your site with search tools. Verified platforms get a meta tag on every page (${siteConnections.verifiedCount}/${siteConnections.connections.length} connected).`}
      >
        <SiteConnections
          initialConnections={siteConnections.connections}
          available={siteConnections.available}
          setupError={siteConnections.error}
        />
      </Card>

      <GSCConfig />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="XML sitemap and robots.txt" description="Helps search engines find and crawl every page. Products and blog posts are added automatically.">
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              Sitemap auto-generated
            </span>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              Robots.txt auto-generated
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className={linkBtn}>View sitemap.xml</a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className={linkBtn}>View robots.txt</a>
          </div>
        </Card>

        <Card title="SEO REST API" description="Returns schema graph, Open Graph, Twitter, canonical, and robots data for any URL.">
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 p-3 font-mono text-xs text-zinc-700 break-all">
            GET /api/schema?path=<span className="text-brand-700">/products/your-slug</span>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            <a href="/api/schema" target="_blank" rel="noopener noreferrer" className={linkBtn}>Full site graph</a>
            {url && (
              <a href={`/api/schema?path=${encodeURIComponent(new URL(url, 'https://x.com').pathname)}`}
                target="_blank" rel="noopener noreferrer" className={linkBtn}>
                Schema for this page
              </a>
            )}
          </div>
        </Card>
      </div>

      <Card
        title="IndexNow"
        description={
          <>
            Pings Bing and Yandex when pages are published, updated, or deleted. Needs{' '}
            <code className="text-xs bg-zinc-100 px-1 rounded">INDEXNOW_KEY</code> in environment variables and a matching{' '}
            <code className="text-xs bg-zinc-100 px-1 rounded">/public/&lt;key&gt;.txt</code> file.
          </>
        }
      >
        <div className="mb-3">
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            process.env.INDEXNOW_KEY
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}>
            {process.env.INDEXNOW_KEY ? 'INDEXNOW_KEY configured' : 'INDEXNOW_KEY not set'}
          </span>
        </div>
        {url ? <IndexNowButton url={url} /> : (
          <p className="text-sm text-zinc-500">Analyze a page in the Page analysis tab to ping it.</p>
        )}
        <div className="mt-3">
          <a href="/api/seo-audit" target="_blank" rel="noopener noreferrer" className={linkBtn}>Run full site audit</a>
        </div>
      </Card>
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">SEO</h1>
        <p className="text-sm text-zinc-500 mt-1">Analyze pages, manage redirects, and control how search engines and AI bots see your site.</p>
      </div>

      <SeoTabs
        tabs={[
          { key: 'analysis', label: 'Page analysis', content: analyzer },
          {
            key: 'tasks',
            label: 'Task list',
            description: "Guides you through important SEO tasks and helps you manage your site's SEO.",
            content: <TaskList initialTasks={taskList.tasks} available={taskList.available} setupError={taskList.error} />
          },
          {
            key: 'redirects',
            label: 'Redirects',
            badge: redirectList.redirects?.length || undefined,
            description: 'Set up redirects when you move or delete content. They go live within 60 seconds, with no redeploy.',
            content: (
              <RedirectManager
                initialRedirects={redirectList.redirects}
                staticRedirects={staticRedirectMap}
                available={redirectList.available}
                setupError={redirectList.error}
              />
            )
          },
          {
            key: 'bots',
            label: 'Bot blocker',
            badge: botRules.blockedCount || undefined,
            description: 'Choose which AI systems may use your content for training. Blocked bots get "Disallow: /" in robots.txt within a minute.',
            content: (
              <BotBlocker
                initialRules={botRules.rules}
                available={botRules.available}
                blockedCount={botRules.blockedCount}
                setupError={botRules.error}
              />
            )
          },
          { key: 'setup', label: 'Site setup', content: setup }
        ]}
      />
    </div>
  )
}