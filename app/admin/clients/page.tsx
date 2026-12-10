import { supabaseAdmin } from '@/lib/supabase-server'
import ClientsList from './clients-list'

export const dynamic = 'force-dynamic'

export default async function ClientsPage() {
  const { data: clients, error } = await supabaseAdmin
    .from('clients')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('[admin/clients] Error fetching clients:', error)
    return (
      <div className="p-6">
        <p className="text-red-600">Failed to load clients</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-900">Clients</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Manage client logos and project information displayed on the website
        </p>
      </div>
      <ClientsList clients={clients || []} />
    </div>
  )
}
