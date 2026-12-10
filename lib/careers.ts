import { supabaseAdmin } from './supabase-server'
import { unstable_cache } from 'next/cache'

export interface CareerVacancy {
  id: string
  title: string
  category: string
  jobType: string
  location: string
  description: string
  qualifications: string[]
  status: string
  createdAt: string | null
  updatedAt: string | null
}

function getString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function toIsoDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .map(item => item.trim())
        .filter(Boolean)
    : []
}

function mapVacancy(row: Record<string, unknown>): CareerVacancy | null {
  const title = getString(row.title)
  if (!title) return null
  return {
    id: getString(row.id),
    title,
    category: getString(row.category),
    jobType: getString(row.job_type),
    location: getString(row.location),
    description: getString(row.description),
    qualifications: toStringArray(row.qualifications),
    status: getString(row.status) || 'Open',
    createdAt: toIsoDate(row.created_at),
    updatedAt: toIsoDate(row.updated_at)
  }
}

async function loadCareerVacancies(): Promise<CareerVacancy[]> {
  const { data, error } = await supabaseAdmin
    .from('career_vacancies')
    .select('id, title, category, job_type, location, description, qualifications, status, created_at, updated_at')
    .order('created_at', { ascending: false })

  if (error) throw new Error(`Failed to load career vacancies: ${error.message}`)

  return (data || [])
    .map(row => mapVacancy(row as Record<string, unknown>))
    .filter((vacancy): vacancy is CareerVacancy => vacancy !== null)
}

const loadCareerVacanciesCached = unstable_cache(loadCareerVacancies, ['ecoshift-career-vacancies'], {
  revalidate: 60 // 1 minute cache
})

export async function getCareerVacancies(): Promise<CareerVacancy[]> {
  return loadCareerVacanciesCached()
}
