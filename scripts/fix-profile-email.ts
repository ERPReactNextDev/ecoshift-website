import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://uxzltmlilcxekresbitc.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV4emx0bWxpbGN4ZWtyZXNiaXRjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjY5OTc2MiwiZXhwIjoyMDg4Mjc1NzYyfQ.4zKq4eQaUlqRZA6sJH13nv1vXJZ_2heoQ0S38iU4Cls'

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
