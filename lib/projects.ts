import { supabaseAdmin } from './supabase-server'
import { unstable_cache } from 'next/cache'

export interface Project {
  id: string
  title: string
  client: string
  category: string
  description: string
  imageUrl: string | null
  sortOrder: number
  isFeatured: boolean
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

function mapProject(row: Record<string, unknown>): Project | null {
  const title = getString(row.title)
  if (!title) return null
  return {
    id: getString(row.id),
    title,
    client: getString(row.client),
    category: getString(row.category),
    description: getString(row.description),
    imageUrl: getString(row.image_url) || null,
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isFeatured: Boolean(row.is_featured),
    createdAt: toIsoDate(row.created_at),
    updatedAt: toIsoDate(row.updated_at)
  }
}

async function loadProjects(): Promise<Project[]> {
  const { data, error } = await supabaseAdmin
    .from('projects')
    .select('id, title, client, category, description, image_url, sort_order, is_featured, created_at, updated_at')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) throw new Error(`Failed to load projects: ${error.message}`)

  return (data || [])
    .map(row => mapProject(row as Record<string, unknown>))
    .filter((project): project is Project => project !== null)
}

const loadProjectsCached = unstable_cache(loadProjects, ['ecoshift-projects'], {
  revalidate: 60
})

export async function getProjects(): Promise<Project[]> {
  return loadProjectsCached()
}
