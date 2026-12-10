'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, Loader2, Save, Plus, Trash2, ChevronUp, ChevronDown,
  ImagePlus, Upload, X,
} from 'lucide-react'

interface Section {
  id: string
  type: 'paragraph' | 'image-detail'
  title: string
  description: string
  imageUrl: string
}

interface BlogForm {
  title: string
  slug: string
  category: string
  author: string
  status: 'Published' | 'Draft' | 'Scheduled'
  scheduledFor: string // datetime-local value
  coverImage: string
  seoTitle: string
  seoDescription: string
  sections: Section[]
}

const emptySections = (): Section[] => [
  { id: crypto.randomUUID(), type: 'paragraph', title: '', description: '', imageUrl: '' },
]

const EMPTY_FORM: BlogForm = {
  title: '',
  slug: '',
  category: '',
  author: 'Ecoshift Team',
  status: 'Draft',
  scheduledFor: '',
  coverImage: '',
  seoTitle: '',
  seoDescription: '',
  sections: [],
}

const CATEGORY_SUGGESTIONS = ['Industry News', 'Engineering', 'Tech Updates', 'Case Study']

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-')
}

function toLocalInput(iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function ImageField({
  label, value, onChange, onUpload, uploading,
}: {
  label: string
  value: string
  onChange: (url: string) => void
  onUpload: (file: File) => Promise<string | null>
  uploading: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return
    const url = await onUpload(file)
    if (url) onChange(url)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
          Upload
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={e => { handleFile(e.target.files?.[0]); e.target.value = '' }}
        />
      </div>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-zinc-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-36 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-2 rounded-full bg-zinc-900/60 p-1 text-white hover:bg-zinc-900/80"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]) }}
          className={`flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-xs font-medium transition-colors ${
            dragOver ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-zinc-300 text-zinc-500 hover:border-brand-400 hover:text-brand-700'
          }`}
        >
          <ImagePlus className="h-5 w-5" />
          Click or drop an image
        </button>
      )}
      <input
        type="url"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="…or paste an image URL"
        className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </div>
  )
}

export default function BlogEditor({ postId }: { postId?: string }) {
  const router = useRouter()
  const isNew = !postId
  const [form, setForm] = useState<BlogForm>(() => ({ ...EMPTY_FORM, sections: emptySections() }))
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingSection, setUploadingSection] = useState<string | null>(null)
  const slugEdited = useRef(false)

  useEffect(() => {
    if (isNew) return
    let cancelled = false
    fetch(`/api/admin/blogs/${postId}`, { cache: 'no-store' })
      .then(async res => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load post')
        if (cancelled) return
        const p = data.post
        slugEdited.current = true
        setForm({
          title: p.title ?? '',
          slug: p.slug ?? '',
          category: p.category ?? '',
          author: p.author ?? 'Ecoshift Team',
          status: p.status ?? 'Draft',
          scheduledFor: toLocalInput(p.scheduledFor),
          coverImage: p.coverImage ?? '',
          seoTitle: p.seo?.title ?? '',
          seoDescription: p.seo?.description ?? '',
          sections: (p.sections?.length ? p.sections : emptySections()).map((s: any) => ({
            id: s.id || crypto.randomUUID(),
            type: s.type === 'image-detail' ? 'image-detail' : 'paragraph',
            title: s.title ?? '',
            description: s.description ?? '',
            imageUrl: s.imageUrl ?? '',
          })),
        })
      })
      .catch(err => { if (!cancelled) setError(err?.message || 'Failed to load post') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [postId, isNew])

  const uploadImage = useCallback(async (file: File): Promise<string | null> => {
    const fd = new FormData()
    fd.set('file', file)
    const res = await fetch('/api/admin/blogs/upload', { method: 'POST', body: fd })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      alert(data.error || 'Image upload failed')
      return null
    }
    return data.url ?? null
  }, [])

  const set = <K extends keyof BlogForm>(key: K, value: BlogForm[K]) =>
    setForm(f => ({ ...f, [key]: value }))

  const setSection = (id: string, patch: Partial<Section>) =>
    setForm(f => ({ ...f, sections: f.sections.map(s => s.id === id ? { ...s, ...patch } : s) }))

  const moveSection = (index: number, dir: -1 | 1) =>
    setForm(f => {
      const next = [...f.sections]
      const target = index + dir
      if (target < 0 || target >= next.length) return f
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...f, sections: next }
    })

  const addSection = (type: 'paragraph' | 'image-detail') =>
    setForm(f => ({
      ...f,
      sections: [...f.sections, { id: crypto.randomUUID(), type, title: '', description: '', imageUrl: '' }],
    }))

  const removeSection = (id: string) =>
    setForm(f => ({ ...f, sections: f.sections.filter(s => s.id !== id) }))

  const handleTitleChange = (value: string) => {
    setForm(f => ({
      ...f,
      title: value,
      slug: slugEdited.current ? f.slug : slugify(value),
    }))
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.title.trim()) return setError('Title is required')
    if (!form.slug.trim()) return setError('Slug is required')
    if (form.status === 'Scheduled' && !form.scheduledFor) return setError('Pick a schedule date/time')

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      category: form.category.trim(),
      author: form.author.trim() || 'Ecoshift Team',
      status: form.status,
      scheduledFor: form.status === 'Scheduled' && form.scheduledFor
        ? new Date(form.scheduledFor).toISOString()
        : null,
      coverImage: form.coverImage.trim() || null,
      seo: {
        title: form.seoTitle.trim() || form.title.trim(),
        slug: form.slug.trim(),
        description: form.seoDescription.trim(),
      },
      sections: form.sections
        .filter(s => s.title.trim() || s.description.trim() || s.imageUrl.trim())
        .map(s => ({
          id: s.id,
          type: s.type,
          title: s.title.trim() || undefined,
          description: s.description.trim() || undefined,
          imageUrl: s.type === 'image-detail' ? (s.imageUrl.trim() || undefined) : undefined,
        })),
    }

    setSaving(true)
    try {
      const res = await fetch(isNew ? '/api/admin/blogs' : `/api/admin/blogs/${postId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Save failed')
      router.push('/admin/blogs')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Save failed')
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    )
  }

  const inputCls = 'h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30'
  const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/blogs" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Back to blogs">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">{isNew ? 'New blog post' : 'Edit blog post'}</h1>
            <p className="text-sm text-zinc-500">Shows on the website at /blog/{form.slug || '…'}</p>
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isNew ? 'Publish' : 'Save changes'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Main fields */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Post details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Title *</label>
            <input
              value={form.title}
              onChange={e => handleTitleChange(e.target.value)}
              placeholder="e.g. How LED retrofits cut energy costs by up to 60%"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input
              value={form.slug}
              onChange={e => { slugEdited.current = true; setSlugTouched(true); set('slug', slugify(e.target.value)) }}
              placeholder="auto-generated-from-title"
              className={`${inputCls} font-mono text-xs`}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              value={form.category}
              onChange={e => set('category', e.target.value)}
              list="blog-categories"
              placeholder="e.g. Industry News"
              className={inputCls}
            />
            <datalist id="blog-categories">
              {CATEGORY_SUGGESTIONS.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>Author</label>
            <input
              value={form.author}
              onChange={e => set('author', e.target.value)}
              placeholder="Ecoshift Team"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={form.status}
              onChange={e => set('status', e.target.value as BlogForm['status'])}
              className={inputCls}
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
              <option value="Scheduled">Scheduled</option>
            </select>
          </div>
          {form.status === 'Scheduled' && (
            <div className="sm:col-span-2">
              <label className={labelCls}>Publish date &amp; time *</label>
              <input
                type="datetime-local"
                value={form.scheduledFor}
                onChange={e => set('scheduledFor', e.target.value)}
                className={inputCls}
              />
            </div>
          )}
        </div>
      </section>

      {/* Cover image */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Cover image</h2>
        <div className="mt-4 max-w-md">
          <ImageField
            label="Cover"
            value={form.coverImage}
            onChange={url => set('coverImage', url)}
            uploading={uploadingCover}
            onUpload={async file => {
              setUploadingCover(true)
              try { return await uploadImage(file) } finally { setUploadingCover(false) }
            }}
          />
        </div>
      </section>

      {/* Sections */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">Content sections</h2>
            <p className="mt-0.5 text-xs text-zinc-500">Paragraphs and image blocks, in order</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addSection('paragraph')}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-3 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
            >
              <Plus className="h-3.5 w-3.5" /> Paragraph
            </button>
            <button
              type="button"
              onClick={() => addSection('image-detail')}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-3 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
            >
              <Plus className="h-3.5 w-3.5" /> Image block
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {form.sections.map((section, index) => (
            <div key={section.id} className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-200 text-xs font-bold text-zinc-600">
                    {index + 1}
                  </span>
                  <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5">
                    {(['paragraph', 'image-detail'] as const).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSection(section.id, { type: t })}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          section.type === t ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-800'
                        }`}
                      >
                        {t === 'paragraph' ? 'Text' : 'Image'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 disabled:opacity-30" aria-label="Move up">
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => moveSection(index, 1)} disabled={index === form.sections.length - 1} className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 disabled:opacity-30" aria-label="Move down">
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => removeSection(section.id)} className="rounded-md p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove section">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-3">
                <input
                  value={section.title}
                  onChange={e => setSection(section.id, { title: e.target.value })}
                  placeholder={section.type === 'image-detail' ? 'Image caption / subheading (optional)' : 'Subheading (optional)'}
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                <textarea
                  value={section.description}
                  onChange={e => setSection(section.id, { description: e.target.value })}
                  placeholder={section.type === 'image-detail' ? 'Text shown with the image…' : 'Write the paragraph…'}
                  rows={section.type === 'paragraph' ? 4 : 3}
                  className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                {section.type === 'image-detail' && (
                  <ImageField
                    label="Section image"
                    value={section.imageUrl}
                    onChange={url => setSection(section.id, { imageUrl: url })}
                    uploading={uploadingSection === section.id}
                    onUpload={async file => {
                      setUploadingSection(section.id)
                      try { return await uploadImage(file) } finally { setUploadingSection(null) }
                    }}
                  />
                )}
              </div>
            </div>
          ))}
          {form.sections.length === 0 && (
            <p className="rounded-xl border border-dashed border-zinc-300 py-8 text-center text-sm text-zinc-500">
              No sections yet — add a paragraph or image block above.
            </p>
          )}
        </div>
      </section>

      {/* SEO */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">SEO</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelCls}>Meta title</label>
            <input
              value={form.seoTitle}
              onChange={e => set('seoTitle', e.target.value)}
              placeholder={form.title || 'Defaults to post title'}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Meta description</label>
            <textarea
              value={form.seoDescription}
              onChange={e => set('seoDescription', e.target.value)}
              placeholder="Short summary for search engines (optional)"
              rows={2}
              maxLength={500}
              className="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
        </div>
      </section>

      {/* Footer actions */}
      <div className="flex items-center justify-between pb-8">
        <Link href="/admin/blogs" className="text-sm font-medium text-zinc-500 hover:text-zinc-800">
          ← Back to blogs
        </Link>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isNew ? 'Create post' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
