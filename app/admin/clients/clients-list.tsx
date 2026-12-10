'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Pencil, Trash2 } from 'lucide-react'

interface Client {
  id: string
  name: string
  logo: string
  project: string | null
  website: string | null
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

interface LogoOption {
  name: string
  url: string
}

interface Props {
  clients: Client[]
}

export default function ClientsList({ clients }: Props) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [availableLogos, setAvailableLogos] = useState<LogoOption[]>([])
  const [logoQuery, setLogoQuery] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    project: '',
    website: '',
    isActive: true,
    sortOrder: 0,
  })

  useEffect(() => {
    async function fetchLogos() {
      try {
        const res = await fetch('/api/client-logos')
        const data = await res.json()
        setAvailableLogos(data.logos || [])
      } catch (error) {
        console.error('[ClientsList] Failed to fetch logos:', error)
      }
    }
    fetchLogos()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.logo) {
      alert('Please select a logo')
      return
    }
    setIsSubmitting(true)

    try {
      const url = editingId
        ? `/api/admin/clients/${editingId}`
        : '/api/admin/clients'
      const method = editingId ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setIsOpen(false)
        setEditingId(null)
        setFormData({
          name: '',
          logo: '',
          project: '',
          website: '',
          isActive: true,
          sortOrder: 0,
        })
        router.refresh()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to save client')
      }
    } catch (err) {
      console.error('Error saving client:', err)
      alert('Failed to save client')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (client: Client) => {
    setFormData({
      name: client.name,
      logo: client.logo,
      project: client.project || '',
      website: client.website || '',
      isActive: client.is_active,
      sortOrder: client.sort_order,
    })
    setEditingId(client.id)
    setLogoQuery('')
    setIsOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return

    try {
      const res = await fetch(`/api/admin/clients/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        router.refresh()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to delete client')
      }
    } catch (err) {
      console.error('Error deleting client:', err)
      alert('Failed to delete client')
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-lg font-semibold">Clients ({clients.length})</h2>
        <Button
          className="bg-green-700 text-white hover:bg-green-800"
          onClick={() => {
            setEditingId(null)
            setFormData({
              name: '',
              logo: '',
              project: '',
              website: '',
              isActive: true,
              sortOrder: 0,
            })
            setLogoQuery('')
            setIsOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Client
        </Button>
      </div>

      {clients.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-zinc-500">
          No clients yet. Add one to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map((client) => (
            <div
              key={client.id}
              className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4"
            >
              <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-100 flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={client.logo}
                  alt={client.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-zinc-900">{client.name}</p>
                {client.project && (
                  <p className="text-sm text-zinc-600">{client.project}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(client)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(client.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6">
            <h3 className="text-lg font-semibold text-zinc-900">
              {editingId ? 'Edit Client' : 'Add Client'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Sun Life"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Logo <span className="text-red-500">*</span>
                </label>
                <input
                  type="search"
                  value={logoQuery}
                  onChange={(e) => setLogoQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  placeholder="Search logo"
                  aria-label="Search logo"
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
                <div className="mt-2 grid max-h-56 grid-cols-3 gap-2 overflow-y-auto rounded-md border border-zinc-200 p-2">
                  {availableLogos
                    .filter((logo) => logo.name.toLowerCase().includes(logoQuery.toLowerCase()))
                    .map((logo) => (
                      <button
                        key={logo.url}
                        type="button"
                        aria-pressed={formData.logo === logo.url}
                        onClick={() => setFormData({ ...formData, logo: logo.url, name: logo.name })}
                        className={`flex flex-col items-center gap-1 rounded-md border p-2 ${
                          formData.logo === logo.url
                            ? 'border-green-700 bg-green-50 ring-1 ring-green-700'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={logo.url} alt="" loading="lazy" className="h-10 w-full object-contain" />
                        <span className="w-full truncate text-xs text-zinc-700">{logo.name}</span>
                      </button>
                    ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Project
                </label>
                <Input
                  value={formData.project}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                  placeholder="e.g., Office Lighting Project"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Website
                </label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 accent-green-700"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-zinc-700">
                  Active
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Sort Order
                </label>
                <Input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="bg-green-700 text-white hover:bg-green-800">
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}