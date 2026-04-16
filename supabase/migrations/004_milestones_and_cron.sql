-- ─── Migration 004: Milestones + Weekly Recap Cron ─────────────────────────
-- Three tiny additions to project_timelines so the Week 3 cron + milestone
-- badges have somewhere to write. All columns are nullable / default-safe so
-- the migration is backwards compatible with existing rows.
--
--   · peak_streak_days   — highest streak ever achieved (so badges stay
--                          earned even after the user breaks their streak).
--   · kill_triggered_at  — set by the weekly cron when the LLM detects that
--                          one of the project's kill_conditions is now true.
--                          Nullable; nullable = no warning shown.
--   · last_recap_at      — when the cron last generated a weekly recap.
--                          Used to debounce: only run when due (~every 7d).

ALTER TABLE project_timelines
  ADD COLUMN IF NOT EXISTS peak_streak_days int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS kill_triggered_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_recap_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_project_timelines_last_recap
  ON project_timelines(last_recap_at NULLS FIRST);
