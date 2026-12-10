import { createHash, randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { checkRateLimit } from '@/lib/rate-limit'
import { getCareerVacancies } from '@/lib/careers'

export const runtime = 'nodejs'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\d{3}-\d{3}-\d{4}$/
const MAX_FILE_SIZE = 10 * 1024 * 1024
const MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
}

interface CloudinaryUpload {
  publicId: string
  secureUrl: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getText(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value.trim() : ''
}

function signCloudinaryParams(params: Record<string, string>, secret: string): string {
  const serialized = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(`${serialized}${secret}`).digest('hex')
}

async function hasExpectedFileSignature(file: File, extension: string): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  if (extension === 'pdf') {
    return new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-'
  }
  if (extension === 'doc') {
    return [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
      .every((byte, index) => bytes[index] === byte)
  }
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
}

async function uploadResume(file: File, extension: string): Promise<CloudinaryUpload> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary server credentials are not configured')
  }

  const timestamp = String(Math.floor(Date.now() / 1000))
  const publicId = `${randomUUID()}.${extension}`
  const signedParams = {
    folder: 'career-resumes',
    public_id: publicId,
    timestamp
  }
  const formData = new FormData()
  formData.set('file', new Blob([await file.arrayBuffer()], { type: MIME_TYPES[extension] }), file.name)
  formData.set('api_key', apiKey)
  formData.set('folder', signedParams.folder)
  formData.set('public_id', signedParams.public_id)
  formData.set('timestamp', timestamp)
  formData.set('signature', signCloudinaryParams(signedParams, apiSecret))

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/raw/upload`, {
    method: 'POST',
    body: formData,
    cache: 'no-store'
  })
  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok || !isRecord(payload) || typeof payload.secure_url !== 'string' || typeof payload.public_id !== 'string') {
    const message = isRecord(payload) && isRecord(payload.error) && typeof payload.error.message === 'string'
      ? payload.error.message
      : `Cloudinary upload failed with status ${response.status}`
    throw new Error(message)
  }

  const secureUrl = new URL(payload.secure_url)
  if (secureUrl.protocol !== 'https:' || secureUrl.hostname !== 'res.cloudinary.com') {
    throw new Error('Cloudinary returned an invalid resume URL')
  }

  return { publicId: payload.public_id, secureUrl: secureUrl.toString() }
}

async function deleteResume(publicId: string): Promise<void> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) return

  const timestamp = String(Math.floor(Date.now() / 1000))
  const signedParams = { public_id: publicId, timestamp }
  const body = new URLSearchParams({
    api_key: apiKey,
    public_id: publicId,
    timestamp,
    signature: signCloudinaryParams(signedParams, apiSecret)
  })
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/raw/destroy`, {
    method: 'POST',
    body,
    cache: 'no-store'
  })
  if (!response.ok) throw new Error(`Cloudinary cleanup failed with status ${response.status}`)
}

function getGoogleViewerUrl(resumeUrl: string): string {
  const viewer = new URL('https://docs.google.com/gview')
  viewer.searchParams.set('embedded', '1')
  viewer.searchParams.set('url', resumeUrl)
  return viewer.toString()
}

async function sendApplicationEmail({
  fromEmail,
  toEmail,
  firstName,
  lastName,
  phone,
  bio,
  position,
  resumeUrl,
}: {
  fromEmail: string
  toEmail: string
  firstName: string
  lastName: string
  phone: string
  bio: string
  position: string
  resumeUrl: string
}): Promise<void> {
  const resendApiKey = process.env.RESEND_API_KEY
  if (!resendApiKey) {
    console.warn('[api/career-applications] RESEND_API_KEY not configured, skipping email')
    return
  }

  const emailContent = {
    from: fromEmail,
    to: [toEmail],
    subject: `New Job Application - ${position}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #16a34a;">New Job Application Received</h2>
        <p>A new candidate has applied for the <strong>${position}</strong> position.</p>
        
        <h3 style="margin-top: 20px; color: #18181b;">Applicant Details</h3>
        <ul style="line-height: 1.6;">
          <li><strong>Name:</strong> ${firstName} ${lastName}</li>
          <li><strong>Email:</strong> ${fromEmail}</li>
          <li><strong>Phone:</strong> ${phone}</li>
        </ul>
        
        <h3 style="margin-top: 20px; color: #18181b;">About the Candidate</h3>
        <p style="line-height: 1.6; white-space: pre-wrap;">${bio}</p>
        
        <h3 style="margin-top: 20px; color: #18181b;">Resume</h3>
        <p><a href="${resumeUrl}" style="display: inline-block; background-color: #16a34a; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Resume</a></p>
        
        <p style="margin-top: 30px; color: #71717a; font-size: 12px;">This email was sent from the Ecoshift Corporation careers application system.</p>
      </div>
    `,
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailContent),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('[api/career-applications] Resend API error:', response.status, errorText)
    throw new Error(`Failed to send application email: ${response.status}`)
  }
}

export async function POST(req: NextRequest) {
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Please submit the application form again.' }, { status: 400 })
  }

  if (getText(formData.get('website'))) {
    return NextResponse.json({ error: 'Please check the form and try again.' }, { status: 400 })
  }

  const firstName = getText(formData.get('firstName'))
  const lastName = getText(formData.get('lastName'))
  const email = getText(formData.get('email')).toLowerCase()
  const phone = getText(formData.get('phone'))
  const bio = getText(formData.get('bio'))
  const positionId = getText(formData.get('positionId'))
  const consent = formData.get('consent') === 'on'
  const resumeEntry = formData.get('resume')
  const extension = resumeEntry instanceof File
    ? resumeEntry.name.toLowerCase().split('.').pop() || ''
    : ''

  if (!firstName || firstName.length > 80) {
    return NextResponse.json({ error: 'Enter your first name (up to 80 characters).' }, { status: 400 })
  }
  if (!lastName || lastName.length > 80) {
    return NextResponse.json({ error: 'Enter your last name (up to 80 characters).' }, { status: 400 })
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (!PHONE_RE.test(phone)) {
    return NextResponse.json({ error: 'Enter a 10-digit phone number in the format 111-222-3332.' }, { status: 400 })
  }
  if (bio.length < 10 || bio.length > 3000) {
    return NextResponse.json({ error: 'Your introduction must be between 10 and 3,000 characters.' }, { status: 400 })
  }
  if (!positionId) {
    return NextResponse.json({ error: 'The selected position is invalid. Return to Careers and choose an open position.' }, { status: 400 })
  }
  if (!consent) {
    return NextResponse.json({ error: 'Please agree to the application data and resume handling notice.' }, { status: 400 })
  }
  if (!(resumeEntry instanceof File) || resumeEntry.size === 0) {
    return NextResponse.json({ error: 'Upload your CV or resume to continue.' }, { status: 400 })
  }
  if (!Object.prototype.hasOwnProperty.call(MIME_TYPES, extension)) {
    return NextResponse.json({ error: 'Resume must be a PDF, DOC, or DOCX file.' }, { status: 400 })
  }
  if (resumeEntry.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Resume files must be 10 MB or smaller.' }, { status: 413 })
  }
  if (resumeEntry.type && resumeEntry.type !== MIME_TYPES[extension]) {
    return NextResponse.json({ error: 'The selected resume file type does not match its extension.' }, { status: 400 })
  }
  if (!(await hasExpectedFileSignature(resumeEntry, extension))) {
    return NextResponse.json({ error: 'The selected file does not appear to be a valid resume document.' }, { status: 400 })
  }

  let position: string
  try {
    const vacancies = await getCareerVacancies()
    const selectedPosition = vacancies.find(
      vacancy => vacancy.id === positionId && vacancy.status.toLowerCase() === 'open'
    )
    if (!selectedPosition) {
      return NextResponse.json({ error: 'This position is no longer open. Please return to Careers and choose another role.' }, { status: 400 })
    }
    position = selectedPosition.title
  } catch (error) {
    console.error('[api/career-applications] Could not verify selected position:', error)
    return NextResponse.json({ error: 'We could not verify this position right now. Please try again later.' }, { status: 503 })
  }

  const ip = (req.headers.get('x-forwarded-for') ?? '127.0.0.1').split(',')[0].trim()
  try {
    await checkRateLimit(ip, 'career_application')
  } catch (rateLimitResponse) {
    if (rateLimitResponse instanceof Response) return rateLimitResponse
    throw rateLimitResponse
  }

  let uploadedResume: CloudinaryUpload

  try {
    uploadedResume = await uploadResume(resumeEntry, extension)
  } catch (error) {
    console.error('[api/career-applications] Cloudinary upload failed:', error)
    return NextResponse.json({ error: 'Resume upload failed. Please try again.' }, { status: 502 })
  }

  const resumeViewerUrl = getGoogleViewerUrl(uploadedResume.secureUrl)
  const { error: insertError } = await supabaseAdmin
    .from('ecoshift_website_careers')
    .insert({
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      bio,
      resume: resumeViewerUrl,
      position
    })

  if (insertError) {
    console.error('[api/career-applications] Database insert failed:', insertError.message)
    try {
      await deleteResume(uploadedResume.publicId)
    } catch (cleanupError) {
      console.error('[api/career-applications] Could not remove orphaned resume:', cleanupError)
    }
    return NextResponse.json({ error: 'We could not save your application. Please try again.' }, { status: 500 })
  }

  // Send email notification to HR
  try {
    const { data: emailConfig } = await supabaseAdmin
      .from('email_configurations')
      .select('hr_email')
      .limit(1)
      .single()

    if (emailConfig?.hr_email) {
      await sendApplicationEmail({
        fromEmail: email,
        toEmail: emailConfig.hr_email,
        firstName,
        lastName,
        phone,
        bio,
        position,
        resumeUrl: resumeViewerUrl,
      })
    } else {
      console.warn('[api/career-applications] No HR email configured, skipping email notification')
    }
  } catch (emailError) {
    // Email failure shouldn't break the application submission
    console.error('[api/career-applications] Failed to send email notification:', emailError)
  }

  return NextResponse.json({ success: true }, { status: 201 })
}
