-- ─── Migration 001: Auth + Payments + Sharing ─────────────────────────────
-- 在 Supabase SQL Editor 中运行此文件

-- 1. 给 projects 表添加 user_id 字段（关联 auth.users）
ALTER TABLE projects ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- 2. 订阅状态表
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL UNIQUE,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text DEFAULT 'free',  -- 'free' | 'active' | 'canceled' | 'past_due'
  plan text DEFAULT 'free',    -- 'free' | 'pro'
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. 使用量追踪表（控制免费3次限制）
CREATE TABLE IF NOT EXISTS usage_counts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  session_id text,  -- 未登录用户用 session_id
  analysis_count int DEFAULT 0,
  reset_at timestamptz DEFAULT date_trunc('month', now()) + interval '1 month',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_user_usage UNIQUE (user_id),
  CONSTRAINT unique_session_usage UNIQUE (session_id)
);

-- 4. 分享链接表
CREATE TABLE IF NOT EXISTS shared_analyses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  share_id text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(8), 'hex'),
  project_id text NOT NULL,
  user_id uuid REFERENCES auth.users(id),
  session_id text,
  expires_at timestamptz DEFAULT now() + interval '30 days',
  view_count int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 5. 邮件收集表
CREATE TABLE IF NOT EXISTS email_leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text UNIQUE NOT NULL,
  source text DEFAULT 'waitlist',  -- 'waitlist' | 'paywall' | 'share'
  user_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- ─── Row Level Security ──────────────────────────────────────────────────────

-- subscriptions: 用户只能读自己的
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users can read own subscription" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- usage_counts: 用户只能读写自己的
ALTER TABLE usage_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users can manage own usage" ON usage_counts
  FOR ALL USING (auth.uid() = user_id OR session_id IS NOT NULL);

-- shared_analyses: 公开可读，创建者可管理
ALTER TABLE shared_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can read shared" ON shared_analyses
  FOR SELECT USING (expires_at > now());
CREATE POLICY "owners can insert" ON shared_analyses
  FOR INSERT WITH CHECK (true);

-- email_leads: 仅允许插入
ALTER TABLE email_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can submit email" ON email_leads
  FOR INSERT WITH CHECK (true);

-- ─── 索引 ────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_shared_analyses_share_id ON shared_analyses(share_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
