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
      // ── 90-Day Companion Flow (migration 003) ───────────────────────
      project_timelines: {
        Row: {
          project_id: string
          north_star: string | null
          day_90_vision: string | null
          month_6_revenue: string | null
          break_even_condition: string | null
          kill_conditions: string[] | null
          daily_checklist: string[] | null
          current_week: number
          health_score: number
          streak_days: number
          peak_streak_days: number
          last_checkin_at: string | null
          last_activity_at: string | null
          last_recap_at: string | null
          kill_triggered_at: string | null
          started_at: string
          raw_christal: Record<string, unknown> | null
          raw_jason: Record<string, unknown> | null
          raw_marshall: Record<string, unknown> | null
          created_at: string
          updated_at: string
        }
        Insert: {
          project_id: string
          north_star?: string | null
          day_90_vision?: string | null
          month_6_revenue?: string | null
          break_even_condition?: string | null
          kill_conditions?: string[] | null
          daily_checklist?: string[] | null
          current_week?: number
          health_score?: number
          streak_days?: number
          peak_streak_days?: number
          last_checkin_at?: string | null
          last_activity_at?: string | null
          last_recap_at?: string | null
          kill_triggered_at?: string | null
          started_at?: string
          raw_christal?: Record<string, unknown> | null
          raw_jason?: Record<string, unknown> | null
          raw_marshall?: Record<string, unknown> | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          project_id?: string
          north_star?: string | null
          day_90_vision?: string | null
          month_6_revenue?: string | null
          break_even_condition?: string | null
          kill_conditions?: string[] | null
          daily_checklist?: string[] | null
          current_week?: number
          health_score?: number
          streak_days?: number
          peak_streak_days?: number
          last_checkin_at?: string | null
          last_activity_at?: string | null
          last_recap_at?: string | null
          kill_triggered_at?: string | null
          started_at?: string
          raw_christal?: Record<string, unknown> | null
          raw_jason?: Record<string, unknown> | null
          raw_marshall?: Record<string, unknown> | null
          created_at?: string
          updated_at?: string
        }
      }
      project_tasks: {
        Row: {
          id: string
          project_id: string
          round_id: string
          persona_id: 'christal' | 'jason' | 'marshall'
          task_key: string
          task_text: string
          week_number: number | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          round_id: string
          persona_id: 'christal' | 'jason' | 'marshall'
          task_key: string
          task_text: string
          week_number?: number | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          round_id?: string
          persona_id?: 'christal' | 'jason' | 'marshall'
          task_key?: string
          task_text?: string
          week_number?: number | null
          completed_at?: string | null
          created_at?: string
        }
      }
      project_checkins: {
        Row: {
          id: string
          project_id: string
          week_number: number
          persona_id: 'christal' | 'jason' | 'marshall'
          generated_message: string
          user_response: string | null
          delivered_at: string
          responded_at: string | null
        }
        Insert: {
          id?: string
          project_id: string
          week_number: number
          persona_id: 'christal' | 'jason' | 'marshall'
          generated_message: string
          user_response?: string | null
          delivered_at?: string
          responded_at?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          week_number?: number
          persona_id?: 'christal' | 'jason' | 'marshall'
          generated_message?: string
          user_response?: string | null
          delivered_at?: string
          responded_at?: string | null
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
