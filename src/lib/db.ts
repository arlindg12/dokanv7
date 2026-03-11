import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = 'https://lcdzobosnevqxjbgyfgv.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjZHpvYm9zbmV2cXhqYmd5Zmd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTIxNDMsImV4cCI6MjA4NzE4ODE0M30.l4MzdrWenv1uASD8SNU8uwmK-PhLmKNN7r1imWO0DbE'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Helper function to generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

// Export as db for compatibility
export const db = supabase
