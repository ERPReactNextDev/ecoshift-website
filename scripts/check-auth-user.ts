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

async function checkAuthUser() {
  const userId = 'a9888e42-5f3c-44db-9e73-277520d43bb7'

  try {
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
    if (listError) {
      console.error('Failed to list users:', listError)
      return
    }

    const user = users.find(u => u.id === userId)
    if (!user) {
      console.log('User not found')
      return
    }

    console.log('User details:')
    console.log('ID:', user.id)
    console.log('Email:', user.email)
    console.log('Email confirmed:', user.email_confirmed_at ? 'Yes' : 'No')
    console.log('Created at:', user.created_at)
    console.log('Last sign in:', user.last_sign_in_at)
    console.log('User metadata:', user.user_metadata)
  } catch (error) {
    console.error('Error:', error)
  }
}

checkAuthUser()
