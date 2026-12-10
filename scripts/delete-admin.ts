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

async function deleteAdminAccount() {
  const email = 'l.roluna@disruptivesolutionsinc.com'

  try {
    // First, get the user ID from the email
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
    if (listError) {
      console.error('Failed to list users:', listError)
      return
    }

    const user = users.find(u => u.email === email)
    if (!user) {
      console.log('User not found:', email)
      return
    }

    console.log('Found user:', user.id, user.email)

    // Delete from profiles table first (to avoid foreign key constraints)
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id)

    if (profileError) {
      console.error('Failed to delete profile:', profileError)
    } else {
      console.log('Profile deleted successfully')
    }

    // Delete the auth user
    const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id)
    if (deleteError) {
      console.error('Failed to delete user:', deleteError)
    } else {
      console.log('User deleted successfully!')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

deleteAdminAccount()
