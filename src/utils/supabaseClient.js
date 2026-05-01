import { createClient } from '@supabase/supabase-js'

// ============================================
// IMPORTANT: REPLACE THESE WITH YOUR REAL CREDENTIALS
// Get them from: https://supabase.com/dashboard -> Your Project -> Settings -> API
// ============================================

// OPTION 1: Hardcoded credentials (for testing - use this first)
const supabaseUrl = 'https://sficyyxetggybumiozny.supabase.co'  // ← CHANGE THIS
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmaWN5eXhldGdneWJ1bWlvem55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1NzM4ODIsImV4cCI6MjA5MzE0OTg4Mn0.aUhTiRhH4W7fM_Tod6YzucBuMTw_fWa67Mq0xOGzYM8'  // ← CHANGE THIS

// OPTION 2: Using environment variables (for production - uncomment this and comment Option 1)
// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
// const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if credentials are provided
if (!supabaseUrl || supabaseUrl === 'https://sficyyxetggybumiozny.supabase.co') {
  console.error('❌ ERROR: You must replace the supabaseUrl with your actual Supabase URL!')
  console.error('Get it from: https://supabase.com/dashboard -> Your Project -> Settings -> API')
}

if (!supabaseAnonKey || supabaseAnonKey === 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmaWN5eXhldGdneWJ1bWlvem55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1NzM4ODIsImV4cCI6MjA5MzE0OTg4Mn0.aUhTiRhH4W7fM_Tod6YzucBuMTw_fWa67Mq0xOGzYM8') {
  console.error('❌ ERROR: You must replace the supabaseAnonKey with your actual anon key!')
  console.error('Get it from: https://supabase.com/dashboard -> Your Project -> Settings -> API')
}

// Create Supabase client with configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,        // Keep user logged in
    autoRefreshToken: true,      // Refresh token automatically
    detectSessionInUrl: true,    // Detect session from URL
    storage: localStorage,       // Store session in localStorage
    storageKey: 'avocat-link-auth', // Key name in localStorage
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: { 
      'x-application-name': 'avocat-link' 
    },
  },
})

// Optional: Test the connection function
export const testSupabaseConnection = async () => {
  try {
    console.log('🔍 Testing Supabase connection...')
    const { data, error } = await supabase
      .from('lawyers')
      .select('count', { count: 'exact', head: true })
    
    if (error) {
      console.error('❌ Supabase connection failed:', error.message)
      return false
    }
    
    console.log('✅ Supabase connection successful!')
    return true
  } catch (error) {
    console.error('❌ Supabase connection error:', error.message)
    return false
  }
}

// Optional: Get current user helper
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Optional: Get current session helper
export const getCurrentSession = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

// Log when initialized
console.log('🚀 Supabase client initialized')
console.log('📡 URL:', supabaseUrl)
console.log('🔑 Key:', supabaseAnonKey ? '✓ Loaded' : '✗ Missing')