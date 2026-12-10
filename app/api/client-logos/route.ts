import { NextResponse } from 'next/server'
import { readdirSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    const clientsDir = join(process.cwd(), 'public', 'clients')
    const files = readdirSync(clientsDir)
    const imageFiles = files
      .filter(f => /\.(jpg|jpeg|png|svg|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

    const logos = imageFiles.map(file => ({
      name: file.replace(/\.(jpg|jpeg|png|svg|webp)$/i, ''),
      url: `/clients/${file}`
    }))

    return NextResponse.json({ logos })
  } catch (error) {
    console.error('[api/client-logos] GET error:', error)
    return NextResponse.json({ logos: [] }, { status: 500 })
  }
}
