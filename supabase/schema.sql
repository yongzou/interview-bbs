-- Public Interview Knowledge Base & MCP Backend Schema
-- Clean pure factual question indexing with zero third-party traces.
-- 100% Free Tier Compatible (Supabase Free Tier)

-- 1. Boards
CREATE TABLE IF NOT EXISTS boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  field_template JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default interviews board
INSERT INTO boards (slug, name, field_template)
VALUES (
  'interviews',
  '面经库',
  '{"fields": ["company", "role", "level", "rounds", "questions", "interview_date"]}'::jsonb
) ON CONFLICT (slug) DO NOTHING;

-- 2. Experiences
CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES boards(id) ON DELETE SET NULL,
  company TEXT NOT NULL,             -- lowercased: 'google', 'meta', 'openai', etc.
  role TEXT NOT NULL,                -- 'SWE', 'ML Engineer', 'SDE', 'Intern', etc.
  level TEXT,                        -- 'L3', 'L4', 'L5', 'E6', 'Senior', etc.
  interview_date DATE,               -- NULL if missing, never fabricated
  title TEXT NOT NULL,               -- Clean structured title, e.g. "Google L5 SWE 面经"
  summary TEXT NOT NULL,             -- Pure technical question summary
  rounds JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{ "name": "Round 1 Coding", "questions": ["..."], "follow_ups": ["..."] }]
  questions TEXT[] NOT NULL DEFAULT '{}'::text[], -- Pure problem descriptions
  leetcode_refs TEXT[] NOT NULL DEFAULT '{}'::text[], -- e.g. ["1109 Corporate Flight Bookings"]
  tags TEXT[] NOT NULL DEFAULT '{}'::text[], -- ["coding", "system-design", "ai-coding", "greedy"]
  content_hash TEXT UNIQUE NOT NULL, -- SHA-256 digest for deduplication (no site URLs)
  status TEXT NOT NULL DEFAULT 'approved', -- 'approved', 'pending', 'rejected'
  submitter_id TEXT,                 -- Submitter's custom key/id (only used for their own retrieval, NEVER shown publicly)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for lightning-fast agent queries
CREATE INDEX IF NOT EXISTS idx_experiences_company ON experiences(company);
CREATE INDEX IF NOT EXISTS idx_experiences_role ON experiences(role);
CREATE INDEX IF NOT EXISTS idx_experiences_interview_date ON experiences(interview_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_experiences_tags ON experiences USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_experiences_status ON experiences(status);
CREATE INDEX IF NOT EXISTS idx_experiences_submitter ON experiences(submitter_id);

-- Full text search index
CREATE INDEX IF NOT EXISTS idx_experiences_fts ON experiences USING GIN(
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || array_to_string(questions, ' '))
);
