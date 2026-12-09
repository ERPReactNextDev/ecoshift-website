/**
 * Google Search Console API integration
 * Fetches search analytics data from GSC
 */

import { supabaseAdmin } from './supabase-server'

// Use Vercel env vars for site URL, fallback to VERCEL_URL
const getSiteUrl = () => {
  console.log('[GSC] NEXT_PUBLIC_SITE_URL:', process.env.NEXT_PUBLIC_SITE_URL)
  console.log('[GSC] VERCEL_URL:', process.env.VERCEL_URL)
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

const GSC_REDIRECT_URI = `${getSiteUrl()}/api/admin/gsc/callback`
console.log('[GSC] Redirect URI:', GSC_REDIRECT_URI)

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
 * Get GSC config from database
 */
async function getGSCConfig(): Promise<{ clientId: string; clientSecret: string; siteUrl: string } | null> {
  const { data, error } = await supabaseAdmin
    .from('gsc_config')
    .select('client_id, client_secret, site_url')
    .single()

  if (error || !data) return null

  return {
    clientId: data.client_id,
    clientSecret: data.client_secret,
    siteUrl: data.site_url
  }
}

/**
 * Generate OAuth 2.0 authorization URL for Google Search Console
 */
export async function getGSCAuthUrl(): Promise<GSCAuthUrl> {
  const config = await getGSCConfig()
  if (!config) {
    throw new Error('GSC not configured. Please add credentials in SEO settings.')
  }

  const state = crypto.randomUUID()
  const scope = ['https://www.googleapis.com/auth/webmasters.readonly'].join(' ')

  const params = new URLSearchParams({
    client_id: config.clientId,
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
  const config = await getGSCConfig()
  if (!config) {
    throw new Error('GSC not configured. Please add credentials in SEO settings.')
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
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
  const config = await getGSCConfig()
  if (!config) {
    throw new Error('GSC not configured. Please add credentials in SEO settings.')
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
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

/**
 * Save GSC config to database
 */
export async function setGSCConfig(
  clientId: string,
  clientSecret: string,
  siteUrl: string
): Promise<{ success: boolean; error?: string }> {
  if (!clientId.trim() || !clientSecret.trim()) {
    return { success: false, error: 'Client ID and Client Secret are required' }
  }

  const { error } = await supabaseAdmin
    .from('gsc_config')
    .upsert(
      {
        client_id: clientId.trim(),
        client_secret: clientSecret.trim(),
        site_url: siteUrl.trim() || 'sc-domain:ecoshift-corporation.vercel.app',
        updated_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    )

  if (error) {
    console.error('Failed to save GSC config:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * Get current GSC config (without secrets)
 */
export async function getGSCConfigPublic(): Promise<{ configured: boolean; siteUrl: string }> {
  const { data, error } = await supabaseAdmin
    .from('gsc_config')
    .select('site_url')
    .single()

  if (error || !data) {
    return { configured: false, siteUrl: '' }
  }

  return { configured: true, siteUrl: data.site_url }
}
