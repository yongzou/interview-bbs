-- Public Interview Question Bank & MCP Backend Schema
-- Pure atomic questions with zero personal interview narrative or forum artifacts.
-- 100% Free Tier Compatible (Supabase Free Tier)

-- 1. Boards
CREATE TABLE IF NOT EXISTS boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  field_template JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO boards (slug, name, field_template)
VALUES (
  'questions',
  '大厂真题库',
  '{"fields": ["company", "role", "level", "category", "title", "requirements"]}'::jsonb
) ON CONFLICT (slug) DO NOTHING;

-- 2. Questions (每道题目独立成篇，Coding 与 System Design 彻底拆分)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES boards(id) ON DELETE SET NULL,
  company TEXT NOT NULL,             -- lowercased: 'google', 'meta', 'openai', etc.
  role TEXT NOT NULL,                -- 'Software Engineer', 'Machine Learning Engineer', etc.
  level TEXT,                        -- 'L3', 'L4', 'L5', 'Senior', 'Staff', 'Intern'
  category TEXT NOT NULL,            -- 'Coding', 'System Design', 'ML Architecture', 'Mobile System Design'
  title TEXT NOT NULL,               -- 题目名称，如 '电商售后智能体工作流设计'
  requirements TEXT[] NOT NULL DEFAULT '{}'::text[], -- 题设与递进要点 1, 2, 3...
  leetcode_ref TEXT,                 -- 如 'LeetCode 1109 变体'
  tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  content_hash TEXT UNIQUE NOT NULL, -- SHA-256 digest
  status TEXT NOT NULL DEFAULT 'approved',
  interview_date DATE,               -- 内部时间戳，仅用于时间切片过滤，对外不展示
  submitter_id TEXT,                 -- 提交者专属凭证，仅用于本人查题，对外绝不展示
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_questions_company ON questions(company);
CREATE INDEX IF NOT EXISTS idx_questions_role ON questions(role);
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_date ON questions(interview_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_questions_submitter ON questions(submitter_id);
CREATE INDEX IF NOT EXISTS idx_questions_tags ON questions USING GIN(tags);

-- Full text search index
CREATE INDEX IF NOT EXISTS idx_questions_fts ON questions USING GIN(
  to_tsvector('english', coalesce(title, '') || ' ' || array_to_string(requirements, ' '))
);
