import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://uxzltmlilcxekresbitc.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV4emx0bWxpbGN4ZWtyZXNiaXRjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjY5OTc2MiwiZXhwIjoyMDg4Mjc1NzYyfQ.4zKq4eQaUlqRZA6sJH13nv1vXJZ_2heoQ0S38iU4Cls'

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
