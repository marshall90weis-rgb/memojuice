import type { PersonaId } from '@/lib/personas'

export interface Memo {
  id: string
  user_id: string
  raw_text: string
  audio_url?: string
  created_at: string
}

export interface ActionStep {
  id: string
  duration: string
  task: string
  why: string
  completed?: boolean
}

export interface CompetitorGap {
  competitor: string
  weakness: string
  your_angle: string
}

export interface MvpStep {
  week: number
  deliverable: string
  cost_estimate: string
  validation_metric: string
}

export interface LogicBranch {
  level: number
  node: string
  insight: string
}

export interface LogicTree {
  root: string
  branches: LogicBranch[]
}

// Christal Output
export interface ChristalInsight {
  title: string
  affirmation: string
  action_steps: ActionStep[]
  daily_checklist: string[]
  work_life_tip: string
  milestone_90_days: string
  energy_score: number
}

// Jason Output
export interface JasonInsight {
  title: string
  cold_take: string
  market_size: {
    tam: string
    sam: string
    current_trend: string
  }
  competitor_gaps: CompetitorGap[]
  mvp_steps: MvpStep[]
  revenue_model: {
    primary: string
    pricing: string
    break_even: string
    month_6_projection: string
  }
  kill_conditions: string[]
  confidence_score: number
}

// Marshall Output
export interface MarshallInsight {
  title: string
  essence: string
  assumptions_to_challenge: Array<{
    assumption: string
    reality: string
  }>
  logic_tree: LogicTree
  bold_reframe: string
  philosophical_principle: {
    name: string
    application: string
  }
  north_star_metric: string
  fire_score: number
}

export type InsightContent = ChristalInsight | JasonInsight | MarshallInsight

export interface Insight {
  id: string
  memo_id: string
  persona_type: PersonaId
  structured_content: InsightContent
  created_at: string
}

export interface RecordingState {
  status: 'idle' | 'recording' | 'processing' | 'done' | 'error'
  duration: number
  transcript?: string
  error?: string
}

export interface GenerateRequest {
  text: string
  persona: PersonaId
}

export interface GenerateResponse {
  insight: InsightContent
  persona: PersonaId
  memo_id?: string
}
