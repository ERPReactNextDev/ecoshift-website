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

async function fixProfileEmail() {
  const userId = 'a9888e42-5f3c-44db-9e73-277520d43bb7'
  const email = 'l.roluna@disruptivesolutionsinc.com'

  try {
    const { error } = await supabase
      .from('profiles')
      .update({ email })
      .eq('id', userId)

    if (error) {
      console.error('Failed to update profile:', error)
    } else {
      console.log('Profile email updated successfully!')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

fixProfileEmail()
