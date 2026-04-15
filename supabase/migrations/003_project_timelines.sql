-- ─── Migration 003: Project Timelines (90-Day Companion Flow) ───────────────
-- Foundation for the "AI partner companionship" model:
--   · project_timelines  — the 90-day journey (north star, day-90 vision,
--                          kill conditions, streak, health score).
--   · project_tasks      — server-side task state (replaces localStorage-only
--                          task-storage.ts so check-ins / reminders can see
--                          progress across devices).
--   · project_checkins   — weekly AI-initiated messages from the three
--                          personas (Christal → Jason → Marshall rotation).
--
-- Run in Supabase SQL Editor after 002_share_artifacts.sql.

-- ─── 1. project_timelines ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS project_timelines (
  project_id uuid PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  -- Extracted from Marshall's north_star_metric
  north_star text,
  -- Extracted from Christal's milestone_90_days
  day_90_vision text,
  -- Extracted from Jason's revenue_model.month_6_projection / break_even
  month_6_revenue text,
  break_even_condition text,
  -- Extracted from Jason's kill_conditions (array of strings)
  kill_conditions jsonb,
  -- Extracted from Christal's daily_checklist (array of strings)
  daily_checklist jsonb,
  -- Computed server-side
  current_week int DEFAULT 1 CHECK (current_week BETWEEN 1 AND 13),
  health_score int DEFAULT 70 CHECK (health_score BETWEEN 0 AND 100),
  streak_days int DEFAULT 0,
  last_checkin_at timestamptz,
  last_activity_at timestamptz DEFAULT now(),
  started_at timestamptz DEFAULT now(),
  -- Raw structured output preserved for debugging / re-extraction
  raw_christal jsonb,
  raw_jason jsonb,
  raw_marshall jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_timelines_last_activity
  ON project_timelines(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_timelines_last_checkin
  ON project_timelines(last_checkin_at);

-- ─── 2. project_tasks ───────────────────────────────────────────────────────
-- Server-side mirror of task-storage.ts. The task_key (`${personaId}:${index}`)
-- stays stable as long as parseLines output is stable, which matches the
-- existing localStorage contract.
CREATE TABLE IF NOT EXISTS project_tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  round_id text NOT NULL,
  persona_id text NOT NULL CHECK (persona_id IN ('christal', 'jason', 'marshall')),
  task_key text NOT NULL,
  task_text text NOT NULL,
  -- Week this task belongs to (1..12). NULL = "unscheduled" — rendered under
  -- "this round" rather than on the timeline.
  week_number int CHECK (week_number BETWEEN 1 AND 12),
  -- When the user checked the box. NULL = not done yet.
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, round_id, task_key)
);

CREATE INDEX IF NOT EXISTS idx_project_tasks_project
  ON project_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_project_completed
  ON project_tasks(project_id, completed_at);

-- ─── 3. project_checkins ────────────────────────────────────────────────────
-- Weekly AI-initiated messages. The cron job (Week 3) writes here; the
-- chat page renders them as inline "incoming" bubbles from the persona.
CREATE TABLE IF NOT EXISTS project_checkins (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  week_number int NOT NULL CHECK (week_number BETWEEN 1 AND 13),
  persona_id text NOT NULL CHECK (persona_id IN ('christal', 'jason', 'marshall')),
  generated_message text NOT NULL,
  user_response text,
  delivered_at timestamptz DEFAULT now(),
  responded_at timestamptz,
  UNIQUE(project_id, week_number, persona_id)
);

CREATE INDEX IF NOT EXISTS idx_project_checkins_project
  ON project_checkins(project_id, delivered_at DESC);

-- ─── Row Level Security ─────────────────────────────────────────────────────
-- Timelines + tasks + checkins: readable/writable by the project owner, which
-- we enforce by joining through projects. Anon sessions rely on session_id on
-- the projects row; the anon key has no cross-session visibility because the
-- projects table already scopes via session_id / user_id.

ALTER TABLE project_timelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_checkins ENABLE ROW LEVEL SECURITY;

-- project_timelines: owner can read/write; anyone can read if the underlying
-- project has an active shared_analyses row (so share pages keep working).
CREATE POLICY "owner rw timelines" ON project_timelines
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_timelines.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_timelines.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  );

CREATE POLICY "shared read timelines" ON project_timelines
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM shared_analyses s
      WHERE s.project_id::uuid = project_timelines.project_id
        AND s.expires_at > now()
    )
  );

-- project_tasks: same owner check.
CREATE POLICY "owner rw tasks" ON project_tasks
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_tasks.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_tasks.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  );

-- project_checkins: same owner check (service role inserts via cron).
CREATE POLICY "owner rw checkins" ON project_checkins
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_checkins.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_checkins.project_id
        AND (p.user_id = auth.uid() OR p.user_id IS NULL)
    )
  );

-- ─── updated_at trigger for project_timelines ──────────────────────────────
CREATE OR REPLACE FUNCTION touch_project_timeline_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_project_timelines_updated_at ON project_timelines;
CREATE TRIGGER trg_project_timelines_updated_at
  BEFORE UPDATE ON project_timelines
  FOR EACH ROW
  EXECUTE FUNCTION touch_project_timeline_updated_at();
