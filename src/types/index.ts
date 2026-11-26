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
  created_at?: string;
}

export interface SearchExperiencesQuery {
  company?: string;
  role?: string;
  since?: string; // ISO date
  until?: string; // ISO date
  topic?: string;
  limit?: number;
  cursor?: string;
}

export interface SearchExperiencesResult {
  items: Experience[];
  total: number;
  excluded_no_date: number;
  next_cursor?: string | null;
}
