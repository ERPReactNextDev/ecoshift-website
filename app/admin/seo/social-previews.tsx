import type { ExtractedSocialMeta } from '@/lib/social-meta'

interface Props {
  meta: ExtractedSocialMeta
  url: string
}

function domain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return '—'
  }
}

/**
 * Server-rendered social sharing previews (Facebook, X, Slack) built from
 * the actual Open Graph / Twitter tags extracted out of the live page.
 */
export default function SocialPreviews({ meta, url }: Props) {
  const fbImage = meta.ogImage || meta.twitterImage
  const fbTitle = meta.ogTitle || meta.twitterTitle || 'No og:title found'
  const fbDescription = meta.ogDescription || meta.twitterDescription || 'No og:description found'
  const xTitle = meta.twitterTitle || meta.ogTitle || 'No twitter:title found'
  const xDescription = meta.twitterDescription || meta.ogDescription || ''
  const slackAuthor = meta.twitterLabel1 === 'Written by' ? meta.twitterData1 : ''
  const slackReadingTime = meta.twitterLabel2 === 'Reading time' ? meta.twitterData2 : ''

  return (
    <div className="space-y-6">
      {/* Issues first */}
      {meta.issues.length > 0 && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="text-sm font-semibold text-yellow-800 mb-2">
            Missing social meta ({meta.issues.length})
          </div>
          <ul className="space-y-1">
            {meta.issues.map((issue, i) => (
              <li key={i} className="text-xs text-yellow-700">• {issue}</li>
            ))}
          </ul>
        </div>
      )}
      {meta.issues.length === 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          All social meta tags are present. Previews below show how the page will appear.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Facebook / Open Graph preview */}
        <div>
          <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">Facebook / Open Graph</div>
          <div className="rounded-xl overflow-hidden border border-zinc-200 bg-white shadow-sm">
            {fbImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fbImage} alt="OG preview" className="w-full h-36 object-cover bg-zinc-100" />
            ) : (
              <div className="w-full h-36 bg-zinc-100 flex items-center justify-center text-xs text-zinc-400">
                No og:image
              </div>
            )}
            <div className="p-3 bg-zinc-50">
              <div className="text-[10px] uppercase text-zinc-400">{domain(url)}</div>
              <div className="text-sm font-semibold text-zinc-900 truncate">{fbTitle}</div>
              <div className="text-xs text-zinc-500 line-clamp-2">{fbDescription}</div>
            </div>
          </div>
        </div>

        {/* X (Twitter) preview */}
        <div>
          <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">X (Twitter)</div>
          <div className="rounded-xl overflow-hidden border border-zinc-300 bg-white shadow-sm">
            {meta.twitterImage || fbImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={meta.twitterImage || fbImage}
                alt="X card preview"
                className="w-full h-36 object-cover bg-zinc-100"
              />
            ) : (
              <div className="w-full h-36 bg-zinc-100 flex items-center justify-center text-xs text-zinc-400">
                No twitter:image
              </div>
            )}
            <div className="p-3">
              <div className="text-sm font-semibold text-zinc-900 truncate">{xTitle}</div>
              <div className="text-xs text-zinc-500 line-clamp-2">{xDescription}</div>
              <div className="text-xs text-zinc-400 mt-1">{domain(url)}</div>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-zinc-400">
            Card type: <span className="font-mono">{meta.twitterCard || 'none'}</span>
          </div>
        </div>

        {/* Slack preview */}
        <div>
          <div className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">Slack</div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex gap-3">
              {fbImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fbImage} alt="Slack preview" className="w-16 h-16 rounded object-cover shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs text-zinc-400">{domain(url)}</div>
                <div className="text-sm font-semibold text-zinc-900 truncate">
                  {fbTitle}
                </div>
                <div className="text-xs text-zinc-500 line-clamp-2">{fbDescription}</div>
                {(slackAuthor || slackReadingTime) && (
                  <div className="flex flex-wrap gap-x-3 text-[11px] text-zinc-500 mt-1.5">
                    {slackAuthor && <span>✍ {slackAuthor}</span>}
                    {slackReadingTime && <span>⏱ {slackReadingTime}</span>}
                  </div>
                )}
                {!slackAuthor && !slackReadingTime && (
                  <div className="text-[11px] text-zinc-400 mt-1.5">
                    No author byline or reading time (article-only tags)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
