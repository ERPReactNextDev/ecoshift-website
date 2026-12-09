/**
 * Google Search Console API integration
 * Fetches search analytics data from GSC
 */

const GSC_CLIENT_ID = process.env.GSC_CLIENT_ID
const GSC_CLIENT_SECRET = process.env.GSC_CLIENT_SECRET
const GSC_REDIRECT_URI = process.env.GSC_REDIRECT_URI || `${process.env.NEXT_PUBLIC_SITE_URL}/api/admin/gsc/callback`

export interface GSCAnalytics {
  dateRangeStart: string
  dateRangeEnd: string
  impressions: number
  clicks: number
  ctr: number
  avgPosition: number
  topPages: Array<{
    url: string
    clicks: number
    impressions: number
    ctr: number
    avgPosition: number
  }>
  topQueries: Array<{
    query: string
    clicks: number
    impressions: number
    ctr: number
    avgPosition: number
  }>
}

export interface GSCAuthUrl {
  url: string
  state: string
}

/**
 * Generate OAuth 2.0 authorization URL for Google Search Console
 */
export function getGSCAuthUrl(): GSCAuthUrl {
  if (!GSC_CLIENT_ID) {
    throw new Error('GSC_CLIENT_ID not configured')
  }

  const state = crypto.randomUUID()
  const scope = ['https://www.googleapis.com/auth/webmasters.readonly'].join(' ')

  const params = new URLSearchParams({
    client_id: GSC_CLIENT_ID,
    redirect_uri: GSC_REDIRECT_URI,
    scope,
    response_type: 'code',
    state,
    access_type: 'offline',
    prompt: 'consent'
  })

  return {
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    state
  }
}

/**
 * Exchange authorization code for access tokens
 */
export async function exchangeGSCCode(code: string): Promise<{
  access_token: string
  refresh_token: string
  expires_in: number
}> {
  if (!GSC_CLIENT_ID || !GSC_CLIENT_SECRET) {
    throw new Error('GSC credentials not configured')
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GSC_CLIENT_ID,
      client_secret: GSC_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: GSC_REDIRECT_URI
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Failed to exchange code: ${error}`)
  }

  return await response.json()
}

/**
 * Refresh access token using refresh token
 */
export async function refreshGSCAccessToken(refreshToken: string): Promise<{
  access_token: string
  expires_in: number
}> {
  if (!GSC_CLIENT_ID || !GSC_CLIENT_SECRET) {
    throw new Error('GSC credentials not configured')
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GSC_CLIENT_ID,
      client_secret: GSC_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    })
  })

  if (!response.ok) {
    throw new Error('Failed to refresh token')
  }

  return await response.json()
}

/**
 * Fetch search analytics from Google Search Console
 */
export async function fetchGSCAnalytics(
  accessToken: string,
  siteUrl: string,
  startDate: string,
  endDate: string
): Promise<GSCAnalytics> {
  const response = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ['query', 'page'],
        searchType: 'web',
        rowLimit: 100
      })
    }
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`GSC API error: ${error}`)
  }

  const data = await response.json()
  const rows = data.rows || []

  // Calculate totals
  let totalImpressions = 0
  let totalClicks = 0
  let weightedPosition = 0

  rows.forEach((row: any) => {
    totalImpressions += row.impressions || 0
    totalClicks += row.clicks || 0
    weightedPosition += (row.position || 0) * (row.impressions || 0)
  })

  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
  const avgPosition = totalImpressions > 0 ? weightedPosition / totalImpressions : 0

  // Group by page for top pages
  const pageMap = new Map<string, { clicks: number; impressions: number; positionSum: number }>()
  const queryMap = new Map<string, { clicks: number; impressions: number; positionSum: number }>()

  rows.forEach((row: any) => {
    const query = row.keys[0] || ''
    const page = row.keys[1] || ''
    const clicks = row.clicks || 0
    const impressions = row.impressions || 0
    const position = row.position || 0

    if (page) {
      const existing = pageMap.get(page) || { clicks: 0, impressions: 0, positionSum: 0 }
      pageMap.set(page, {
        clicks: existing.clicks + clicks,
        impressions: existing.impressions + impressions,
        positionSum: existing.positionSum + (position * impressions)
      })
    }

    if (query) {
      const existing = queryMap.get(query) || { clicks: 0, impressions: 0, positionSum: 0 }
      queryMap.set(query, {
        clicks: existing.clicks + clicks,
        impressions: existing.impressions + impressions,
        positionSum: existing.positionSum + (position * impressions)
      })
    }
  })

  // Convert to arrays and sort
  const topPages = Array.from(pageMap.entries())
    .map(([url, data]) => ({
      url,
      clicks: data.clicks,
      impressions: data.impressions,
      ctr: data.impressions > 0 ? (data.clicks / data.impressions) * 100 : 0,
      avgPosition: data.impressions > 0 ? data.positionSum / data.impressions : 0
    }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5)

  const topQueries = Array.from(queryMap.entries())
    .map(([query, data]) => ({
      query,
      clicks: data.clicks,
      impressions: data.impressions,
      ctr: data.impressions > 0 ? (data.clicks / data.impressions) * 100 : 0,
      avgPosition: data.impressions > 0 ? data.positionSum / data.impressions : 0
    }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5)

  return {
    dateRangeStart: startDate,
    dateRangeEnd: endDate,
    impressions: totalImpressions,
    clicks: totalClicks,
    ctr,
    avgPosition,
    topPages,
    topQueries
  }
}
