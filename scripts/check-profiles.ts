import { createClient } from '@supabase/supabase-js'

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file)
    break
  } catch {}
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY — set them in .env.local')
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function checkProfiles() {
  try {
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')

    if (error) {
      console.error('Error fetching profiles:', error)
      return
    }

    console.log('All profiles:')
    profiles.forEach(p => {
      console.log(`ID: ${p.id}, Email: ${p.email}, Role: ${p.role}, Name: ${p.full_name}`)
    })
  } catch (error) {
    console.error('Error:', error)
  }
}

checkProfiles()
