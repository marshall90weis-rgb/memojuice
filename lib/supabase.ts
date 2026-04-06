import { createClient } from '@supabase/supabase-js'

export interface Database {
  public: {
    Tables: {
      memos: {
        Row: {
          id: string
          transcript: string
          persona_id: string
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          transcript: string
          persona_id: string
          user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          transcript?: string
          persona_id?: string
          user_id?: string | null
          created_at?: string
        }
      }
      insights: {
        Row: {
          id: string
          memo_id: string
          persona_id: string
          content: Record<string, unknown>
          created_at: string
        }
        Insert: {
          id?: string
          memo_id: string
          persona_id: string
          content: Record<string, unknown>
          created_at?: string
        }
        Update: {
          id?: string
          memo_id?: string
          persona_id?: string
          content?: Record<string, unknown>
          created_at?: string
        }
      }
      // ── Group Chat Tables ───────────────────────────────────────────
      projects: {
        Row: {
          id: string
          session_id: string
          title: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          title: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          title?: string
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          project_id: string
          role: string
          content: string
          reply_to: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          role: string
          content: string
          reply_to?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          role?: string
          content?: string
          reply_to?: string | null
          created_at?: string
        }
      }
    }
  }
}

export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required')
  }

  return createClient<Database>(url, key)
}
