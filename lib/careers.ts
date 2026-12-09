import { ECOSHIFT_JARIES_API_KEY, JARIES_API_URL } from './jaries-api'
import { unstable_cache } from 'next/cache'

export interface CareerVacancy {
  id: string
  title: string
  category: string
  jobType: string
  location: string
  qualifications: string[]
  status: string
  createdAt: string | null
  updatedAt: string | null
}

const CAREER_CACHE_TTL = 60 * 1000

const g = globalThis as unknown as {
  __ecoCareers?: { data: CareerVacancy[]; ts: number }
  __ecoCareersInflight?: Promise<CareerVacancy[]>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function toIsoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function parseVacancy(value: unknown): CareerVacancy | null {
  if (!isRecord(value)) return null

  const title = getString(value.title)
  if (!title) return null

  const qualifications = Array.isArray(value.qualifications)
    ? value.qualifications
        .filter((qualification): qualification is string => typeof qualification === 'string')
        .map(qualification => qualification.trim())
        .filter(Boolean)
    : []

  return {
    id: getString(value.id),
    title,
    category: getString(value.category),
    jobType: getString(value.jobType),
    location: getString(value.location),
    qualifications,
    status: getString(value.status),
    createdAt: toIsoDate(value.createdAt),
    updatedAt: toIsoDate(value.updatedAt)
  }
}

async function loadCareerVacancies(): Promise<CareerVacancy[]> {
  if (!ECOSHIFT_JARIES_API_KEY) {
    throw new Error('ECOSHIFT_JARIES_API_KEY is required to load career vacancies')
  }
  if (!JARIES_API_URL) {
    throw new Error('JARIES_API_URL is required to load career vacancies')
  }

  const url = new URL(JARIES_API_URL)
  url.searchParams.set('endpoint', 'careers')

  const response = await fetch(url.toString(), {
    headers: { 'X-API-Key': ECOSHIFT_JARIES_API_KEY },
    cache: 'no-store'
  })
  if (!response.ok) {
    console.warn(`[careers] JARIS API ${response.status} — careers endpoint not available`)
    return []
  }

  const payload: unknown = await response.json()
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error('JARIS API returned an invalid careers response')
  }

  return payload.data
    .map(parseVacancy)
    .filter((vacancy): vacancy is CareerVacancy => vacancy !== null)
}

const loadCareerVacanciesCached = unstable_cache(loadCareerVacancies, ['ecoshift-jaries-careers'], {
  revalidate: 300
})

export async function getCareerVacancies(): Promise<CareerVacancy[]> {
  const cached = g.__ecoCareers
  if (cached && Date.now() - cached.ts < CAREER_CACHE_TTL) return cached.data

  if (!g.__ecoCareersInflight) {
    g.__ecoCareersInflight = loadCareerVacanciesCached()
      .then(data => {
        g.__ecoCareers = { data, ts: Date.now() }
        return data
      })
      .catch(error => {
        console.error('[careers] Scoped JARIS API load failed:', error)
        // Serve the last good data instead of failing the request
        if (g.__ecoCareers) return g.__ecoCareers.data
        throw error
      })
      .finally(() => {
        g.__ecoCareersInflight = undefined
      })
  }

  // Stale-while-revalidate: serve expired data instantly, refresh in background
  return cached ? cached.data : g.__ecoCareersInflight
}
