import { createHash, randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

async function requireStaff(): Promise<boolean> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'staff' || profile?.role === 'admin'
}

function signCloudinaryParams(params: Record<string, string>, secret: string): string {
  const serialized = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(`${serialized}${secret}`).digest('hex')
}

// POST /api/admin/blogs/upload — multipart form: file=<image>
// Uploads a blog image to Cloudinary and returns the secure URL.
export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Cloudinary is not configured' }, { status: 503 })
  }

  const formData = await request.formData().catch(() => null)
  const file = formData?.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'file is required' }, { status: 400 })
  }
  const extension = ALLOWED_TYPES[file.type]
  if (!extension) {
    return NextResponse.json({ error: 'Only JPG, PNG, WebP or GIF images are allowed' }, { status: 400 })
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Image must be smaller than 10MB' }, { status: 400 })
  }

  const timestamp = String(Math.floor(Date.now() / 1000))
  const publicId = `${randomUUID()}.${extension}`
  const signedParams = {
    folder: 'blog-images',
    public_id: publicId,
    timestamp,
  }

  const upload = new FormData()
  upload.set('file', new Blob([await file.arrayBuffer()], { type: file.type }), file.name)
  upload.set('api_key', apiKey)
  upload.set('folder', signedParams.folder)
  upload.set('public_id', signedParams.public_id)
  upload.set('timestamp', timestamp)
  upload.set('signature', signCloudinaryParams(signedParams, apiSecret))

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: 'POST', body: upload, cache: 'no-store' }
  )
  const payload: any = await res.json().catch(() => null)
  if (!res.ok || typeof payload?.secure_url !== 'string') {
    const message = payload?.error?.message || `Cloudinary upload failed (${res.status})`
    return NextResponse.json({ error: message }, { status: 502 })
  }

  const url = new URL(payload.secure_url)
  if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
    return NextResponse.json({ error: 'Cloudinary returned an invalid URL' }, { status: 502 })
  }

  return NextResponse.json({ url: url.toString() }, { headers: { 'Cache-Control': 'no-store' } })
}
