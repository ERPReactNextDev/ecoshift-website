import { createClient } from '@supabase/supabase-js'
import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'

// Load .env.local file
const envPath = join(process.cwd(), '.env.local')
let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

try {
  const envContent = readFileSync(envPath, 'utf-8')
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=')
    if (key && valueParts.length > 0) {
      const value = valueParts.join('=').trim()
      if (key === 'NEXT_PUBLIC_SUPABASE_URL') supabaseUrl = value
      if (key === 'SUPABASE_SERVICE_ROLE_KEY') supabaseServiceKey = value
    }
  })
} catch (e) {
  console.log('Could not load .env.local file')
}

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  console.error('Please ensure these are set in your .env.local file')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const clientsDir = join(process.cwd(), 'public', 'clients')

async function importClients() {
  const files = readdirSync(clientsDir)
  const imageFiles = files.filter(f => /\.(jpg|jpeg|png|svg|webp)$/i.test(f))

  console.log(`Found ${imageFiles.length} client logos in public/clients`)

  for (const file of imageFiles) {
    // Extract name from filename (remove extension)
    const name = file.replace(/\.(jpg|jpeg|png|svg|webp)$/i, '')
    const logoUrl = `/clients/${file}`

    console.log(`Importing: ${name}`)

    const { data, error } = await supabase
      .from('clients')
      .upsert(
        {
          name,
          logo: logoUrl,
          is_active: true,
          sort_order: 0,
        },
        { onConflict: 'name' }
      )

    if (error) {
      console.error(`  ❌ Error importing ${name}:`, error.message)
    } else {
      console.log(`  ✅ Imported: ${name}`)
    }
  }

  console.log('\nImport complete!')
}

importClients().catch(console.error)
