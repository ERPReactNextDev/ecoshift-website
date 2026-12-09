import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://uxzltmlilcxekresbitc.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV4emx0bWxpbGN4ZWtyZXNiaXRjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjY5OTc2MiwiZXhwIjoyMDg4Mjc1NzYyfQ.4zKq4eQaUlqRZA6sJH13nv1vXJZ_2heoQ0S38iU4Cls'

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
