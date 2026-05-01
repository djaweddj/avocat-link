import { supabase } from './utils/supabaseClient'

async function testConnection() {
  console.log('Testing Supabase connection...')
  
  // Test 1: Check if we can read lawyers
  const { data: lawyers, error: lawyersError } = await supabase
    .from('lawyers')
    .select('*')
  
  if (lawyersError) {
    console.error('❌ Failed to read lawyers:', lawyersError.message)
  } else {
    console.log('✅ Connected! Found', lawyers.length, 'lawyers')
    console.log('Lawyers:', lawyers)
  }
  
  // Test 2: Test authentication
  const { data: { user } } = await supabase.auth.getUser()
  console.log('Current user:', user ? user.email : 'Not logged in')
}

testConnection()