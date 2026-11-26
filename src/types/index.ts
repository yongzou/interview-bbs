export interface Round {
  name: string;
  questions: string[];
  follow_ups?: string[];
}

export interface Experience {
  id: string;
  board_id?: string;
  company: string;
  role: string;
  level?: string | null;
  interview_date?: string | null; // ISO YYYY-MM-DD
  title: string;
  summary: string;
  rounds: Round[];
  questions: string[];
  leetcode_refs: string[];
  tags: string[];
  content_hash: string;
  status: 'approved' | 'pending' | 'rejected';
  submitter_id?: string | null; // 提交者专属凭证/ID，仅用于本人检索，对外永不展示
  created_at?: string;
}

export interface SearchExperiencesQuery {
  company?: string;
  role?: string;
  since?: string; // ISO date
  until?: string; // ISO date
  topic?: string;
  submitter_id?: string; // 仅本人可查自己的提交
  limit?: number;
  cursor?: string;
}

export interface SearchExperiencesResult {
  items: Experience[];
  total: number;
  excluded_no_date: number;
  next_cursor?: string | null;
}

export interface SubmitExperienceInput {
  company: string;
  role: string;
  level?: string;
  interview_date?: string;
  title?: string;
  summary: string;
  rounds: Round[];
  questions: string[];
  leetcode_refs?: string[];
  tags?: string[];
  submitter_id?: string; // 提交者自定义识别码（如邮箱、UUID 或昵称）
}
